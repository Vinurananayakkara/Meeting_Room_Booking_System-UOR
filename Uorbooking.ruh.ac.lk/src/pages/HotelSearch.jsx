import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaSearch, FaStar, FaMapMarkerAlt, FaFilter, FaHeart, FaWifi, FaParking, FaSwimmingPool, FaDumbbell, FaUtensils, FaCalendarAlt, FaUsers, FaDollarSign, FaBuilding, FaCheckCircle } from 'react-icons/fa';
import { MdLocationOn, MdVerified } from 'react-icons/md';
import { Link } from 'react-router-dom';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { PLACEHOLDERS } from '../utils/placeholders';

const HotelSearch = () => {
  const [hotels, setHotels] = useState([]);
  const [meetingRooms, setMeetingRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [filters, setFilters] = useState({
    city: '',
    checkIn: '',
    checkOut: '',
    guests: 1,
    minPrice: '',
    maxPrice: '',
    starRating: '',
    amenities: []
  });
  const [showFilters, setShowFilters] = useState(false);

  useEffect(() => {
    fetchHotels();
  }, []);

  const fetchHotels = async () => {
    try {
      setLoading(true);
      // Fetch regular hotels
      const hotelsResponse = await api.get('/hotels');
      setHotels(hotelsResponse.data.data || []);
      
      // Fetch meeting rooms
      const meetingRoomsResponse = await api.get('/meeting-rooms');
      setMeetingRooms(meetingRoomsResponse.data.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
      toast.error('Failed to fetch data');
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams();
      if (filters.city) params.append('city', filters.city);
      if (filters.checkIn) params.append('checkIn', filters.checkIn);
      if (filters.checkOut) params.append('checkOut', filters.checkOut);
      if (filters.guests) params.append('guests', filters.guests);
      if (filters.minPrice) params.append('minPrice', filters.minPrice);
      if (filters.maxPrice) params.append('maxPrice', filters.maxPrice);
      if (filters.starRating) params.append('starRating', filters.starRating);

      const response = await api.get(`/hotels/search?${params}`);
      setHotels(response.data.data);
      toast.success(`Found ${response.data.count} hotels`);
    } catch (error) {
      toast.error('Search failed');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const filteredHotels = hotels.filter(hotel => {
    if (activeTab === 'meeting-rooms') return false;
    return (
      (!filters.city || (hotel.city && hotel.city.toLowerCase().includes(filters.city.toLowerCase()))) &&
      (!filters.starRating || hotel.starRating >= parseInt(filters.starRating)) &&
      (!filters.minPrice || hotel.pricePerNight >= parseInt(filters.minPrice)) &&
      (!filters.maxPrice || hotel.pricePerNight <= parseInt(filters.maxPrice)) &&
      (filters.amenities.length === 0 || filters.amenities.every(amenity => 
        hotel.amenities?.includes(amenity)
      ))
    );
  });

  const filteredMeetingRooms = meetingRooms.filter(room => {
    if (activeTab === 'hotels') return false;
    return (
      (!filters.city || (room.location && room.location.toLowerCase().includes(filters.city.toLowerCase()))) &&
      (!filters.guests || room.capacity >= parseInt(filters.guests))
    );
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50">
      {/* Hero Section with Search */}
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="relative bg-gradient-to-r from-blue-900 via-indigo-900 to-blue-800 text-white pt-24 pb-16 mb-12 overflow-hidden shadow-2xl -mt-16"
      >
        {/* Animated Background Pattern */}
        <div className="absolute inset-0 opacity-20">
          <motion.div 
            animate={{ 
              scale: [1, 1.2, 1],
              rotate: [0, 90, 0]
            }}
            transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
            className="absolute top-0 left-0 w-96 h-96 bg-white rounded-full blur-3xl"
          />
          <motion.div 
            animate={{ 
              scale: [1, 1.3, 1],
              rotate: [0, -90, 0]
            }}
            transition={{ duration: 25, repeat: Infinity, ease: "linear" }}
            className="absolute bottom-0 right-0 w-96 h-96 bg-white rounded-full blur-3xl"
          />
          <motion.div 
            animate={{ 
              y: [-20, 20, -20]
            }}
            transition={{ duration: 15, repeat: Infinity, ease: "easeInOut" }}
            className="absolute top-1/2 left-1/2 w-64 h-64 bg-white rounded-full blur-3xl"
          />
        </div>

        <div className="max-w-7xl mx-auto px-4 relative z-10">
          <motion.div
            initial={{ y: 30, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="text-center mb-10"
          >
            <div className="flex items-center justify-center gap-4 mb-6">
              <div className="p-4 bg-white/20 backdrop-blur-sm rounded-2xl shadow-xl">
                <FaBuilding className="text-5xl text-white" />
              </div>
              <motion.h1 
                initial={{ scale: 0.9 }}
                animate={{ scale: 1 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="text-5xl md:text-6xl font-bold text-white drop-shadow-2xl"
              >
                Meeting Rooms & Conference Halls
              </motion.h1>
            </div>
            <motion.p 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.5 }}
              className="text-xl md:text-2xl text-blue-100 mb-3 font-semibold"
            >
              University of Ruhuna Booking System
            </motion.p>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.6 }}
              className="flex items-center justify-center gap-6 text-blue-200 text-sm md:text-base"
            >
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-emerald-300" />
                <span>Professional Spaces</span>
              </div>
              <div className="w-1 h-1 bg-blue-300 rounded-full"></div>
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-emerald-300" />
                <span>Seamless Booking</span>
              </div>
              <div className="w-1 h-1 bg-blue-300 rounded-full"></div>
              <div className="flex items-center gap-2">
                <FaCheckCircle className="text-emerald-300" />
                <span>Instant Confirmation</span>
              </div>
            </motion.div>
          </motion.div>

          {/* Enhanced Search Bar */}
          <motion.div
            initial={{ y: 10, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1, ease: "easeOut" }}
            className="bg-white rounded-2xl shadow-2xl p-6 md:p-8 border border-gray-200"
          >
            <div className="max-w-5xl mx-auto">
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div className="relative">
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                    Check-in Date
                  </label>
                  <div className="relative">
                    <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="date"
                      value={filters.checkIn}
                      onChange={(e) => setFilters({ ...filters, checkIn: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800 bg-white shadow-sm"
                    />
                  </div>
                </div>

                <div className="relative">
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                    Check-out Date
                  </label>
                  <div className="relative">
                    <FaCalendarAlt className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="date"
                      value={filters.checkOut}
                      onChange={(e) => setFilters({ ...filters, checkOut: e.target.value })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800 bg-white shadow-sm"
                    />
                  </div>
                </div>

                <div className="relative">
                  <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                    Guests / Capacity
                  </label>
                  <div className="relative">
                    <FaUsers className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="number"
                      min="1"
                      value={filters.guests}
                      onChange={(e) => setFilters({ ...filters, guests: parseInt(e.target.value) || 1 })}
                      className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800 bg-white shadow-sm"
                      placeholder="Number of guests"
                    />
                  </div>
                </div>

                <div className="flex items-end gap-2">
                  <button
                    onClick={handleSearch}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <FaSearch /> Search
                  </button>
                  <button
                    onClick={() => setShowFilters(!showFilters)}
                    className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-4 py-3 rounded-lg transition-all shadow-sm hover:shadow-md border border-gray-300"
                    title="Advanced Filters"
                  >
                    <FaFilter />
                  </button>
                </div>
              </div>

              {/* Advanced Filters */}
              <AnimatePresence>
                {showFilters && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    className="mt-6 pt-6 border-t border-gray-200"
                  >
                    <h3 className="text-sm font-semibold text-gray-700 mb-4 uppercase tracking-wide">Advanced Filters</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                          Min Price (LKR)
                        </label>
                        <div className="relative">
                          <FaDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="number"
                            placeholder="0"
                            value={filters.minPrice}
                            onChange={(e) => setFilters({ ...filters, minPrice: e.target.value })}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800 bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                          Max Price (LKR)
                        </label>
                        <div className="relative">
                          <FaDollarSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                          <input
                            type="number"
                            placeholder="10000"
                            value={filters.maxPrice}
                            onChange={(e) => setFilters({ ...filters, maxPrice: e.target.value })}
                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800 bg-white"
                          />
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-gray-700 mb-2 uppercase tracking-wide">
                          Star Rating
                        </label>
                        <select
                          value={filters.starRating}
                          onChange={(e) => setFilters({ ...filters, starRating: e.target.value })}
                          className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-gray-800 bg-white"
                        >
                          <option value="">Any Rating</option>
                          <option value="5">5 Stars</option>
                          <option value="4">4+ Stars</option>
                          <option value="3">3+ Stars</option>
                        </select>
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Results */}
      <div className="max-w-7xl mx-auto px-4 py-8">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">
                {loading ? 'Loading Meeting Rooms...' : `${filteredHotels.length + filteredMeetingRooms.length} Meeting Rooms Available`}
              </h2>
              <p className="text-gray-600 text-lg">
                Choose the perfect space for your lectures, seminars, and conferences at University of Ruhuna
              </p>
            </div>
          </div>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="bg-white rounded-2xl shadow-xl overflow-hidden animate-pulse">
                <div className="h-64 bg-gradient-to-br from-gray-200 to-gray-300"></div>
                <div className="p-6">
                  <div className="h-8 bg-gray-300 rounded-lg mb-4"></div>
                  <div className="h-4 bg-gray-200 rounded mb-3"></div>
                  <div className="h-4 bg-gray-200 rounded w-2/3 mb-6"></div>
                  <div className="flex gap-2">
                    <div className="h-12 bg-gray-300 rounded-lg flex-1"></div>
                    <div className="h-12 bg-gray-300 rounded-lg flex-1"></div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {(activeTab === 'all' || activeTab === 'hotels') && filteredHotels.map((hotel) => (
              <motion.div
                key={hotel._id}
                initial={{ opacity: 0, y: 50, scale: 0.9 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                transition={{ 
                  duration: 0.6,
                  delay: 0.15,
                  ease: "easeOut",
                  type: "spring",
                  stiffness: 100
                }}
                whileHover={{ 
                  y: -15, 
                  scale: 1.03,
                  rotateY: 2,
                  transition: { duration: 0.3 }
                }}
                className="group bg-white rounded-3xl shadow-2xl overflow-hidden hover:shadow-[0_20px_60px_rgba(0,0,0,0.3)] transition-all duration-500 border-2 border-transparent hover:border-blue-200"
              >
                <div className="relative h-64 overflow-hidden">
                  <motion.img
                    src={hotel.images?.[0]?.url || PLACEHOLDERS.HOTEL()}
                    alt={hotel.name}
                    className="w-full h-full object-cover"
                    whileHover={{ scale: 1.2, rotate: 2 }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                  {/* Animated Gradient Overlay */}
                  <motion.div 
                    initial={{ opacity: 0 }}
                    whileHover={{ opacity: 1 }}
                    transition={{ duration: 0.4 }}
                    className="absolute inset-0 bg-gradient-to-t from-blue-900/70 via-purple-900/30 to-transparent"
                  />
                </div>

                <div className="p-6 space-y-4">
                  {/* Hotel Name and Stars */}
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h3 className="text-2xl font-bold text-gray-800 mb-1 group-hover:text-blue-600 transition-colors">
                        {hotel.name}
                      </h3>
                      <div className="flex items-center gap-1 text-yellow-400">
                        {[...Array(hotel.starRating)].map((_, i) => (
                          <FaStar key={i} className="text-lg" />
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Location */}
                  <div className="flex items-center gap-2 text-gray-600">
                    <MdLocationOn className="text-blue-500 text-xl" />
                    <span className="font-medium">{hotel.address?.city}, {hotel.address?.country}</span>
                  </div>

                  {/* Description */}
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
                    {hotel.description}
                  </p>

                  {/* Amenities */}
                  <div className="flex items-center gap-3 text-gray-500 text-sm pt-2 border-t border-gray-100">
                    <FaWifi className="text-blue-500" title="WiFi" />
                    <FaParking className="text-blue-500" title="Parking" />
                    <FaSwimmingPool className="text-blue-500" title="Pool" />
                    <FaDumbbell className="text-blue-500" title="Gym" />
                    <FaUtensils className="text-blue-500" title="Restaurant" />
                  </div>

                  {/* Rating and Reviews */}
                  <div className="flex items-center gap-3 pt-2">
                    <div className="bg-gradient-to-r from-blue-600 to-purple-600 text-white px-3 py-2 rounded-xl font-bold text-lg shadow-md">
                      {hotel.rating?.average || 'New'}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-800">Excellent</p>
                      <p className="text-xs text-gray-500">
                        {hotel.rating?.totalReviews || 0} reviews
                      </p>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <motion.div className="flex-1"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Link
                        to={`/hotel/${hotel._id}`}
                        className="block bg-gray-100 hover:bg-gray-200 text-gray-800 text-center py-3 rounded-lg font-semibold transition-all duration-200 border border-gray-300 hover:border-blue-300 shadow-sm hover:shadow-md"
                      >
                        View Details
                      </Link>
                    </motion.div>
                    <motion.div className="flex-1"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                    >
                      <Link
                        to={`/hotel/${hotel._id}`}
                        className="block bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white text-center py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
                      >
                        Book Now
                      </Link>
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}

            {(activeTab === 'all' || activeTab === 'meeting-rooms') && filteredMeetingRooms.map((room, index) => (
              <motion.div
                key={room._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.4,
                  delay: index * 0.05,
                  ease: "easeOut"
                }}
                whileHover={{
                  y: -8,
                  transition: { duration: 0.2 }
                }}
                className="group bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200"
              >
                <div className="relative h-56 overflow-hidden bg-gradient-to-br from-blue-400 to-indigo-600">
                  <motion.img
                    src={room.imageUrl || PLACEHOLDERS.HOTEL()}
                    alt={room.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-gray-900/50 via-transparent to-transparent" />
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1.5 text-xs font-bold rounded-full shadow-lg ${
                      room.status === 'available' 
                        ? 'bg-emerald-500 text-white' 
                        : room.status === 'maintenance'
                        ? 'bg-amber-500 text-white'
                        : 'bg-red-500 text-white'
                    }`}>
                      {room.status === 'available' ? 'Available' : room.status === 'maintenance' ? 'Maintenance' : 'Unavailable'}
                    </span>
                  </div>
                  <div className="absolute bottom-4 left-4">
                    <div className="bg-white/95 backdrop-blur-sm px-4 py-2 rounded-lg shadow-lg">
                      <div className="flex items-baseline gap-1">
                        <span className="text-lg font-bold text-gray-900">LKR</span>
                        <span className="text-2xl font-bold text-blue-600">{parseFloat(room.pricePerHour || 0).toFixed(0)}</span>
                        <span className="text-sm text-gray-600">/hour</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 group-hover:text-blue-600 transition-colors">
                    {room.name}
                  </h3>
                  <p className="text-gray-600 text-sm leading-relaxed line-clamp-2 mb-4">
                    {room.description || 'Professional meeting space with modern amenities'}
                  </p>
                  
                  <div className="flex items-center gap-6 pt-4 border-t border-gray-100 mb-4">
                    <div className="flex items-center gap-2 text-gray-700">
                      <FaUsers className="text-blue-600" />
                      <span className="font-semibold">{room.capacity}</span>
                      <span className="text-sm text-gray-500">People</span>
                    </div>
                    {room.location && (
                      <div className="flex items-center gap-2 text-gray-700">
                        <FaMapMarkerAlt className="text-indigo-600" />
                        <span className="text-sm text-gray-600">{room.location}</span>
                      </div>
                    )}
                  </div>

                  <Link
                    to={`/book-meeting-room/${room._id}`}
                    className="block w-full text-center bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
                  >
                    Book Now
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {!loading && filteredHotels.length === 0 && filteredMeetingRooms.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
            className="text-center py-20 bg-white rounded-xl shadow-lg border border-gray-200"
          >
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <FaBuilding className="text-5xl text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-3">
              No meeting rooms found
            </h3>
            <p className="text-gray-600 text-lg mb-6 max-w-md mx-auto">
              Try adjusting your search filters or check availability for different dates
            </p>
            <button
              onClick={() => {
                setFilters({
                  city: '',
                  checkIn: '',
                  checkOut: '',
                  guests: 1,
                  minPrice: '',
                  maxPrice: '',
                  starRating: '',
                  amenities: []
                });
                fetchHotels();
              }}
              className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white px-8 py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg inline-flex items-center gap-2"
            >
              <FaFilter className="rotate-180" />
              <span>Reset Filters</span>
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default HotelSearch;
