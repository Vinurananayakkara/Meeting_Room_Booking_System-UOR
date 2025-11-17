import React, { useState, useEffect } from 'react';
import { FaCalendarAlt, FaClock, FaUser, FaBuilding } from 'react-icons/fa';
import api from '../../utils/api';
import toast from 'react-hot-toast';

const Calendar = () => {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [meetingBookings, setMeetingBookings] = useState([]);
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState(null);

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const [meetingRes, reservationRes] = await Promise.all([
        api.get('/meeting-rooms/bookings').catch(() => ({ data: { data: [] } })),
        api.get('/reservations').catch(() => ({ data: { data: [] } }))
      ]);

      setMeetingBookings(meetingRes.data?.data || []);
      setReservations(reservationRes.data?.data || []);
    } catch (error) {
      console.error('Error fetching bookings:', error);
      toast.error('Failed to load calendar data');
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date) => {
    const year = date.getFullYear();
    const month = date.getMonth();
    const firstDay = new Date(year, month, 1);
    const lastDay = new Date(year, month + 1, 0);
    const daysInMonth = lastDay.getDate();
    const startingDayOfWeek = firstDay.getDay();

    const days = [];
    
    // Add empty cells for days before the first day of the month
    for (let i = 0; i < startingDayOfWeek; i++) {
      days.push(null);
    }

    // Add all days of the month
    for (let day = 1; day <= daysInMonth; day++) {
      days.push(new Date(year, month, day));
    }

    return days;
  };

  const getBookingsForDate = (date) => {
    if (!date) return { meetings: [], reservations: [] };
    
    const dateStr = date.toISOString().split('T')[0];
    
    const meetings = meetingBookings.filter(booking => booking.date === dateStr);
    const hotelReservations = reservations.filter(reservation => {
      const checkIn = new Date(reservation.checkInDate).toISOString().split('T')[0];
      const checkOut = new Date(reservation.checkOutDate).toISOString().split('T')[0];
      return dateStr >= checkIn && dateStr <= checkOut;
    });

    return { meetings, reservations: hotelReservations };
  };

  const navigateMonth = (direction) => {
    setCurrentDate(prev => {
      const newDate = new Date(prev);
      newDate.setMonth(prev.getMonth() + direction);
      return newDate;
    });
  };

  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const dayNames = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const days = getDaysInMonth(currentDate);
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const selectedBookings = selectedDate ? getBookingsForDate(selectedDate) : { meetings: [], reservations: [] };

  return (
    <div className="p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Calendar View</h1>
        <p className="text-gray-600">View all bookings and reservations in calendar format</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Calendar */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow-md p-6">
          <div className="flex items-center justify-between mb-6">
            <button
              onClick={() => navigateMonth(-1)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              ← Previous
            </button>
            <h2 className="text-2xl font-semibold text-gray-900">
              {monthNames[currentDate.getMonth()]} {currentDate.getFullYear()}
            </h2>
            <button
              onClick={() => navigateMonth(1)}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
            >
              Next →
            </button>
          </div>

          <div className="grid grid-cols-7 gap-2">
            {/* Day headers */}
            {dayNames.map(day => (
              <div key={day} className="text-center font-semibold text-gray-700 py-2">
                {day}
              </div>
            ))}

            {/* Calendar days */}
            {days.map((day, index) => {
              if (!day) {
                return <div key={`empty-${index}`} className="h-24"></div>;
              }

              const dayBookings = getBookingsForDate(day);
              const isToday = day.getTime() === today.getTime();
              const isSelected = selectedDate && day.getTime() === selectedDate.getTime();
              const isPast = day < today;

              return (
                <div
                  key={day.getTime()}
                  onClick={() => setSelectedDate(day)}
                  className={`
                    h-24 border-2 rounded-lg p-2 cursor-pointer transition-all
                    ${isToday ? 'border-blue-500 bg-blue-50' : ''}
                    ${isSelected ? 'border-green-500 bg-green-50' : 'border-gray-200'}
                    ${isPast ? 'opacity-60' : ''}
                    hover:border-blue-300 hover:bg-blue-50
                  `}
                >
                  <div className={`text-sm font-semibold mb-1 ${isToday ? 'text-blue-600' : 'text-gray-700'}`}>
                    {day.getDate()}
                  </div>
                  <div className="space-y-1">
                    {dayBookings.meetings.length > 0 && (
                      <div className="text-xs bg-purple-100 text-purple-800 px-1 py-0.5 rounded truncate">
                        {dayBookings.meetings.length} Meeting{dayBookings.meetings.length > 1 ? 's' : ''}
                      </div>
                    )}
                    {dayBookings.reservations.length > 0 && (
                      <div className="text-xs bg-blue-100 text-blue-800 px-1 py-0.5 rounded truncate">
                        {dayBookings.reservations.length} Reservation{dayBookings.reservations.length > 1 ? 's' : ''}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Sidebar - Selected Date Bookings */}
        <div className="bg-white rounded-lg shadow-md p-6">
          <h3 className="text-xl font-semibold mb-4">
            {selectedDate 
              ? `${selectedDate.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}`
              : 'Select a date to view bookings'
            }
          </h3>

          {selectedDate && (
            <div className="space-y-4">
              {/* Meeting Room Bookings */}
              {selectedBookings.meetings.length > 0 && (
                <div>
                  <h4 className="font-semibold text-purple-700 mb-2 flex items-center gap-2">
                    <FaBuilding className="text-sm" />
                    Meeting Room Bookings ({selectedBookings.meetings.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedBookings.meetings.map(booking => (
                      <div key={booking._id} className="bg-purple-50 border border-purple-200 rounded-lg p-3">
                        <div className="font-medium text-sm text-gray-900">
                          {booking.room?.name || 'Unknown Room'}
                        </div>
                        <div className="text-xs text-gray-600 mt-1 flex items-center gap-2">
                          <FaClock className="text-xs" />
                          {booking.startTime} - {booking.endTime}
                        </div>
                        <div className="text-xs text-gray-600 mt-1 flex items-center gap-2">
                          <FaUser className="text-xs" />
                          {booking.user ? `${booking.user.firstName} ${booking.user.lastName}` : 'Unknown User'}
                        </div>
                        <div className="mt-2">
                          <span className={`text-xs px-2 py-1 rounded ${
                            booking.status === 'confirmed' 
                              ? 'bg-green-100 text-green-800'
                              : booking.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                          }`}>
                            {booking.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Hotel Reservations */}
              {selectedBookings.reservations.length > 0 && (
                <div>
                  <h4 className="font-semibold text-blue-700 mb-2 flex items-center gap-2">
                    <FaBuilding className="text-sm" />
                    Hotel Reservations ({selectedBookings.reservations.length})
                  </h4>
                  <div className="space-y-2">
                    {selectedBookings.reservations.map(reservation => (
                      <div key={reservation._id} className="bg-blue-50 border border-blue-200 rounded-lg p-3">
                        <div className="font-medium text-sm text-gray-900">
                          {reservation.hotel?.name || 'Unknown Hotel'}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          Room: {reservation.room?.roomType || reservation.room?.roomNumber || 'N/A'}
                        </div>
                        <div className="text-xs text-gray-600 mt-1 flex items-center gap-2">
                          <FaUser className="text-xs" />
                          {reservation.user ? `${reservation.user.firstName} ${reservation.user.lastName}` : 'Unknown User'}
                        </div>
                        <div className="text-xs text-gray-600 mt-1">
                          Check-in: {new Date(reservation.checkInDate).toLocaleDateString()}
                        </div>
                        <div className="mt-2">
                          <span className={`text-xs px-2 py-1 rounded ${
                            reservation.status === 'confirmed' || reservation.status === 'checked-in'
                              ? 'bg-green-100 text-green-800'
                              : reservation.status === 'pending'
                                ? 'bg-yellow-100 text-yellow-800'
                                : 'bg-red-100 text-red-800'
                          }`}>
                            {reservation.status}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedBookings.meetings.length === 0 && selectedBookings.reservations.length === 0 && (
                <div className="text-center py-8 text-gray-500">
                  <FaCalendarAlt className="text-4xl mx-auto mb-2 text-gray-300" />
                  <p>No bookings for this date</p>
                </div>
              )}
            </div>
          )}

          {!selectedDate && (
            <div className="text-center py-8 text-gray-500">
              <FaCalendarAlt className="text-4xl mx-auto mb-2 text-gray-300" />
              <p>Click on a date to view bookings</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Calendar;

