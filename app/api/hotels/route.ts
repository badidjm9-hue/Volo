import { NextRequest, NextResponse } from 'next/server'
import { prisma } from '@/lib/prisma'
import { calculateNights } from '@/lib/utils'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    
    // Extract search parameters
    const destination = searchParams.get('destination')
    const checkIn = searchParams.get('checkIn')
    const checkOut = searchParams.get('checkOut')
    const guests = parseInt(searchParams.get('guests') || '2')
    const minPrice = parseFloat(searchParams.get('minPrice') || '0')
    const maxPrice = parseFloat(searchParams.get('maxPrice') || '1000000')
    const starRating = parseInt(searchParams.get('starRating') || '0')
    const propertyType = searchParams.get('propertyType')
    
    // Build search conditions
    const whereConditions: any = {
      status: 'APPROVED',
      isActive: true
    }
    
    if (destination) {
      whereConditions.OR = [
        { city: { contains: destination, mode: 'insensitive' } },
        { name: { contains: destination, mode: 'insensitive' } },
        { nameAr: { contains: destination, mode: 'insensitive' } }
      ]
    }
    
    if (starRating > 0) {
      whereConditions.starRating = { gte: starRating }
    }
    
    if (propertyType) {
      whereConditions.propertyType = propertyType
    }
    
    // Query hotels with rooms that match the criteria
    const hotels = await prisma.hotel.findMany({
      where: whereConditions,
      include: {
        rooms: {
          where: {
            isActive: true,
            maxOccupancy: { gte: guests },
            basePrice: {
              gte: minPrice,
              lte: maxPrice
            }
          },
          include: {
            bookings: {
              where: {
                status: { not: 'CANCELLED' },
                ...(checkIn && checkOut ? {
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
                } : {})
              }
            }
          }
        },
        reviews: {
          select: {
            overallScore: true
          }
        }
      },
      orderBy: [
        { isFeatured: 'desc' },
        { averageRating: 'desc' }
      ]
    })
    
    // Filter hotels that have available rooms for the selected dates
    const availableHotels = hotels.filter(hotel => {
      if (!checkIn || !checkOut) {
        // If no dates specified, show hotels with active rooms
        return hotel.rooms.length > 0
      }
      
      const nights = calculateNights(new Date(checkIn), new Date(checkOut))
      
      return hotel.rooms.some(room => {
        // Check if room has enough quantity
        const bookedRooms = room.bookings.length
        const availableQuantity = room.quantity - bookedRooms
        
        return availableQuantity > 0
      })
    })
    
    // Calculate and add availability information
    const processedHotels = availableHotels.map(hotel => {
      const availableRooms = hotel.rooms.filter(room => {
        const bookedRooms = room.bookings.length
        const availableQuantity = room.quantity - bookedRooms
        return availableQuantity > 0
      })
      
      const minPrice = Math.min(...availableRooms.map(room => room.basePrice))
      const averageRating = hotel.reviews.length > 0 
        ? hotel.reviews.reduce((sum, review) => sum + review.overallScore, 0) / hotel.reviews.length
        : 0
      
      return {
        ...hotel,
        availableRoomsCount: availableRooms.length,
        minPrice,
        averageRating: Math.round(averageRating * 10) / 10,
        totalReviews: hotel.reviews.length
      }
    })
    
    return NextResponse.json({
      success: true,
      data: {
        hotels: processedHotels,
        total: processedHotels.length
      }
    })
    
  } catch (error) {
    console.error('Hotels search error:', error)
    return NextResponse.json(
      { 
        success: false, 
        error: 'حدث خطأ في البحث عن الفنادق' 
      },
      { status: 500 }
    )
  }
}