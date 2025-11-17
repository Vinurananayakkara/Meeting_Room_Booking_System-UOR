import React, { useRef, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaChevronLeft, FaChevronRight, FaHeart, FaRegHeart } from 'react-icons/fa';
import { MdStar } from 'react-icons/md';

const HotelDeals = () => {
  const scrollContainerRef = useRef(null);
  const [isHovered, setIsHovered] = useState(false);

  const hotels = [
    {
      id: 1,
      name: 'Kandy Myst by Cinnamon',
      location: 'Kandy, Sri Lanka',
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=800',
      rating: 9,
      ratingText: 'Wonderful',
      reviews: 237,
      originalPrice: 'LKR 63,630',
      currentPrice: 'LKR 42,950',
      nights: 2,
      badge: 'Genius',
      deal: null
    },
    {
      id: 2,
      name: 'Shining Green View',
      location: 'Ella, Sri Lanka',
      image: 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=800',
      rating: 9.1,
      ratingText: 'Wonderful',
      reviews: 770,
      originalPrice: 'LKR 55,755',
      currentPrice: 'LKR 35,124',
      nights: 2,
      badge: 'Genius',
      deal: null
    },
    {
      id: 3,
      name: 'Granbeli Hotel Colombo',
      location: 'Colombo, Sri Lanka',
      image: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=800',
      rating: 8.7,
      ratingText: 'Excellent',
      reviews: 6501,
      originalPrice: 'LKR 78,780',
      currentPrice: 'LKR 41,123',
      nights: 2,
      badge: 'Genius',
      deal: 'Late Escape Deal'
    },
    {
      id: 4,
      name: 'Mirage Kandyan Heights',
      location: 'Kandy, Sri Lanka',
      image: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=800',
      rating: 9.5,
      ratingText: 'Exceptional',
      reviews: 29,
      originalPrice: 'LKR 124,836',
      currentPrice: 'LKR 41,572',
      nights: 2,
      badge: 'Genius',
      deal: 'Late Escape Deal'
    },
    {
      id: 5,
      name: 'Cinnamon Grand Colombo',
      location: 'Colombo, Sri Lanka',
      image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800',
      rating: 8.9,
      ratingText: 'Excellent',
      reviews: 1523,
      originalPrice: 'LKR 95,000',
      currentPrice: 'LKR 52,000',
      nights: 2,
      badge: 'Genius',
      deal: null
    },
    {
      id: 6,
      name: 'Heritance Kandalama',
      location: 'Dambulla, Sri Lanka',
      image: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800',
      rating: 9.2,
      ratingText: 'Wonderful',
      reviews: 892,
      originalPrice: 'LKR 110,000',
      currentPrice: 'LKR 68,500',
      nights: 2,
      badge: 'Genius',
      deal: 'Late Escape Deal'
    }
  ];

  const scroll = (direction) => {
    if (scrollContainerRef.current) {
      const scrollAmount = 350;
      scrollContainerRef.current.scrollBy({
        left: direction === 'left' ? -scrollAmount : scrollAmount,
        behavior: 'smooth'
      });
    }
  };

  // Auto-scroll functionality
  useEffect(() => {
    if (isHovered) return; // Pause auto-scroll when hovering

    const autoScroll = setInterval(() => {
      if (scrollContainerRef.current) {
        const container = scrollContainerRef.current;
        const maxScroll = container.scrollWidth - container.clientWidth;
        
        // If reached the end, scroll back to start
        if (container.scrollLeft >= maxScroll - 10) {
          container.scrollTo({
            left: 0,
            behavior: 'smooth'
          });
        } else {
          // Otherwise, scroll right
          container.scrollBy({
            left: 350,
            behavior: 'smooth'
          });
        }
      }
    }, 3000); // Auto-scroll every 3 seconds

    return () => clearInterval(autoScroll);
  }, [isHovered]);

  return (
    <section className="py-12 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-6">
          <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white mb-2">
            Deals for the weekend
          </h2>
          <p className="text-gray-600 dark:text-gray-400">
            Save on stays for October 24 - October 26
          </p>
        </div>

        {/* Scrollable Container */}
        <div 
          className="relative group"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Left Arrow */}
          <button
            onClick={() => scroll('left')}
            className="absolute left-0 top-1/2 -translate-y-1/2 z-10 bg-white dark:bg-gray-800 shadow-lg rounded-full p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:scale-110 transform -translate-x-4"
            aria-label="Scroll left"
          >
            <FaChevronLeft className="text-gray-700 dark:text-gray-300 text-xl" />
          </button>

          {/* Hotels Container */}
          <div
            ref={scrollContainerRef}
            className="flex gap-4 overflow-x-auto scroll-smooth pb-4"
            style={{ 
              scrollbarWidth: 'none',
              msOverflowStyle: 'none',
              WebkitOverflowScrolling: 'touch'
            }}
          >
            {hotels.map((hotel) => (
              <Link
                key={hotel.id}
                to={`/hotel/${hotel.id}`}
                className="flex-shrink-0 w-72 group/card"
              >
                <div className="bg-white dark:bg-gray-800 rounded-lg overflow-hidden shadow-md hover:shadow-xl transition-all duration-300 transform hover:scale-[1.02]">
                  {/* Image */}
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={hotel.image}
                      alt={hotel.name}
                      className="w-full h-full object-cover group-hover/card:scale-110 transition-transform duration-500"
                    />
                    {/* Favorite Button */}
                    <button className="absolute top-3 right-3 bg-white rounded-full p-2 shadow-md hover:scale-110 transition-transform">
                      <FaRegHeart className="text-gray-700 text-lg" />
                    </button>
                    {/* Badge */}
                    {hotel.badge && (
                      <div className="absolute top-3 left-3 bg-blue-600 text-white text-xs font-semibold px-2 py-1 rounded">
                        {hotel.badge}
                      </div>
                    )}
                  </div>

                  {/* Content */}
                  <div className="p-4">
                    {/* Hotel Name */}
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1 line-clamp-1">
                      {hotel.name}
                    </h3>
                    
                    {/* Location */}
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">
                      {hotel.location}
                    </p>

                    {/* Rating */}
                    <div className="flex items-center gap-2 mb-3">
                      <div className="bg-blue-600 text-white text-sm font-bold px-2 py-1 rounded">
                        {hotel.rating}
                      </div>
                      <div className="text-sm">
                        <span className="font-semibold text-gray-900 dark:text-white">{hotel.ratingText}</span>
                        <span className="text-gray-600 dark:text-gray-400 ml-1">
                          {hotel.reviews.toLocaleString()} reviews
                        </span>
                      </div>
                    </div>

                    {/* Deal Badge */}
                    {hotel.deal && (
                      <div className="inline-block bg-green-600 text-white text-xs font-semibold px-2 py-1 rounded mb-3">
                        {hotel.deal}
                      </div>
                    )}

                    {/* Price */}
                    <div className="flex items-baseline gap-2 mt-2">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {hotel.nights} nights
                      </span>
                      <span className="text-sm text-gray-500 dark:text-gray-400 line-through">
                        {hotel.originalPrice}
                      </span>
                      <span className="text-xl font-bold text-gray-900 dark:text-white">
                        {hotel.currentPrice}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Right Arrow */}
          <button
            onClick={() => scroll('right')}
            className="absolute right-0 top-1/2 -translate-y-1/2 z-10 bg-white dark:bg-gray-800 shadow-lg rounded-full p-3 opacity-0 group-hover:opacity-100 transition-opacity duration-300 hover:scale-110 transform translate-x-4"
            aria-label="Scroll right"
          >
            <FaChevronRight className="text-gray-700 dark:text-gray-300 text-xl" />
          </button>
        </div>
      </div>

      <style dangerouslySetInnerHTML={{__html: `
        .overflow-x-auto::-webkit-scrollbar {
          display: none;
        }
      `}} />
    </section>
  );
};

export default HotelDeals;
