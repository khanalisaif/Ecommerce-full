import { useState, useEffect, useRef, useCallback } from 'react'
import { Star, ChevronLeft, ChevronRight, Quote, CheckCircle2, HeartHandshake } from 'lucide-react'
import feedbackService from '../services/feedbackService'

// Fallback initial dummy items in case network request is pending
const FALLBACK_FEEDBACKS = [
  {
    _id: 'fb-1',
    name: 'Priya Sharma',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80',
    note: 'Zenpha Ashwagandha Gummies have genuinely changed my daily routine! Better focus at work and much more relaxed sleep. 100% recommended!',
    rating: 5,
    designation: 'Verified Buyer • Delhi',
  },
  {
    _id: 'fb-2',
    name: 'Rahul Verma',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80',
    note: 'Lung Detox Tea tastes surprisingly refreshing and mild. Great aroma, helped me breathe easier after long commutes in the city.',
    rating: 5,
    designation: 'Verified Buyer • Mumbai',
  },
  {
    _id: 'fb-3',
    name: 'Ananya Patel',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80',
    note: 'The Weight Management Herbal Tea has become my favorite morning ritual. Natural ingredients and zero bitter aftertaste!',
    rating: 5,
    designation: 'Verified Buyer • Ahmedabad',
  },
  {
    _id: 'fb-4',
    name: 'Vikram Malhotra',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80',
    note: 'Super fast delivery and elegant packaging. These gummies are tasty yet effective. Love the transparent ingredient list.',
    rating: 5,
    designation: 'Fitness Enthusiast • Bengaluru',
  },
  {
    _id: 'fb-5',
    name: 'Sneha Reddy',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80',
    note: "Women's Period Care Tea has been such a soothing relief during cramps. The hibiscus rose blend is soothing and very calming.",
    rating: 5,
    designation: 'Verified Customer • Hyderabad',
  },
  {
    _id: 'fb-6',
    name: 'Arjun Kapoor',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=150&auto=format&fit=crop&q=80',
    note: 'Top-notch Ayurvedic products. No artificial sugar rush in gummies, just clean and authentic herbal goodness.',
    rating: 5,
    designation: 'Verified Buyer • Pune',
  },
  {
    _id: 'fb-7',
    name: 'Pooja Nair',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80',
    note: 'Customer service is truly 24/7 and helpful! My order reached within 2 days. The Ashwagandha gummies are exceptional.',
    rating: 5,
    designation: 'Verified Buyer • Kerala',
  },
  {
    _id: 'fb-8',
    name: 'Rohan Joshi',
    avatar: 'https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80',
    note: 'Very impressed with the quality. Usually skeptical about online herbal brands, but Zenpha won my trust completely.',
    rating: 5,
    designation: 'Verified Customer • Jaipur',
  },
  {
    _id: 'fb-9',
    name: 'Kavita Mehta',
    avatar: 'https://images.unsplash.com/photo-1524504388940-b1c1722653e1?w=150&auto=format&fit=crop&q=80',
    note: 'Packaging is gorgeous and the teas taste authentic without any artificial flavors. Will definitely order again!',
    rating: 5,
    designation: 'Verified Buyer • Kolkata',
  },
  {
    _id: 'fb-10',
    name: 'Amitabh Singhania',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80',
    note: 'Great experience from ordering to delivery. Products are authentic, clean and deliver tangible wellness results.',
    rating: 5,
    designation: 'Verified Buyer • Chandigarh',
  },
]

