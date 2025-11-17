'use client'

import { useState, useEffect } from 'react'
import { useSearchParams } from 'next/navigation'
import { MapPin, Star, Wifi, Car, Coffee, Filter } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Header } from '@/components/layout/header'
import { Footer } from '@/components/layout/footer'
import { formatCurrency } from '@/lib/utils'

interface Hotel {
  id: string
  name: string
  nameAr: string
  slug: string
  city: string
  starRating: number
  averageRating: number
  totalReviews: number
  minPrice: number
  featuredImage?: string
  images: string[]
  amenities: string[]
  availableRoomsCount: number
  totalBookings: number
}

interface SearchResponse {
  success: boolean
  data: {
    hotels: Hotel[]
    total: number
  }
}

export default function SearchPage() {
  const searchParams = useSearchParams()
  const [hotels, setHotels] = useState<Hotel[]>([])
  const [loading, setLoading] = useState(true)
  const [filters, setFilters] = useState({
    minPrice: 0,
    maxPrice: 100000,
    starRating: 0,
    propertyType: ''
  })

  const destination = searchParams.get('destination') || ''
  const checkIn = searchParams.get('checkIn') || ''
  const checkOut = searchParams.get('checkOut') || ''
  const guests = searchParams.get('guests') || '2'

  useEffect(() => {
    searchHotels()
  }, [searchParams, filters])

  const searchHotels = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams({
        destination,
        checkIn,
        checkOut,
        guests,
        ...filters
      })

      const response = await fetch(`/api/hotels?${params}`)
      const data: SearchResponse = await response.json()
      
      if (data.success) {
        setHotels(data.data.hotels)
      }
    } catch (error) {
      console.error('Search error:', error)
    } finally {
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
    return <Icon className="w-4 h-4" />
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <Header />
      
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Results Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {destination ? `فنادق في ${destination}` : 'جميع الفنادق'}
          </h1>
          <p className="text-gray-600">
            {checkIn && checkOut 
              ? `من ${checkIn} إلى ${checkOut} - ${guests} ضيف`
              : `${hotels.length} فندق متاح`
            }
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Filters Sidebar */}
          <div className="lg:col-span-1">
            <Card>
              <CardContent className="p-6">
                <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                  <Filter className="w-5 h-5" />
                  تصفية النتائج
                </h3>
                
                <div className="space-y-6">
                  {/* Star Rating Filter */}
                  <div>
                    <label className="block text-sm font-medium mb-2">تقييم النجوم</label>
                    <select
                      value={filters.starRating}
                      onChange={(e) => setFilters(prev => ({ ...prev, starRating: parseInt(e.target.value) }))}
                      className="w-full p-2 border rounded-md"
                    >
                      <option value={0}>جميع التقييمات</option>
                      <option value={3}>3+ نجوم</option>
                      <option value={4}>4+ نجوم</option>
                      <option value={5}>5 نجوم</option>
                    </select>
                  </div>

                  {/* Price Range Filter */}
                  <div>
                    <label className="block text-sm font-medium mb-2">السعر للليلة</label>
                    <div className="space-y-2">
                      <input
                        type="range"
                        min="0"
                        max="100000"
                        value={filters.maxPrice}
                        onChange={(e) => setFilters(prev => ({ ...prev, maxPrice: parseInt(e.target.value) }))}
                        className="w-full"
                      />
                      <div className="flex justify-between text-sm text-gray-600">
                        <span>0 دج</span>
                        <span>{formatCurrency(filters.maxPrice)}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Hotels Results */}
          <div className="lg:col-span-3">
            {loading ? (
              <div className="space-y-6">
                {[...Array(6)].map((_, i) => (
                  <Card key={i} className="animate-pulse">
                    <CardContent className="p-6">
                      <div className="flex gap-6">
                        <div className="w-64 h-48 bg-gray-300 rounded-lg"></div>
                        <div className="flex-1 space-y-4">
                          <div className="h-6 bg-gray-300 rounded w-3/4"></div>
                          <div className="h-4 bg-gray-300 rounded w-1/2"></div>
                          <div className="h-4 bg-gray-300 rounded w-2/3"></div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : hotels.length === 0 ? (
              <div className="text-center py-12">
                <div className="text-gray-400 text-6xl mb-4">🏨</div>
                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                  لا توجد فنادق متاحة
                </h3>
                <p className="text-gray-600">
                  جرب تغيير معايير البحث أو التواريخ
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                {hotels.map((hotel) => (
                  <Card key={hotel.id} className="overflow-hidden hover:shadow-lg transition-shadow">
                    <CardContent className="p-0">
                      <div className="flex flex-col md:flex-row">
                        {/* Hotel Image */}
                        <div className="md:w-64 h-48 bg-gray-200 relative">
                          {hotel.featuredImage ? (
                            <img
                              src={hotel.featuredImage}
                              alt={hotel.nameAr}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-gray-400">
                              <MapPin className="w-12 h-12" />
                            </div>
                          )}
                          {hotel.isFeatured && (
                            <div className="absolute top-3 right-3 bg-orange-500 text-white px-2 py-1 rounded text-xs font-semibold">
                              مميز
                            </div>
                          )}
                        </div>

                        {/* Hotel Details */}
                        <div className="flex-1 p-6">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <h3 className="text-xl font-bold text-gray-900 mb-1">
                                {hotel.nameAr}
                              </h3>
                              <div className="flex items-center gap-2 text-gray-600">
                                <MapPin className="w-4 h-4" />
                                <span>{hotel.city}</span>
                                <span>•</span>
                                <div className="flex items-center gap-1">
                                  <Star className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                                  <span>{hotel.starRating} نجوم</span>
                                </div>
                              </div>
                            </div>
                            <div className="text-left">
                              <div className="text-2xl font-bold text-primary-600">
                                {formatCurrency(hotel.minPrice)}
                              </div>
                              <div className="text-sm text-gray-500">لليلة الواحدة</div>
                            </div>
                          </div>

                          {/* Rating */}
                          {hotel.averageRating > 0 && (
                            <div className="flex items-center gap-2 mb-3">
                              <div className="bg-primary-600 text-white px-2 py-1 rounded text-sm font-semibold">
                                {hotel.averageRating}
                              </div>
                              <span className="text-gray-600">
                                ممتاز ({hotel.totalReviews} تقييم)
                              </span>
                            </div>
                          )}

                          {/* Amenities */}
                          {hotel.amenities && hotel.amenities.length > 0 && (
                            <div className="flex items-center gap-4 mb-4">
                              {hotel.amenities.slice(0, 3).map((amenity, index) => (
                                <div key={index} className="flex items-center gap-1 text-gray-600">
                                  {getAmenityIcon(amenity)}
                                  <span className="text-sm">{amenity}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Actions */}
                          <div className="flex justify-between items-center">
                            <div className="text-sm text-gray-500">
                              {hotel.availableRoomsCount} غرفة متاحة
                            </div>
                            <Button 
                              onClick={() => window.location.href = `/hotel/${hotel.slug}`}
                              className="bg-primary-600 hover:bg-primary-700"
                            >
                              عرض التفاصيل
                            </Button>
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  )
}