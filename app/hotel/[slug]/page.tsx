import { useState, useEffect } from 'react'
import { useParams } from 'next/navigation'
import { Star, MapPin, Wifi, Car, Coffee, Users, Calendar } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { formatCurrency, calculateNights } from '@/lib/utils'

interface Room {
  id: string
  name: string
  nameAr: string
  description: string
  maxOccupancy: number
  roomSize: number
  basePrice: number
  images: string[]
  amenities: string[]
  mealPlans: string[]
  quantity: number
}

interface Hotel {
  id: string
  name: string
  nameAr: string
  description: string
  city: string
  address: string
  starRating: number
  averageRating: number
  totalReviews: number
  featuredImage?: string
  images: string[]
  amenities: string[]
  rooms: Room[]
}

interface Review {
  id: string
  overallScore: number
  title: string
  comment: string
  createdAt: string
  user: {
    firstName: string
    lastName: string
  }
}

export default function HotelDetailsPage() {
  const params = useParams()
  const slug = params.slug as string
  
  const [hotel, setHotel] = useState<Hotel | null>(null)
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [selectedRoom, setSelectedRoom] = useState<Room | null>(null)
  const [checkIn, setCheckIn] = useState('')
  const [checkOut, setCheckOut] = useState('')
  const [guests, setGuests] = useState(2)

  useEffect(() => {
    if (slug) {
      fetchHotelDetails()
    }
  }, [slug])

  const fetchHotelDetails = async () => {
    try {
      // This would be an API call to get hotel details
      setLoading(false)
    } catch (error) {
      console.error('Error fetching hotel details:', error)
      setLoading(false)
    }
  }

  const getAmenityIcon = (amenity: string) => {
    const icons: Record<string, any> = {
      'wifi': Wifi,
      'parking': Car,
      'restaurant': Coffee
    }
    const Icon = icons[amenity.toLowerCase()] || Coffee
    return <Icon className="w-5 h-5" />
  }

  const nights = checkIn && checkOut ? calculateNights(new Date(checkIn), new Date(checkOut)) : 0

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Header />
        <div className="max-w-7xl mx-auto px-4 py-8">
          <div className="animate-pulse">
            <div className="h-96 bg-gray-300 rounded-lg mb-8"></div>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              <div className="lg:col-span-2 space-y-6">
                <div className="h-8 bg-gray-300 rounded w-3/4"></div>
                <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                <div className="h-20 bg-gray-300 rounded"></div>
              </div>
              <div className="space-y-4">
                {[...Array(3)].map((_, i) => (
                  <div key={i} className="h-32 bg-gray-300 rounded"></div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Hero Section */}
        <div className="relative h-96 rounded-lg overflow-hidden mb-8">
          {hotel?.featuredImage ? (
            <img
              src={hotel.featuredImage}
              alt={hotel?.nameAr}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="w-full h-full bg-gradient-to-r from-primary-500 to-navy-600 flex items-center justify-center">
              <MapPin className="w-24 h-24 text-white/50" />
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
          <div className="absolute bottom-6 right-6 text-white">
            <h1 className="text-4xl font-bold mb-2">{hotel?.nameAr}</h1>
            <div className="flex items-center gap-2">
              <MapPin className="w-5 h-5" />
              <span>{hotel?.address}, {hotel?.city}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-8">
            {/* Hotel Info */}
            <Card>
              <CardContent className="p-6">
                <div className="flex items-center gap-4 mb-4">
                  <div className="flex items-center gap-1">
                    {[...Array(hotel?.starRating || 0)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  {hotel?.averageRating && (
                    <div className="flex items-center gap-2">
                      <div className="bg-primary-600 text-white px-3 py-1 rounded font-semibold">
                        {hotel.averageRating}
                      </div>
                      <span className="text-gray-600">
                        ممتاز ({hotel.totalReviews} تقييم)
                      </span>
                    </div>
                  )}
                </div>
                <p className="text-gray-700 leading-relaxed">
                  {hotel?.description}
                </p>
              </CardContent>
            </Card>

            {/* Amenities */}
            {hotel?.amenities && hotel.amenities.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>المرافق والخدمات</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                    {hotel.amenities.map((amenity, index) => (
                      <div key={index} className="flex items-center gap-2">
                        {getAmenityIcon(amenity)}
                        <span>{amenity}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {/* Rooms */}
            <Card>
              <CardHeader>
                <CardTitle>الغرف المتاحة</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {hotel?.rooms.map((room) => (
                    <div
                      key={room.id}
                      className={`border rounded-lg p-4 cursor-pointer transition-colors ${
                        selectedRoom?.id === room.id
                          ? 'border-primary-500 bg-primary-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                      onClick={() => setSelectedRoom(room)}
                    >
                      <div className="flex justify-between items-start mb-2">
                        <div>
                          <h4 className="font-semibold text-lg">{room.nameAr}</h4>
                          <p className="text-gray-600 text-sm">{room.description}</p>
                        </div>
                        <div className="text-left">
                          <div className="text-xl font-bold text-primary-600">
                            {formatCurrency(room.basePrice)}
                          </div>
                          <div className="text-sm text-gray-500">لليلة الواحدة</div>
                        </div>
                      </div>
                      <div className="flex items-center gap-4 text-sm text-gray-600">
                        <div className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          <span>حتى {room.maxOccupancy} ضيف</span>
                        </div>
                        <div>
                          مساحة {room.roomSize} متر مربع
                        </div>
                        {room.quantity > 0 && (
                          <div className="text-green-600">
                            {room.quantity} متاحة
                          </div>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Reviews */}
            {reviews.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle>تقييمات الضيوف</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {reviews.map((review) => (
                      <div key={review.id} className="border-b pb-4 last:border-b-0">
                        <div className="flex items-center gap-2 mb-2">
                          <div className="bg-primary-600 text-white px-2 py-1 rounded text-sm">
                            {review.overallScore}
                          </div>
                          <span className="font-semibold">
                            {review.user.firstName} {review.user.lastName}
                          </span>
                        </div>
                        <h5 className="font-medium mb-1">{review.title}</h5>
                        <p className="text-gray-600">{review.comment}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <Card className="sticky top-8">
              <CardContent className="p-6">
                <h3 className="text-xl font-semibold mb-4">احجز الآن</h3>
                
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium mb-2">تاريخ الوصول</label>
                    <input
                      type="date"
                      value={checkIn}
                      onChange={(e) => setCheckIn(e.target.value)}
                      className="w-full p-3 border rounded-lg"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">تاريخ المغادرة</label>
                    <input
                      type="date"
                      value={checkOut}
                      onChange={(e) => setCheckOut(e.target.value)}
                      className="w-full p-3 border rounded-lg"
                    />
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium mb-2">عدد الضيوف</label>
                    <select
                      value={guests}
                      onChange={(e) => setGuests(parseInt(e.target.value))}
                      className="w-full p-3 border rounded-lg"
                    >
                      {[1, 2, 3, 4, 5, 6].map(num => (
                        <option key={num} value={num}>
                          {num} {num === 1 ? 'ضيف' : 'ضيوف'}
                        </option>
                      ))}
                    </select>
                  </div>

                  {selectedRoom && nights > 0 && (
                    <div className="bg-gray-50 p-4 rounded-lg">
                      <h4 className="font-medium mb-2">ملخص الحجز</h4>
                      <div className="space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span>نوع الغرفة:</span>
                          <span>{selectedRoom.nameAr}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>عدد الليالي:</span>
                          <span>{nights} ليلة</span>
                        </div>
                        <div className="flex justify-between">
                          <span>سعر الليلة:</span>
                          <span>{formatCurrency(selectedRoom.basePrice)}</span>
                        </div>
                        <div className="flex justify-between font-semibold text-lg border-t pt-2">
                          <span>المجموع:</span>
                          <span>{formatCurrency(selectedRoom.basePrice * nights)}</span>
                        </div>
                      </div>
                    </div>
                  )}

                  <Button 
                    className="w-full bg-primary-600 hover:bg-primary-700 text-lg py-6"
                    disabled={!selectedRoom || !checkIn || !checkOut}
                  >
                    <Calendar className="w-5 h-5 mr-2" />
                    متابعة الحجز
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}