export default function FeedbackSlider() {
  const [feedbacks, setFeedbacks] = useState(FALLBACK_FEEDBACKS)
  const [currentIndex, setCurrentIndex] = useState(0)
  const [isPaused, setIsPaused] = useState(false)
  const [visibleCount, setVisibleCount] = useState(3)
  const touchStartX = useRef(0)
  const touchEndX = useRef(0)

  // Fetch feedbacks from backend
  useEffect(() => {
    let isMounted = true
    feedbackService
      .getPublicFeedbacks()
      .then((res) => {
        const list = res?.data?.data?.feedbacks || res?.data?.feedbacks
        if (isMounted && Array.isArray(list) && list.length > 0) {
          setFeedbacks(list)
        }
      })
      .catch(() => {
        // Keep fallback feedbacks
      })
    return () => {
      isMounted = false
    }
  }, [])

  // Responsive visible count: 1 on mobile (<640px), 2 on tablet (<1024px), 3 on desktop (>=1024px)
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth < 640) {
        setVisibleCount(1)
      } else if (window.innerWidth < 1024) {
        setVisibleCount(2)
      } else {
        setVisibleCount(3)
      }
    }
    handleResize()
    window.addEventListener('resize', handleResize)
    return () => window.removeEventListener('resize', handleResize)
  }, [])

  const maxIndex = Math.max(0, feedbacks.length - visibleCount)

  const handleNext = useCallback(() => {
    setCurrentIndex((prev) => (prev >= maxIndex ? 0 : prev + 1))
  }, [maxIndex])

  const handlePrev = useCallback(() => {
    setCurrentIndex((prev) => (prev <= 0 ? maxIndex : prev - 1))
  }, [maxIndex])

  // 3-second automatic sliding (auto route)
  useEffect(() => {
    if (isPaused || feedbacks.length <= visibleCount) return
    const interval = setInterval(() => {
      handleNext()
    }, 3000)
    return () => clearInterval(interval)
  }, [isPaused, handleNext, feedbacks.length, visibleCount])

  if (!feedbacks || feedbacks.length === 0) return null

  // Touch handlers for mobile swipe
  const handleTouchStart = (e) => {
    touchStartX.current = e.touches[0].clientX
  }

  const handleTouchMove = (e) => {
    touchEndX.current = e.touches[0].clientX
  }

  const handleTouchEnd = () => {
    const diff = touchStartX.current - touchEndX.current
    if (Math.abs(diff) > 40) {
      if (diff > 0) handleNext()
      else handlePrev()
    }
  }

  return (
    <section className="w-full max-w-[1720px] mx-auto px-2 sm:px-3 lg:px-4 py-4 sm:py-6">
      <div
        className="relative rounded-2xl md:rounded-3xl lg:rounded-[36px] overflow-hidden border border-pink-100 shadow-sm py-8 sm:py-10 md:py-12 px-3 sm:px-5 md:px-7"
        style={{
          background: 'linear-gradient(180deg, #ffffff 0%, #fdf2f8 50%, #ffffff 100%)',
        }}
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
      >
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-pink-50 border border-pink-200/60 text-pink-700 text-xs font-bold uppercase tracking-wider mb-2.5">
              <HeartHandshake size={14} className="text-pink-600" />
              Real Stories & Experiences
            </div>
            <h2 className="text-2xl sm:text-3xl md:text-4xl font-black text-gray-900 tracking-tight">
              Loved by <span className="text-transparent bg-clip-text bg-gradient-to-r from-pink-600 to-purple-600">10,000+ Customers</span>
            </h2>
            <p className="text-gray-500 text-xs sm:text-sm mt-1 max-w-xl">
              Authentic reviews and real experiences from our wellness community across India.
            </p>
          </div>
        </div>

        {/* Carousel Container with Physical Left/Right Floating Buttons */}
        <div className="relative group/carousel">
          {/* Carousel Viewport */}
          <div
            className="overflow-hidden cursor-grab active:cursor-grabbing px-1 py-3"
            onTouchStart={handleTouchStart}
            onTouchMove={handleTouchMove}
            onTouchEnd={handleTouchEnd}
          >
            <div
              className="flex transition-transform duration-700 ease-out"
              style={{
                transform: `translateX(-${currentIndex * (100 / visibleCount)}%)`,
              }}
            >
              {feedbacks.map((fb, idx) => {
                const stars = Number(fb.rating) || 5
                return (
                  <div
                    key={fb._id || fb.id || idx}
                    className="px-2 sm:px-3 flex-shrink-0"
                    style={{ width: `${100 / visibleCount}%` }}
                  >
                    <div className="relative h-full flex flex-col justify-between bg-white rounded-3xl p-6 md:p-7 border border-pink-100/80 shadow-sm hover:shadow-xl hover:border-pink-300 transition-all duration-300 group">
                      {/* Background Decorative Quote */}
                      <div className="absolute top-5 right-5 text-pink-100 group-hover:text-pink-200 transition-colors pointer-events-none">
                        <Quote size={46} className="rotate-180" />
                      </div>

                      <div>
                        {/* Rating Stars */}
                        <div className="flex items-center gap-1 mb-3">
                          {[...Array(5)].map((_, i) => (
                            <Star
                              key={i}
                              size={14}
                              className={
                                i < stars
                                  ? 'fill-amber-400 text-amber-400'
                                  : 'fill-gray-200 text-gray-200'
                              }
                            />
                          ))}
                          <span className="text-xs font-bold text-gray-500 ml-1.5">{stars}.0</span>
                        </div>

                        {/* Note / Feedback Text */}
                        <p className="text-gray-700 text-sm md:text-[14.5px] leading-relaxed mb-6 font-normal line-clamp-4 group-hover:text-gray-900 transition-colors">
                          &ldquo;{fb.note}&rdquo;
                        </p>
                      </div>

                      {/* Customer Profile Row */}
                      <div className="flex items-center gap-3.5 pt-4 border-t border-gray-100">
                        {/* Avatar / DP */}
                        <div className="relative flex-shrink-0">
                          {fb.avatar ? (
                            <img
                              src={fb.avatar}
                              alt={fb.name}
                              className="w-12 h-12 rounded-full object-cover ring-2 ring-pink-400/50 shadow-sm"
                              onError={(e) => {
                                e.currentTarget.style.display = 'none'
                                if (e.currentTarget.nextSibling) {
                                  e.currentTarget.nextSibling.style.display = 'flex'
                                }
                              }}
                            />
                          ) : null}
                          <div
                            className="w-12 h-12 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white font-bold text-base flex items-center justify-center ring-2 ring-pink-300 shadow-sm"
                            style={{ display: fb.avatar ? 'none' : 'flex' }}
                          >
                            {fb.name ? fb.name.charAt(0).toUpperCase() : 'Z'}
                          </div>
                        </div>

                        {/* Name & Designation */}
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center gap-1.5">
                            <h4 className="font-bold text-gray-900 text-sm truncate">{fb.name}</h4>
                            <CheckCircle2 size={13} className="text-emerald-500 flex-shrink-0" />
                          </div>
                          <p className="text-[11.5px] text-gray-400 font-medium truncate mt-0.5">
                            {fb.designation || 'Verified Buyer'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Left Navigation Floating Button (Matching Hero2 Product Carousel) */}
          {feedbacks.length > visibleCount && (
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous Feedback"
              className="absolute left-0 sm:left-1 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-gray-800 shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer z-30 border border-gray-100 hover:border-pink-300"
            >
              <ChevronLeft size={20} className="text-gray-800" strokeWidth={2.5} />
            </button>
          )}

          {/* Right Navigation Floating Button (Matching Hero2 Product Carousel) */}
          {feedbacks.length > visibleCount && (
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next Feedback"
              className="absolute right-0 sm:right-1 top-1/2 -translate-y-1/2 w-9 h-9 sm:w-11 sm:h-11 rounded-full bg-white text-gray-800 shadow-xl flex items-center justify-center hover:scale-110 active:scale-95 transition-all cursor-pointer z-30 border border-gray-100 hover:border-pink-300"
            >
              <ChevronRight size={20} className="text-gray-800" strokeWidth={2.5} />
            </button>
          )}
        </div>

        {/* Carousel Indicators / Dots */}
        {feedbacks.length > visibleCount && (
          <div className="flex items-center justify-center gap-1.5 mt-8">
            {Array.from({ length: maxIndex + 1 }).map((_, dotIdx) => (
              <button
                key={dotIdx}
                onClick={() => setCurrentIndex(dotIdx)}
                aria-label={`Go to slide ${dotIdx + 1}`}
                className={`transition-all duration-300 rounded-full h-2 cursor-pointer ${currentIndex === dotIdx
                    ? 'w-7 bg-gradient-to-r from-pink-500 to-purple-600'
                    : 'w-2 bg-gray-200 hover:bg-gray-300'
                  }`}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  )
}
