import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEdit, FaUsers, FaDollarSign, FaBuilding, FaCheckCircle, FaTimesCircle, FaWrench } from 'react-icons/fa';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { PLACEHOLDERS } from '../utils/placeholders';

const MyMeetingRooms = () => {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchMyRooms = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const response = await api.get('/meeting-rooms/my-rooms');
      const roomsData = response.data?.data || [];
      
      setRooms(Array.isArray(roomsData) ? roomsData : []);
    } catch (err) {
      console.error('Error fetching assigned meeting rooms:', err);
      const errorMessage = err.response?.data?.message || err.message || 'Failed to load your meeting rooms';
      setError(errorMessage);
      if (err.response?.status !== 401) {
        toast.error(errorMessage);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMyRooms();
  }, []);

  const getStatusBadge = (status) => {
    const badges = {
      available: 'bg-green-100 text-green-800 border-green-300',
      booked: 'bg-yellow-100 text-yellow-800 border-yellow-300',
      maintenance: 'bg-red-100 text-red-800 border-red-300'
    };
    return badges[status] || 'bg-gray-100 text-gray-800 border-gray-300';
  };

  const getImageUrl = (imageUrl) => {
    if (!imageUrl) return PLACEHOLDERS.HOTEL();
    if (imageUrl.startsWith('http')) return imageUrl;
    const baseUrl = import.meta.env.VITE_API_URL || '';
    return imageUrl.startsWith('/') ? `${baseUrl}${imageUrl}` : `${baseUrl}/${imageUrl}`;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        </div>
      </div>
    );
  }

  if (error && error.includes('Unauthorized')) {
    return (
      <div className="min-h-screen bg-gray-50 py-12">
        <div className="container mx-auto px-4">
          <div className="bg-white rounded-xl shadow-md p-12 text-center">
            <FaTimesCircle className="text-red-500 text-6xl mx-auto mb-4" />
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Access Denied</h2>
            <p className="text-gray-600 mb-6">Please log in to view your assigned meeting rooms.</p>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
            >
              Go to Login
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="container mx-auto px-4">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-4xl font-bold text-gray-900 mb-2">My Assigned Meeting Rooms</h1>
              <p className="text-gray-600">Manage and edit the meeting rooms assigned to you</p>
            </div>
          </div>
        </motion.div>

        {/* Error State */}
        {error && !error.includes('Unauthorized') && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <p className="text-red-800">{error}</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && rooms.length === 0 && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white rounded-xl shadow-md p-12 text-center border border-gray-200"
          >
            <div className="max-w-md mx-auto">
              <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 rounded-full flex items-center justify-center">
                <FaBuilding className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-2">No Assigned Meeting Rooms</h3>
              <p className="text-gray-600 mb-6">
                You don't have any meeting rooms assigned to you yet. Contact an administrator to get assigned to a meeting room.
              </p>
              <Link
                to="/hotels"
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-6 rounded-lg transition-colors"
              >
                Browse Meeting Rooms
              </Link>
            </div>
          </motion.div>
        )}

        {/* Rooms Grid */}
        {rooms.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {rooms.map((room, index) => (
              <motion.div
                key={room._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.3, delay: index * 0.05 }}
                className="bg-white rounded-xl shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden border border-gray-200 group"
              >
                {/* Image */}
                <div className="relative h-48 bg-gradient-to-br from-blue-400 to-indigo-600 overflow-hidden">
                  <img
                    src={getImageUrl(room.imageUrl)}
                    alt={room.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                    onError={(e) => {
                      e.target.src = PLACEHOLDERS.HOTEL();
                    }}
                  />
                  {/* Status Badge */}
                  <div className="absolute top-4 right-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${getStatusBadge(room.status)}`}>
                      {room.status ? room.status.charAt(0).toUpperCase() + room.status.slice(1) : 'N/A'}
                    </span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-1">{room.name}</h3>
                  <p className="text-gray-600 text-sm mb-4 line-clamp-2 min-h-[2.5rem]">
                    {room.description || 'No description available'}
                  </p>

                  {/* Details Grid */}
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div className="flex items-center gap-2 text-gray-700">
                      <FaUsers className="text-blue-600" />
                      <span className="text-sm font-medium">{room.capacity} {room.capacity === 1 ? 'Person' : 'People'}</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-700">
                      <FaDollarSign className="text-emerald-600" />
                      <span className="text-sm font-medium">
                        {room.pricePerHour ? `LKR ${parseFloat(room.pricePerHour).toFixed(0)}/hr` : 'Free'}
                      </span>
                    </div>
                  </div>

                  {/* Amenities */}
                  <div className="flex flex-wrap gap-2 mb-4">
                    {room.hasProjector && (
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">Projector</span>
                    )}
                    {room.hasWhiteboard && (
                      <span className="px-2 py-1 bg-green-100 text-green-800 text-xs rounded-full">Whiteboard</span>
                    )}
                    {room.hasVideoConference && (
                      <span className="px-2 py-1 bg-purple-100 text-purple-800 text-xs rounded-full">Video Conf</span>
                    )}
                    {room.hasAirConditioning && (
                      <span className="px-2 py-1 bg-orange-100 text-orange-800 text-xs rounded-full">AC</span>
                    )}
                  </div>

                  {/* Edit Button */}
                  <Link
                    to={`/my-meeting-rooms/edit/${room._id}`}
                    className="w-full inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold py-3 px-4 rounded-lg transition-colors"
                  >
                    <FaEdit />
                    <span>Edit Room</span>
                  </Link>
                </div>
              </motion.div>
            ))}
          </div>
        )}

        {/* Info Box */}
        {rooms.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6"
          >
            <div className="flex items-start gap-4">
              <FaCheckCircle className="text-blue-600 text-2xl mt-1" />
              <div>
                <h3 className="text-lg font-semibold text-blue-900 mb-2">You can edit these rooms</h3>
                <p className="text-blue-800 text-sm">
                  As the assigned editor for these meeting rooms, you can update their details, status, amenities, and other information. 
                  Only you and administrators can edit these rooms.
                </p>
              </div>
            </div>
          </motion.div>
        )}
      </div>
    </div>
  );
};

export default MyMeetingRooms;

