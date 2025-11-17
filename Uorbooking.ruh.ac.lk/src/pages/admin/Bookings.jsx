import React, { useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { FaTimes, FaUser, FaCalendar, FaClock, FaDollarSign, FaPhone, FaEnvelope, FaInfoCircle } from 'react-icons/fa';
import api from '../../utils/api';

const Bookings = () => {
  const [loading, setLoading] = useState(true);
  // Removed hotel reservations from admin panel
  // const [hotelBookings, setHotelBookings] = useState([]);
  const [meetingBookings, setMeetingBookings] = useState([]);
  // const [selectedHotelBooking, setSelectedHotelBooking] = useState(null);
  const [selectedMeetingBooking, setSelectedMeetingBooking] = useState(null);

  useEffect(() => {
    const fetchAll = async () => {
      try {
        setLoading(true);
        const meetingRes = await api.get('/meeting-rooms/bookings');
        setMeetingBookings(meetingRes.data?.data || []);
      } catch (err) {
        console.error('Admin fetch bookings failed', err);
        toast.error('Failed to load bookings');
      } finally {
        setLoading(false);
      }
    };
    fetchAll();
  }, []);

  // Removed hotel reservation actions

  const confirmMeetingBooking = async (id) => {
    if (!id) return;
    try {
      await api.put(`/meeting-rooms/bookings/${id}/confirm`, {});
      toast.success('Booking confirmed and email sent to user');
      // Refresh bookings
      const res = await api.get('/meeting-rooms/bookings');
      setMeetingBookings(res.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Confirmation failed');
    }
  };

  // Removed hotel reservation actions

  const cancelMeetingBooking = async (id) => {
    if (!id) return;
    if (!window.confirm('Cancel this meeting room booking?')) return;
    try {
      await api.put(`/meeting-rooms/bookings/${id}/cancel`, {});
      toast.success('Meeting booking cancelled');
      const res = await api.get('/meeting-rooms/bookings');
      setMeetingBookings(res.data?.data || []);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Cancel failed');
    }
  };

  // Note: Deleting a meeting booking should behave like cancellation (soft delete)
  const deleteMeetingBooking = async (id) => {
    if (!id) return;
    if (!window.confirm('Cancel this meeting room booking?')) return;
    try {
      await cancelMeetingBooking(id);
    } catch (err) {
      // cancelMeetingBooking already toasts errors
    }
  };

  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Bookings</h1>
      </div>

      {loading ? (
        <div className="p-4 text-center text-gray-500">Loading...</div>
      ) : (
        <div className="space-y-10">
          {/* Hotel reservations removed */}

          <div className="bg-white rounded-lg shadow overflow-hidden">
            <div className="p-4 border-b">
              <p className="text-gray-800 font-semibold">Meeting Room Bookings</p>
            </div>
            <div className="p-4 overflow-x-auto">
              <table className="min-w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-600">
                    <th className="py-2 pr-6">Room</th>
                    <th className="py-2 pr-6">Date</th>
                    <th className="py-2 pr-6">Start</th>
                    <th className="py-2 pr-6">End</th>
                    <th className="py-2 pr-6">User</th>
                    <th className="py-2 pr-6">Status</th>
                    <th className="py-2 pr-6">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {meetingBookings.length === 0 ? (
                    <tr><td className="py-4 text-gray-500" colSpan="7">No meeting room bookings</td></tr>
                  ) : meetingBookings.map(b => (
                    <tr key={b._id || b.id} className="border-t">
                      <td className="py-2 pr-6">{b.room?.name || '-'}</td>
                      <td className="py-2 pr-6">{b.date}</td>
                      <td className="py-2 pr-6">{b.startTime}</td>
                      <td className="py-2 pr-6">{b.endTime}</td>
                      <td className="py-2 pr-6">{b.user ? `${b.user.firstName} ${b.user.lastName}` : '-'}</td>
                      <td className="py-2 pr-6">
                        <span className={`px-2 py-1 rounded text-xs font-semibold ${
                          b.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                          b.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                          b.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                          'bg-gray-100 text-gray-800'
                        }`}>
                          {b.status}
                        </span>
                      </td>
                      <td className="py-2 pr-6">
                        <div className="flex gap-2">
                          <button 
                            onClick={() => setSelectedMeetingBooking(b)} 
                            className="px-3 py-1 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                          >
                            Details
                          </button>
                          {b.status === 'pending' && (
                            <button 
                              onClick={() => confirmMeetingBooking(b._id || b.id)} 
                              className="px-3 py-1 bg-green-600 text-white rounded hover:bg-green-700 text-sm"
                            >
                              Confirm
                            </button>
                          )}
                          {(b.status === 'pending' || b.status === 'confirmed') && (
                            <button 
                              onClick={() => deleteMeetingBooking(b._id || b.id)} 
                              className="px-3 py-1 bg-red-600 text-white rounded hover:bg-red-700 text-sm"
                            >
                              Cancel
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Meeting Room Booking Details Modal */}
      {selectedMeetingBooking && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto">
            <div className="sticky top-0 bg-white border-b p-4 flex justify-between items-center">
              <h2 className="text-xl font-bold">Meeting Room Booking Details</h2>
              <button 
                onClick={() => setSelectedMeetingBooking(null)}
                className="text-gray-500 hover:text-gray-700"
              >
                <FaTimes className="text-xl" />
              </button>
            </div>
            <div className="p-6 space-y-6">
              {/* Room Info */}
              <div>
                <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <FaInfoCircle /> Room Information
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-lg font-medium">{selectedMeetingBooking.room?.name || '-'}</p>
                  {selectedMeetingBooking.room?.description && (
                    <p className="text-gray-600 mt-1">{selectedMeetingBooking.room.description}</p>
                  )}
                  {selectedMeetingBooking.room?.capacity && (
                    <p className="text-gray-600 mt-1">Capacity: {selectedMeetingBooking.room.capacity} people</p>
                  )}
                </div>
              </div>

              {/* Date & Time */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <FaCalendar /> Date
                  </h3>
                  <p className="text-gray-900">
                    {selectedMeetingBooking.date 
                      ? new Date(selectedMeetingBooking.date).toLocaleDateString('en-US', { 
                          weekday: 'long', 
                          year: 'numeric', 
                          month: 'long', 
                          day: 'numeric' 
                        })
                      : selectedMeetingBooking.date || '-'}
                  </p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <FaClock /> Start Time
                  </h3>
                  <p className="text-gray-900">{selectedMeetingBooking.startTime || '-'}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                    <FaClock /> End Time
                  </h3>
                  <p className="text-gray-900">{selectedMeetingBooking.endTime || '-'}</p>
                </div>
              </div>

              {/* Purpose */}
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Purpose</h3>
                <div className="bg-blue-50 p-4 rounded-lg">
                  <p className="text-gray-900 font-medium">{selectedMeetingBooking.purpose || 'Not specified'}</p>
                </div>
              </div>

              {/* Attendees */}
              <div>
                <h3 className="font-semibold text-gray-700 mb-2 flex items-center gap-2">
                  <FaUser /> Number of Attendees
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg">
                  <p className="text-gray-900 text-lg font-medium">{selectedMeetingBooking.attendees || 0} {selectedMeetingBooking.attendees === 1 ? 'person' : 'people'}</p>
                  {selectedMeetingBooking.room?.capacity && (
                    <p className="text-gray-600 text-sm mt-1">Room capacity: {selectedMeetingBooking.room.capacity} people</p>
                  )}
                </div>
              </div>

              {/* Special Requests */}
              {selectedMeetingBooking.specialRequests && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Special Requests</h3>
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <p className="text-gray-700 whitespace-pre-wrap">{selectedMeetingBooking.specialRequests}</p>
                  </div>
                </div>
              )}

              {/* User Info */}
              <div>
                <h3 className="font-semibold text-gray-700 mb-3 flex items-center gap-2">
                  <FaUser /> User Information
                </h3>
                <div className="bg-gray-50 p-4 rounded-lg space-y-2">
                  <p><span className="font-medium">Name:</span> {selectedMeetingBooking.user ? `${selectedMeetingBooking.user.firstName} ${selectedMeetingBooking.user.lastName}` : '-'}</p>
                  {selectedMeetingBooking.user?.email && (
                    <p className="flex items-center gap-2">
                      <FaEnvelope className="text-gray-500" />
                      <span className="font-medium">Email:</span> {selectedMeetingBooking.user.email}
                    </p>
                  )}
                </div>
              </div>

              {/* Status */}
              <div>
                <h3 className="font-semibold text-gray-700 mb-2">Status</h3>
                <span className={`px-3 py-1 rounded text-sm font-semibold ${
                  selectedMeetingBooking.status === 'confirmed' ? 'bg-green-100 text-green-800' :
                  selectedMeetingBooking.status === 'pending' ? 'bg-yellow-100 text-yellow-800' :
                  selectedMeetingBooking.status === 'cancelled' ? 'bg-red-100 text-red-800' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {selectedMeetingBooking.status}
                </span>
              </div>

              {/* Booking Created Date */}
              {selectedMeetingBooking.createdAt && (
                <div>
                  <h3 className="font-semibold text-gray-700 mb-2">Booking Created</h3>
                  <p className="text-gray-600">
                    {new Date(selectedMeetingBooking.createdAt).toLocaleString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit'
                    })}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Bookings;
