import React, { useState, useEffect } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaCalendarAlt, FaUser, FaCheckCircle, FaArrowLeft } from 'react-icons/fa';
import api from '../utils/api';
import { toast } from 'react-hot-toast';
import { PLACEHOLDERS } from '../utils/placeholders';

const BookMeetingRoom = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { id: routeRoomId } = useParams();
  const [room, setRoom] = useState((location.state || {}).room || null);
  
  const [formData, setFormData] = useState({
    date: '',
    startTime: '09:00',
    endTime: '10:00',
    purpose: '',
    attendees: 1,
    specialRequests: ''
  });
  const [loading, setLoading] = useState(false);
  const [availableSlots, setAvailableSlots] = useState([]);

  useEffect(() => {
    const fetchRoomIfNeeded = async () => {
      if (room) return;
      const id = routeRoomId;
      if (!id) {
        toast.error('No room selected');
        navigate('/');
        return;
      }
      try {
        const res = await api.get(`/meeting-rooms/${id}`);
        const data = res.data?.data || res.data; // support either {data} or plain
        setRoom(data);
      } catch (err) {
        console.error('Failed to load meeting room:', err);
        toast.error('Failed to load meeting room');
        navigate('/');
      }
    };
    fetchRoomIfNeeded();
  }, [room, routeRoomId, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    
    try {
      const token = localStorage.getItem('token') || localStorage.getItem('access_token');
      if (!token) {
        toast.error('Please log in to book a room');
        navigate('/login');
        return;
      }

      const bookingData = {
        roomId: room._id,
        date: formData.date,
        startTime: formData.startTime,
        endTime: formData.endTime,
        purpose: formData.purpose,
        attendees: parseInt(formData.attendees, 10),
        specialRequests: formData.specialRequests
      };

      const response = await api.post(
        '/meeting-rooms/book',
        bookingData
      );

      toast.success('Meeting room booked successfully!');
      navigate('/my-bookings');
    } catch (error) {
      console.error('Booking error:', error);
      toast.error(error.response?.data?.message || 'Failed to book meeting room');
    } finally {
      setLoading(false);
    }
  };

  const checkAvailability = async () => {
    if (!formData.date) {
      toast.error('Please select a date');
      return;
    }

    try {
      const response = await api.get(
        `/meeting-rooms/${room._id}/availability?date=${formData.date}`
      );
      if (response.data.maintenance) {
        setAvailableSlots([]);
        return toast.error('Room is under maintenance on the selected date');
      }
      setAvailableSlots(response.data.availableSlots || []);
    } catch (error) {
      console.error('Availability check error:', error);
      toast.error('Failed to check availability');
    }
  };

  if (!room) return null;

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center text-blue-600 hover:text-blue-800 mb-6"
        >
          <FaArrowLeft className="mr-2" /> Back to Rooms
        </button>

        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="md:flex">
            <div className="md:w-1/3 bg-gray-100 p-6">
              <div className="h-48 bg-gray-200 rounded-lg overflow-hidden mb-4">
                <img
                  src={room.imageUrl || PLACEHOLDERS.HOTEL()}
                  alt={room.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <h2 className="text-2xl font-bold text-gray-800 mb-2">{room.name}</h2>
              <p className="text-gray-600 mb-4">{room.description}</p>
              
              <div className="space-y-3">
                <div className="flex items-center">
                  <FaUser className="text-gray-500 mr-2" />
                  <span>Capacity: {room.capacity} people</span>
                </div>
                {room.hasProjector && (
                  <div className="flex items-center">
                    <FaCheckCircle className="text-green-500 mr-2" />
                    <span>Projector available</span>
                  </div>
                )}
                {room.hasWhiteboard && (
                  <div className="flex items-center">
                    <FaCheckCircle className="text-green-500 mr-2" />
                    <span>Whiteboard available</span>
                  </div>
                )}
                {room.hasVideoConference && (
                  <div className="flex items-center">
                    <FaCheckCircle className="text-green-500 mr-2" />
                    <span>Video Conference available</span>
                  </div>
                )}
                {room.hasAirConditioning && (
                  <div className="flex items-center">
                    <FaCheckCircle className="text-green-500 mr-2" />
                    <span>Air Conditioning</span>
                  </div>
                )}
              </div>
            </div>

            <div className="md:w-2/3 p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6">Book This Room</h2>
              
              <form onSubmit={handleSubmit}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Date <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleChange}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Start Time <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      {Array.from({ length: 12 }, (_, i) => {
                        const hour = i + 8; // From 8 AM to 8 PM
                        return (
                          <option key={`start-${hour}`} value={`${hour.toString().padStart(2, '0')}:00`}>
                            {hour % 12 || 12}:00 {hour < 12 ? 'AM' : 'PM'}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      End Time <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="endTime"
                      value={formData.endTime}
                      onChange={handleChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      required
                    >
                      {Array.from({ length: 12 }, (_, i) => {
                        const hour = i + 9; // From 9 AM to 9 PM
                        return (
                          <option key={`end-${hour}`} value={`${hour.toString().padStart(2, '0')}:00`}>
                            {hour % 12 || 12}:00 {hour < 12 ? 'AM' : 'PM'}
                          </option>
                        );
                      })}
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Number of Attendees <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      name="attendees"
                      min="1"
                      max={room.capacity}
                      value={formData.attendees}
                      onChange={handleChange}
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                    <p className="text-xs text-gray-500 mt-1">Max: {room.capacity} people</p>
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Purpose <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="purpose"
                      value={formData.purpose}
                      onChange={handleChange}
                      placeholder="E.g., Team Meeting, Workshop, Interview"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                      required
                    />
                  </div>

                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Special Requests (Optional)
                    </label>
                    <textarea
                      name="specialRequests"
                      rows="3"
                      value={formData.specialRequests}
                      onChange={handleChange}
                      placeholder="Any special requirements?"
                      className="w-full p-2 border border-gray-300 rounded-md focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>

                <div className="mt-8 flex justify-end space-x-4">
                  <button
                    type="button"
                    onClick={checkAvailability}
                    className="px-4 py-2 border border-gray-300 rounded-md text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                  >
                    Check Availability
                  </button>
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 border border-transparent rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50"
                  >
                    {loading ? 'Booking...' : 'Book Now'}
                  </button>
                </div>
              </form>

              {availableSlots.length > 0 && (
                <div className="mt-8">
                  <h3 className="text-lg font-medium text-gray-900 mb-3">Available Time Slots</h3>
                  <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
                    {availableSlots.map((slot, index) => (
                      <div
                        key={index}
                        className="bg-green-100 text-green-800 text-center py-2 px-3 rounded-md text-sm font-medium"
                      >
                        {slot}
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BookMeetingRoom;
