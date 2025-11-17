import { PrismaClient } from '@prisma/client'
import { hashPassword } from '@/lib/auth'

const prisma = new PrismaClient()

async function main() {
  console.log('Seeding database...')

  // Create admin user
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@volo.dz' },
    update: {},
    create: {
      email: 'admin@volo.dz',
      passwordHash: await hashPassword('admin123'),
      firstName: 'مدير',
      lastName: 'النظام',
      role: 'ADMIN',
      isActive: true,
    },
  })

  // Create hotel owner
  const hotelOwner = await prisma.user.upsert({
    where: { email: 'owner@volo.dz' },
    update: {},
    create: {
      email: 'owner@volo.dz',
      passwordHash: await hashPassword('owner123'),
      firstName: 'أحمد',
      lastName: 'محمد',
      role: 'HOTEL_OWNER',
      phone: '+213555123456',
      isActive: true,
    },
  })

  // Create guest user
  const guestUser = await prisma.user.upsert({
    where: { email: 'guest@volo.dz' },
    update: {},
    create: {
      email: 'guest@volo.dz',
      passwordHash: await hashPassword('guest123'),
      firstName: 'فاطمة',
      lastName: 'علي',
      role: 'GUEST',
      phone: '+213555654321',
      isActive: true,
    },
  })

  // Create sample hotels
  const hotels = [
    {
      name: 'Hotel Algiers',
      nameAr: 'فندق الجزائر',
      nameFr: 'Hôtel d\'Alger',
      slug: 'hotel-algiers',
      description: 'فندق فخم يقع في قلب العاصمة الجزائرية مع إطلالة رائعة على البحر المتوسط.',
      propertyType: 'HOTEL',
      starRating: 5,
      status: 'APPROVED',
      address: 'شارع ديدوش مراد',
      city: 'الجزائر',
      latitude: 36.7538,
      longitude: 3.0588,
      phone: '+213123456789',
      email: 'info@hotelalgiers.dz',
      amenities: ['wifi', 'parking', 'restaurant', 'pool', 'spa', 'fitness'],
      policies: {
        checkin: '14:00',
        checkout: '12:00',
        cancellation: 'مجاناً حتى 24 ساعة قبل الوصول'
      },
      images: [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945',
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa'
      ],
      featuredImage: 'https://images.unsplash.com/photo-1566073771259-6a8506099945',
      isFeatured: true,
      ownerId: hotelOwner.id,
    },
    {
      name: 'Hotel Oran',
      nameAr: 'فندق وهران',
      nameFr: 'Hôtel d\'Oran',
      slug: 'hotel-oran',
      description: 'فندق حديث في مدينة وهران الساحلية مع إطلالة خلابة على البحر.',
      propertyType: 'HOTEL',
      starRating: 4,
      status: 'APPROVED',
      address: 'شارع الاستقلال',
      city: 'وهران',
      latitude: 35.6969,
      longitude: -0.6331,
      phone: '+213123456790',
      email: 'info@hoteloran.dz',
      amenities: ['wifi', 'parking', 'restaurant', 'pool', 'fitness'],
      policies: {
        checkin: '15:00',
        checkout: '11:00',
        cancellation: 'مجاناً حتى 48 ساعة قبل الوصول'
      },
      images: [
        'https://images.unsplash.com/photo-1582719508461-905c673771fd',
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4'
      ],
      featuredImage: 'https://images.unsplash.com/photo-1582719508461-905c673771fd',
      isFeatured: false,
      ownerId: hotelOwner.id,
    },
    {
      name: 'Constantine Resort',
      nameAr: 'منتجع قسنطينة',
      nameFr: 'Résidence de Constantine',
      slug: 'constantine-resort',
      description: 'منتجع راقي في قسنطينة مع إطلالات طبيعية خلابة ومرافق ترفيهية متنوعة.',
      propertyType: 'RESORT',
      starRating: 4,
      status: 'APPROVED',
      address: 'جبل الوحش',
      city: 'قسنطينة',
      latitude: 36.3650,
      longitude: 6.6147,
      phone: '+213123456791',
      email: 'info@constantineresort.dz',
      amenities: ['wifi', 'parking', 'restaurant', 'pool', 'spa', 'fitness', 'golf'],
      policies: {
        checkin: '14:00',
        checkout: '12:00',
        cancellation: 'مجاناً حتى 72 ساعة قبل الوصول'
      },
      images: [
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4',
        'https://images.unsplash.com/photo-1566073771259-6a8506099945'
      ],
      featuredImage: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4',
      isFeatured: true,
      ownerId: hotelOwner.id,
    }
  ]

  const createdHotels = []
  for (const hotelData of hotels) {
    const hotel = await prisma.hotel.upsert({
      where: { slug: hotelData.slug },
      update: {},
      create: hotelData,
    })
    createdHotels.push(hotel)
    console.log(`Created hotel: ${hotel.nameAr}`)
  }

  // Create rooms for each hotel
  for (const hotel of createdHotels) {
    const rooms = [
      {
        name: 'Deluxe Room',
        nameAr: 'غرفة ديلوكس',
        description: 'غرفة واسعة مع إطلالة جميلة ومرافق فاخرة',
        maxOccupancy: 2,
        bedConfiguration: { type: 'king', count: 1 },
        roomSize: 35,
        bathroomCount: 1,
        amenities: ['wifi', 'tv', 'minibar', 'safe'],
        basePrice: 8000,
        images: [
          'https://images.unsplash.com/photo-1631049307264-da0ec9d70304',
          'https://images.unsplash.com/photo-1590490360182-c33d57733427'
        ],
        mealPlans: ['room_only', 'breakfast', 'half_board'],
        quantity: 10,
        isActive: true,
        cancellationPolicy: {
          freeCancellation: '24 hours',
          lateCancellation: '50% charge'
        },
        hotelId: hotel.id,
      },
      {
        name: 'Suite',
        nameAr: 'جناح',
        description: 'جناح فاخر مع منطقة معيشة منفصلة وخدمة كونسييرج',
        maxOccupancy: 4,
        bedConfiguration: { type: 'king', count: 1, sofa: 1 },
        roomSize: 60,
        bathroomCount: 2,
        amenities: ['wifi', 'tv', 'minibar', 'safe', 'kitchenette'],
        basePrice: 15000,
        images: [
          'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b',
          'https://images.unsplash.com/photo-1590490360182-c33d57733427'
        ],
        mealPlans: ['breakfast', 'full_board'],
        quantity: 5,
        isActive: true,
        cancellationPolicy: {
          freeCancellation: '48 hours',
          lateCancellation: '100% charge'
        },
        hotelId: hotel.id,
      }
    ]

    for (const roomData of rooms) {
      await prisma.room.upsert({
        where: { 
          hotelId_name: {
            hotelId: hotel.id,
            name: roomData.name
          }
        },
        update: {},
        create: roomData,
      })
      console.log(`Created room: ${roomData.nameAr} for ${hotel.nameAr}`)
    }
  }

  // Create platform settings
  await prisma.platformSettings.upsert({
    where: { id: '1' },
    update: {},
    create: {
      id: '1',
      commissionRate: 0.15,
      vatRate: 0.19,
      currency: 'DZD',
      paymentMethods: ['CIB', 'EDHAHABIA', 'PAY_AT_PROPERTY'],
      emailTemplates: {
        bookingConfirmation: 'default',
        cancellation: 'default',
        reviewRequest: 'default'
      },
      maintenanceMode: false,
      featuredSlots: 10,
    },
  })

  // Create sample promotions
  const promotions = [
    {
      code: 'WELCOME20',
      description: 'خصم 20% للحجوزات الأولى',
      discountType: 'PERCENTAGE',
      discountValue: 20,
      minAmount: 5000,
      maxDiscount: 2000,
      startDate: new Date(),
      endDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000), // 30 days from now
      usageLimit: 100,
      isActive: true,
    },
    {
      code: 'SUMMER1000',
      description: 'خصم 1000 دج على الحجوزات الصيفية',
      discountType: 'FIXED',
      discountValue: 1000,
      minAmount: 8000,
      startDate: new Date(),
      endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000), // 60 days from now
      usageLimit: 50,
      isActive: true,
    }
  ]

  for (const promotion of promotions) {
    await prisma.promotion.upsert({
      where: { code: promotion.code },
      update: {},
      create: promotion,
    })
    console.log(`Created promotion: ${promotion.code}`)
  }

  console.log('Database seeded successfully!')
  console.log('\nSample users created:')
  console.log('Admin: admin@volo.dz / admin123')
  console.log('Hotel Owner: owner@volo.dz / owner123')
  console.log('Guest: guest@volo.dz / guest123')
}

main()
  .catch((e) => {
    console.error(e)
    process.exit(1)
  })
  .finally(async () => {
    await prisma.$disconnect()
  })