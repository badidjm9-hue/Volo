import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { prisma } from '@/lib/prisma'
import { generateReferenceNumber, calculateNights } from '@/lib/utils'
import { satimGateway } from '@/lib/satim'
import { generateBookingConfirmationEmail, sendEmail } from '@/lib/email'

export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'يجب تسجيل الدخول أولاً' },
        { status: 401 }
      )
    }

    const body = await request.json()
    const {
      hotelId,
      roomId,
      checkIn,
      checkOut,
      guests,
      specialRequests,
      guestDetails,
      promoCode,
      paymentMethod
    } = body

    // Validate required fields
    if (!hotelId || !roomId || !checkIn || !checkOut || !guests) {
      return NextResponse.json(
        { success: false, error: 'جميع الحقول مطلوبة' },
        { status: 400 }
      )
    }

    // Get hotel and room details
    const [hotel, room] = await Promise.all([
      prisma.hotel.findUnique({
        where: { id: hotelId },
        include: { owner: true }
      }),
      prisma.room.findUnique({
        where: { id: roomId },
        include: {
          bookings: {
            where: {
              status: { not: 'CANCELLED' },
              OR: [
                {
                  AND: [
                    { checkIn: { lte: new Date(checkIn) } },
                    { checkOut: { gt: new Date(checkIn) } }
                  ]
                },
                {
                  AND: [
                    { checkIn: { lt: new Date(checkOut) } },
                    { checkOut: { gte: new Date(checkOut) } }
                  ]
                },
                {
                  AND: [
                    { checkIn: { gte: new Date(checkIn) } },
                    { checkOut: { lte: new Date(checkOut) } }
                  ]
                }
              ]
            }
          }
        }
      })
    ])

    if (!hotel || !room) {
      return NextResponse.json(
        { success: false, error: 'الفندق أو الغرفة غير موجودة' },
        { status: 404 }
      )
    }

    // Check room availability
    const nights = calculateNights(new Date(checkIn), new Date(checkOut))
    const bookedRooms = room.bookings.length
    const availableRooms = room.quantity - bookedRooms

    if (availableRooms <= 0) {
      return NextResponse.json(
        { success: false, error: 'الغرفة غير متاحة في التواريخ المحددة' },
        { status: 400 }
      )
    }

    // Calculate pricing
    let totalAmount = room.basePrice * nights
    let discount = 0

    // Apply promo code if provided
    if (promoCode) {
      const promotion = await prisma.promotion.findUnique({
        where: { code: promoCode }
      })

      if (promotion && promotion.isActive && 
          new Date() >= promotion.startDate && 
          new Date() <= promotion.endDate &&
          totalAmount >= (promotion.minAmount || 0)) {
        
        if (promotion.discountType === 'PERCENTAGE') {
          discount = (totalAmount * promotion.discountValue) / 100
          if (promotion.maxDiscount && discount > promotion.maxDiscount) {
            discount = promotion.maxDiscount
          }
        } else {
          discount = promotion.discountValue
        }
        
        totalAmount -= discount
        discount = Math.min(discount, totalAmount)
      }
    }

    // Create booking
    const referenceNumber = generateReferenceNumber()
    const booking = await prisma.booking.create({
      data: {
        referenceNumber,
        userId: session.user.id,
        hotelId,
        roomId,
        status: paymentMethod === 'PAY_AT_PROPERTY' ? 'CONFIRMED' : 'PENDING',
        checkIn: new Date(checkIn),
        checkOut: new Date(checkOut),
        nights,
        guests,
        pricePerNight: room.basePrice,
        totalAmount,
        discount,
        specialRequests,
        guestDetails,
        promoCode: promoCode || null,
        paymentMethod,
        paymentStatus: paymentMethod === 'PAY_AT_PROPERTY' ? 'PAID' : 'PENDING',
      },
      include: {
        hotel: true,
        room: true,
        user: true
      }
    })

    // Create transaction for paid bookings
    if (paymentMethod !== 'PAY_AT_PROPERTY') {
      await prisma.transaction.create({
        data: {
          bookingId: booking.id,
          amount: totalAmount,
          method: paymentMethod,
          status: 'PENDING',
        }
      })

      // For SATIM payments, create payment session
      if (paymentMethod === 'CIB' || paymentMethod === 'EDHAHABIA') {
        const paymentResult = await satimGateway.createPayment({
          amount: totalAmount,
          orderNumber: referenceNumber,
          returnUrl: `${process.env.NEXTAUTH_URL}/booking/${referenceNumber}/success`,
          failUrl: `${process.env.NEXTAUTH_URL}/booking/${referenceNumber}/failed`,
          description: `حجز في ${hotel.nameAr}`,
          customerEmail: session.user.email || undefined
        })

        if (paymentResult.success) {
          // Update booking with transaction ID
          await prisma.booking.update({
            where: { id: booking.id },
            data: { transactionId: paymentResult.orderId }
          })

          // Update transaction with gateway response
          await prisma.transaction.update({
            where: { bookingId: booking.id },
            data: { 
              gatewayResponse: paymentResult,
              status: 'PENDING'
            }
          })

          return NextResponse.json({
            success: true,
            data: {
              booking,
              paymentUrl: paymentResult.formUrl,
              orderId: paymentResult.orderId
            }
          })
        } else {
          return NextResponse.json(
            { success: false, error: 'فشل في إنشاء عملية الدفع' },
            { status: 500 }
          )
        }
      }
    }

    // Send confirmation email for confirmed bookings
    if (booking.status === 'CONFIRMED') {
      const emailData = generateBookingConfirmationEmail({
        referenceNumber: booking.referenceNumber,
        guestName: `${booking.user.firstName} ${booking.user.lastName}`,
        hotelName: booking.hotel.nameAr,
        checkIn: booking.checkIn.toLocaleDateString('ar-DZ'),
        checkOut: booking.checkOut.toLocaleDateString('ar-DZ'),
        totalAmount: booking.totalAmount
      })

      await sendEmail({
        to: booking.user.email,
        ...emailData
      })
    }

    // Update hotel booking count
    await prisma.hotel.update({
      where: { id: hotelId },
      data: { totalBookings: { increment: 1 } }
    })

    return NextResponse.json({
      success: true,
      data: { booking }
    })

  } catch (error) {
    console.error('Booking creation error:', error)
    return NextResponse.json(
      { success: false, error: 'حدث خطأ أثناء إنشاء الحجز' },
      { status: 500 }
    )
  }
}

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions)
    
    if (!session?.user) {
      return NextResponse.json(
        { success: false, error: 'يجب تسجيل الدخول أولاً' },
        { status: 401 }
      )
    }

    const { searchParams } = new URL(request.url)
    const referenceNumber = searchParams.get('reference')

    if (referenceNumber) {
      // Get specific booking
      const booking = await prisma.booking.findUnique({
        where: { referenceNumber },
        include: {
          hotel: true,
          room: true,
          user: true,
          transaction: true
        }
      })

      if (!booking || booking.userId !== session.user.id) {
        return NextResponse.json(
          { success: false, error: 'الحجز غير موجود' },
          { status: 404 }
        )
      }

      return NextResponse.json({
        success: true,
        data: { booking }
      })
    }

    // Get user's bookings
    const bookings = await prisma.booking.findMany({
      where: { userId: session.user.id },
      include: {
        hotel: true,
        room: true,
        transaction: true
      },
      orderBy: { createdAt: 'desc' }
    })

    return NextResponse.json({
      success: true,
      data: { bookings }
    })

  } catch (error) {
    console.error('Booking fetch error:', error)
    return NextResponse.json(
      { success: false, error: 'حدث خطأ أثناء جلب الحجوزات' },
      { status: 500 }
    )
  }
}