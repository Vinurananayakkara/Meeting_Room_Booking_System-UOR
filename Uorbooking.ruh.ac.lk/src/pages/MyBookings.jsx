import React, { useState, useEffect, useContext, useCallback } from 'react';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaMapMarkerAlt, FaUser, FaClock, FaTimes, FaHotel, FaBuilding, FaCheckCircle, FaExclamationCircle, FaInfoCircle } from 'react-icons/fa';
import api from '../utils/api';
import toast from 'react-hot-toast';
import { UserContext } from '../App';
import { PLACEHOLDERS } from '../utils/placeholders';

const MyBookings = () => {
  const { user } = useContext(UserContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [meetingBookings, setMeetingBookings] = useState([]);
  const [filter, setFilter] = useState('all');
  const errorShownRef = React.useRef({ hotel: false, meeting: false });
  
  // Check if user is admin - safely parse user object
  const isAdmin = React.useMemo(() => {
    if (!user) return false;
    try {
      const userData = typeof user === 'string' ? JSON.parse(user) : user;
      return userData?.role === 'admin';
    } catch (error) {
      console.error('Error parsing user data:', error);
      return false;
    }
  }, [user]);

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    errorShownRef.current = { hotel: false, meeting: false };
    const token = localStorage.getItem('access_token');
    if (!token) {
      toast.error('Please login to view bookings');
      setLoading(false);
      return;
    }

    // Admin fetches all reservations, regular users fetch only their own
    // Try admin endpoint first if user appears to be admin, fallback to user endpoint on 403
    const hotelEndpoint = isAdmin 
      ? '/reservations'
      : '/reservations/my-reservations';

    const meetingEndpoint = isAdmin
      ? '/meeting-rooms/bookings'
      : '/meeting-rooms/my-bookings';

    // Fetch hotel reservations and meeting bookings separately to handle errors independently
    try {
      const hotelRes = await api.get(hotelEndpoint);
      setBookings(hotelRes.data?.data || hotelRes.data || []);
      errorShownRef.current.hotel = false; // Reset on success
    } catch (error) {
      console.error('Fetch hotel bookings error:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        endpoint: hotelEndpoint,
        isNetworkError: !error.response
      });
      
      // If admin endpoint fails with 403, try user endpoint as fallback
      if (error.response?.status === 403 && isAdmin) {
        try {
          const fallbackRes = await api.get('/reservations/my-reservations');
          setBookings(fallbackRes.data?.data || fallbackRes.data || []);
          errorShownRef.current.hotel = false;
          // Success with fallback, continue to fetch meeting bookings
        } catch (fallbackError) {
          console.error('Fallback hotel bookings error:', fallbackError);
          setBookings([]);
          if (!errorShownRef.current.hotel) {
            errorShownRef.current.hotel = true;
            const errorMessage = fallbackError.response?.data?.message || fallbackError.response?.data?.error || 'Failed to fetch hotel bookings';
            toast.error(errorMessage);
          }
        }
      } else {
        setBookings([]);
        if (!errorShownRef.current.hotel && (error.response?.status !== 403 || !isAdmin)) {
          errorShownRef.current.hotel = true;
          if (!error.response) {
            // Network error - backend might not be running
            console.error('Network error - check if backend is running');
            toast.error('Unable to connect to server. Please check if the backend is running.');
          } else if (error.response?.status === 401) {
            toast.error('Please login to view bookings');
          } else if (error.response?.status === 403) {
            toast.error('You do not have permission to view these bookings');
          } else if (error.response?.status !== 404) {
            // Only show error if it's not a 404 (no bookings found)
            const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to fetch hotel bookings';
            toast.error(errorMessage);
          }
        }
      }
    }

    try {
      const meetingRes = await api.get(meetingEndpoint);
      setMeetingBookings(meetingRes.data?.data || meetingRes.data || []);
      errorShownRef.current.meeting = false; // Reset on success
    } catch (error) {
      console.error('Fetch meeting bookings error:', {
        message: error.message,
        status: error.response?.status,
        statusText: error.response?.statusText,
        data: error.response?.data,
        endpoint: meetingEndpoint,
        isNetworkError: !error.response
      });
      
      // If admin endpoint fails with 403, try user endpoint as fallback
      if (error.response?.status === 403 && isAdmin) {
        try {
          const fallbackRes = await api.get('/meeting-rooms/my-bookings');
          setMeetingBookings(fallbackRes.data?.data || fallbackRes.data || []);
          errorShownRef.current.meeting = false;
          // Success with fallback, don't show error
        } catch (fallbackError) {
          console.error('Fallback meeting bookings error:', fallbackError);
          setMeetingBookings([]);
          if (!errorShownRef.current.meeting) {
            errorShownRef.current.meeting = true;
            const errorMessage = fallbackError.response?.data?.message || fallbackError.response?.data?.error || 'Failed to fetch meeting room bookings';
            toast.error(errorMessage);
          }
        }
      } else {
        setMeetingBookings([]);
        if (!errorShownRef.current.meeting && (error.response?.status !== 403 || !isAdmin)) {
          errorShownRef.current.meeting = true;
          if (!error.response) {
            // Network error - backend might not be running
            console.error('Network error - check if backend is running');
            toast.error('Unable to connect to server. Please check if the backend is running.');
          } else if (error.response?.status === 401) {
            toast.error('Please login to view bookings');
          } else if (error.response?.status === 403) {
            toast.error('You do not have permission to view these bookings');
          } else if (error.response?.status !== 404) {
            // Only show error if it's not a 404 (no bookings found)
            const errorMessage = error.response?.data?.message || error.response?.data?.error || 'Failed to fetch meeting room bookings';
            toast.error(errorMessage);
          }
        }
      }
    }

    setLoading(false);
  }, [isAdmin]);

  useEffect(() => {
    if (user) {
      fetchBookings();
    }
  }, [user, fetchBookings]);

  const handleCancelBooking = async (bookingId) => {
    if (!bookingId || typeof bookingId !== 'string' || bookingId.length !== 24) {
      toast.error('Invalid booking ID');
      return;
    }
    if (!window.confirm('Are you sure you want to cancel this booking?')) {
      return;
    }

    try {
      await api.put(
        `/reservations/${bookingId}/cancel`,
        { reason: 'User requested cancellation' }
      );
      toast.success('Booking cancelled successfully');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to cancel booking');
    }
  };

  const handleDeleteBooking = async (bookingId) => {
    if (!bookingId || typeof bookingId !== 'string' || bookingId.length !== 24) {
      toast.error('Invalid booking ID');
      return;
    }
    if (!window.confirm('Are you sure you want to permanently delete this cancelled booking?')) {
      return;
    }

    try {
      await api.delete(`/reservations/${bookingId}`);
      toast.success('Booking deleted successfully');
      fetchBookings();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to delete booking');
    }
  };

  const getStatusColor = (status) => {
    const colors = {
      pending: 'bg-yellow-100 text-yellow-800',
      confirmed: 'bg-green-100 text-green-800',
      'checked-in': 'bg-blue-100 text-blue-800',
      'checked-out': 'bg-gray-100 text-gray-800',
      cancelled: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const filteredBookings = bookings.filter(booking => {
    if (filter === 'all') return true;
    return booking.status === filter;
  });
  
  const filteredMeetingBookings = meetingBookings.filter(b => {
    if (filter === 'all') return true;
    return b.status === filter;
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center pt-20">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-blue-50/30 to-indigo-50/30 pt-20 pb-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4 }}
          className="mb-8"
        >
          <div className="flex items-center gap-4 mb-4">
            <div className="p-3 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-xl shadow-lg">
              <FaCalendarAlt className="text-3xl text-white" />
            </div>
            <div>
              <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-2">
                {isAdmin ? 'All Bookings' : 'My Bookings'}
              </h1>
              <p className="text-gray-600 text-lg">
                {isAdmin ? 'Manage and track all hotel and meeting room bookings across the platform' : 'View and manage all your reservations in one place'}
              </p>
            </div>
          </div>

          {/* Stats Summary */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            {[
              { label: 'Total', count: bookings.length + meetingBookings.length, color: 'blue' },
              { label: 'Confirmed', count: bookings.filter(b => b.status === 'confirmed').length + meetingBookings.filter(b => b.status === 'confirmed').length, color: 'green' },
              { label: 'Pending', count: bookings.filter(b => b.status === 'pending').length + meetingBookings.filter(b => b.status === 'pending').length, color: 'yellow' },
              { label: 'Cancelled', count: bookings.filter(b => b.status === 'cancelled').length + meetingBookings.filter(b => b.status === 'cancelled').length, color: 'red' }
            ].map((stat, idx) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.1 }}
                className={`bg-white rounded-xl p-4 shadow-md border border-gray-200 ${
                  stat.color === 'blue' ? 'border-l-4 border-l-blue-600' :
                  stat.color === 'green' ? 'border-l-4 border-l-green-600' :
                  stat.color === 'yellow' ? 'border-l-4 border-l-yellow-600' :
                  'border-l-4 border-l-red-600'
                }`}
              >
                <div className="text-2xl font-bold text-gray-900">{stat.count}</div>
                <div className="text-sm text-gray-600 font-medium">{stat.label}</div>
              </motion.div>
            ))}
          </div>

          {/* Filters */}
          <div className="bg-white rounded-xl shadow-md p-4 border border-gray-200">
            <div className="flex flex-wrap gap-2">
              {['all', 'pending', 'confirmed', 'checked-in', 'checked-out', 'cancelled'].map((status) => (
                <button
                  key={status}
                  onClick={() => setFilter(status)}
                  className={`px-5 py-2.5 rounded-lg font-semibold text-sm transition-all duration-200 ${
                    filter === status
                      ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg transform scale-105'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200 border border-gray-300'
                  }`}
                >
                  {status.charAt(0).toUpperCase() + status.slice(1).replace('-', ' ')}
                </button>
              ))}
            </div>
          </div>
        </motion.div>

        {filteredBookings.length === 0 && filteredMeetingBookings.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="text-center py-20 bg-white rounded-xl shadow-lg border border-gray-200"
          >
            <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
              <FaCalendarAlt className="text-5xl text-gray-400" />
            </div>
            <h3 className="text-2xl font-bold text-gray-900 mb-2">No bookings found</h3>
            <p className="text-gray-600 mb-6">
              {filter === 'all' 
                ? "You haven't made any bookings yet" 
                : `No ${filter} bookings found. Try selecting a different filter.`}
            </p>
          </motion.div>
        ) : (
          <div className="space-y-8">
            {/* Hotel Room Reservations */}
            {filteredBookings.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-gray-200">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <FaHotel className="text-2xl text-blue-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900">Hotel Reservations</h2>
                  <span className="ml-auto px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-semibold">
                    {filteredBookings.length} {filteredBookings.length === 1 ? 'booking' : 'bookings'}
                  </span>
                </div>
                <div className="space-y-4">
                  {filteredBookings.map((booking, index) => (
                    <motion.div
                      key={booking._id || booking.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ 
                        duration: 0.3,
                        delay: index * 0.05,
                        ease: "easeOut"
                      }}
                      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 group"
                    >
                      <div className="flex flex-col lg:flex-row">
                        <div className="lg:w-64 h-48 lg:h-auto relative overflow-hidden">
                          <img
                            src={booking.room?.images?.[0]?.url || PLACEHOLDERS.HOTEL()}
                            alt={booking.room?.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute top-4 right-4">
                            <span className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${getStatusColor(booking.status)}`}>
                              {booking.status.replace('-', ' ').toUpperCase()}
                            </span>
                          </div>
                        </div>

                        <div className="flex-1 p-6">
                          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                            <div className="flex-1">
                              <h3 className="text-2xl font-bold text-gray-900 mb-2">
                                {booking.hotel?.name}
                              </h3>
                              <div className="flex items-center gap-2 text-gray-600 mb-2">
                                <FaMapMarkerAlt className="text-blue-600" />
                                <span className="font-medium">
                                  {booking.hotel?.address?.city}, {booking.hotel?.address?.country}
                                </span>
                              </div>
                              <p className="text-lg text-gray-700 font-semibold mb-3">
                                {booking.room?.name || booking.room?.roomType}
                              </p>
                              
                              {/* Show user details for admin */}
                              {isAdmin && booking.user && (
                                <div className="mt-3 flex items-center gap-3 bg-gradient-to-r from-blue-50 to-indigo-50 px-4 py-3 rounded-lg border border-blue-200">
                                  <div className="bg-gradient-to-r from-blue-600 to-indigo-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md">
                                    {booking.user.firstName?.[0]}{booking.user.lastName?.[0]}
                                  </div>
                                  <div>
                                    <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">Booked by</div>
                                    <div className="font-bold text-sm text-gray-900">
                                      {booking.user.firstName} {booking.user.lastName}
                                    </div>
                                    <div className="text-xs text-gray-500">{booking.user.email}</div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                              <div className="flex items-center gap-3 mb-2">
                                <FaCalendarAlt className="text-blue-600 text-xl" />
                                <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide">Check-in</div>
                              </div>
                              <div className="font-bold text-lg text-gray-900">
                                {new Date(booking.checkInDate).toLocaleDateString('en-US', { 
                                  weekday: 'short', 
                                  year: 'numeric', 
                                  month: 'short', 
                                  day: 'numeric' 
                                })}
                              </div>
                            </div>

                            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-lg border border-indigo-200">
                              <div className="flex items-center gap-3 mb-2">
                                <FaCalendarAlt className="text-indigo-600 text-xl" />
                                <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide">Check-out</div>
                              </div>
                              <div className="font-bold text-lg text-gray-900">
                                {new Date(booking.checkOutDate).toLocaleDateString('en-US', { 
                                  weekday: 'short', 
                                  year: 'numeric', 
                                  month: 'short', 
                                  day: 'numeric' 
                                })}
                              </div>
                            </div>

                            <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-lg border border-amber-200">
                              <div className="flex items-center gap-3 mb-2">
                                <FaClock className="text-amber-600 text-xl" />
                                <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide">Duration</div>
                              </div>
                              <div className="font-bold text-lg text-gray-900">
                                {booking.numberOfNights} {booking.numberOfNights === 1 ? 'Night' : 'Nights'}
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
                            <FaUser className="text-blue-600 text-lg" />
                            <span className="text-gray-700 font-semibold">
                              {booking.guests?.adults} Adult{booking.guests?.adults > 1 ? 's' : ''}
                              {booking.guests?.children > 0 && `, ${booking.guests.children} Child${booking.guests.children > 1 ? 'ren' : ''}`}
                            </span>
                          </div>

                          <div className="border-t border-gray-200 pt-4 flex flex-col md:flex-row md:items-center md:justify-between gap-4 bg-gradient-to-r from-gray-50 to-blue-50 p-5 rounded-lg">
                            <div>
                              <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-1">Booking Reference</div>
                              <div className="font-bold text-lg text-blue-600 font-mono">
                                {booking.bookingReference}
                              </div>
                            </div>

                            <div className="text-left md:text-right">
                              <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide mb-1">Total Amount</div>
                              <div className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
                                ${booking.pricing?.totalAmount?.toFixed(2)}
                              </div>
                            </div>
                          </div>

                          <div className="mt-4 flex flex-wrap gap-3">
                            {(booking.status === 'confirmed' || booking.status === 'pending') && (
                              <button
                                onClick={() => handleCancelBooking(booking._id)}
                                className="flex items-center gap-2 bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg transform hover:scale-105"
                              >
                                <FaTimes />
                                <span>Cancel Booking</span>
                              </button>
                            )}
                            
                            {isAdmin && booking.status === 'cancelled' && (
                              <button
                                onClick={() => handleDeleteBooking(booking._id || booking.id)}
                                className="flex items-center gap-2 bg-gray-700 hover:bg-gray-800 text-white px-6 py-3 rounded-lg font-semibold transition-all duration-200 shadow-md hover:shadow-lg"
                              >
                                <FaTimes />
                                <span>Delete Booking</span>
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}

            {/* Meeting Room Bookings */}
            {filteredMeetingBookings.length > 0 && (
              <div>
                <div className="flex items-center gap-3 mb-6 pb-3 border-b-2 border-gray-200">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <FaBuilding className="text-2xl text-indigo-600" />
                  </div>
                  <h2 className="text-3xl font-bold text-gray-900">Meeting Room Bookings</h2>
                  <span className="ml-auto px-3 py-1 bg-indigo-100 text-indigo-800 rounded-full text-sm font-semibold">
                    {filteredMeetingBookings.length} {filteredMeetingBookings.length === 1 ? 'booking' : 'bookings'}
                  </span>
                </div>
                <div className="space-y-4">
                  {filteredMeetingBookings.map((b, index) => (
                    <motion.div
                      key={b._id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.3, delay: index * 0.05, ease: "easeOut" }}
                      className="bg-white rounded-xl shadow-lg overflow-hidden hover:shadow-xl transition-all duration-300 border border-gray-200 group"
                    >
                      <div className="flex flex-col lg:flex-row">
                        <div className="lg:w-64 h-48 lg:h-auto relative overflow-hidden">
                          <img
                            src={b.room?.imageUrl || PLACEHOLDERS.HOTEL()}
                            alt={b.room?.name}
                            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                          />
                          <div className="absolute top-4 right-4">
                            <span className={`px-3 py-1.5 rounded-full text-xs font-bold shadow-lg ${getStatusColor(b.status)}`}>
                              {String(b.status || '').replace('-', ' ').toUpperCase()}
                            </span>
                          </div>
                        </div>
                        <div className="flex-1 p-6">
                          <div className="flex flex-col md:flex-row md:items-start md:justify-between gap-4 mb-4">
                            <div className="flex-1">
                              <h3 className="text-2xl font-bold text-gray-900 mb-2">{b.room?.name}</h3>
                              <div className="mb-3">
                                <span className="text-sm text-gray-600 font-medium">Purpose: </span>
                                <span className="text-sm font-semibold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-lg">
                                  {b.purpose}
                                </span>
                              </div>
                              {isAdmin && b.user && (
                                <div className="mt-3 flex items-center gap-3 bg-gradient-to-r from-indigo-50 to-purple-50 px-4 py-3 rounded-lg border border-indigo-200">
                                  <div className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white w-10 h-10 rounded-full flex items-center justify-center font-bold text-sm shadow-md">
                                    {b.user.firstName?.[0]}{b.user.lastName?.[0]}
                                  </div>
                                  <div>
                                    <div className="text-xs text-gray-600 font-medium uppercase tracking-wide">Booked by</div>
                                    <div className="font-bold text-sm text-gray-900">
                                      {b.user.firstName} {b.user.lastName}
                                    </div>
                                    <div className="text-xs text-gray-500">{b.user.email}</div>
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
                            <div className="bg-gradient-to-br from-indigo-50 to-indigo-100 p-4 rounded-lg border border-indigo-200">
                              <div className="flex items-center gap-3 mb-2">
                                <FaCalendarAlt className="text-indigo-600 text-xl" />
                                <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide">Date</div>
                              </div>
                              <div className="font-bold text-lg text-gray-900">{b.date}</div>
                            </div>
                            <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-4 rounded-lg border border-blue-200">
                              <div className="flex items-center gap-3 mb-2">
                                <FaClock className="text-blue-600 text-xl" />
                                <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide">Start Time</div>
                              </div>
                              <div className="font-bold text-lg text-gray-900">{b.startTime}</div>
                            </div>
                            <div className="bg-gradient-to-br from-amber-50 to-amber-100 p-4 rounded-lg border border-amber-200">
                              <div className="flex items-center gap-3 mb-2">
                                <FaClock className="text-amber-600 text-xl" />
                                <div className="text-xs text-gray-600 font-semibold uppercase tracking-wide">End Time</div>
                              </div>
                              <div className="font-bold text-lg text-gray-900">{b.endTime}</div>
                            </div>
                          </div>
                          <div className="flex items-center gap-3 bg-gray-50 p-4 rounded-lg border border-gray-200">
                            <FaUser className="text-indigo-600 text-lg" />
                            <span className="text-gray-700 font-semibold">
                              Attendees: <span className="font-bold text-indigo-700 text-lg">{b.attendees}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default MyBookings;
