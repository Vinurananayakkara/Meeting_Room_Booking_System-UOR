import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { FaArrowLeft, FaEdit, FaUsers, FaChalkboard, FaVideo, FaSnowflake, FaCalendarPlus, FaDesktop, FaTimes } from 'react-icons/fa';
import { toast } from 'react-hot-toast';
import api from '../../utils/api';

const MeetingRoomDetails = ({ room: propRoom, onClose }) => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [room, setRoom] = useState(propRoom || null);
  const [loading, setLoading] = useState(!propRoom);
  const [error, setError] = useState('');
  const isModal = !!onClose;

  useEffect(() => {
    // If room is provided as prop (modal mode), don't fetch
    if (propRoom) {
      setRoom(propRoom);
      setLoading(false);
      return;
    }

    // Otherwise, fetch from API (route mode)
    if (id) {
      const fetchRoomDetails = async () => {
        try {
          const response = await api.get(`/meeting-rooms/${id}`);
          setRoom(response.data.data || response.data);
        } catch (error) {
          console.error('Error fetching room details:', error);
          setError('Failed to load room details');
          toast.error('Failed to load room details');
        } finally {
          setLoading(false);
        }
      };

      fetchRoomDetails();
    }
  }, [id, propRoom]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="bg-white rounded-lg shadow p-6 text-center">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Room not found</h2>
        <p className="text-gray-600 mb-4">The requested meeting room could not be found.</p>
        <Link 
          to="/admin/meeting-rooms" 
          className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
        >
          <FaArrowLeft className="mr-2" /> Back to Rooms
        </Link>
      </div>
    );
  }

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const content = (
    <div className="bg-white rounded-lg shadow overflow-hidden">
      <div className="relative h-64 bg-gray-200">
        {room.imageUrl ? (
          <img 
            src={room.imageUrl} 
            alt={room.name} 
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-100">
            <span className="text-gray-400">No image available</span>
          </div>
        )}
        {isModal && (
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/90 text-gray-800 rounded-full hover:bg-white transition-colors"
            title="Close"
          >
            <FaTimes className="w-5 h-5" />
          </button>
        )}
        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-6">
          <div className="flex justify-between items-end">
            <div>
              <h1 className="text-3xl font-bold text-white">{room.name}</h1>
              <div className="flex items-center mt-2">
                <span className="inline-block px-2 py-1 text-xs font-semibold rounded-full bg-blue-100 text-blue-800">
                  {room.status || 'Available'}
                </span>
              </div>
            </div>
            <div className="flex space-x-2">
              <Link
                to={`/admin/meeting-rooms/edit/${room._id}`}
                className="p-2 bg-white/90 text-gray-800 rounded-full hover:bg-white transition-colors"
                title="Edit Room"
              >
                <FaEdit className="w-5 h-5" />
              </Link>
              <Link
                to={`/book-meeting-room/${room._id}`}
                className="flex items-center px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors"
              >
                <FaCalendarPlus className="mr-2" /> Book Now
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2">
            <h2 className="text-xl font-semibold mb-4">Room Details</h2>
            <div className="prose max-w-none">
              {room.description ? (
                <p className="text-gray-700 mb-6">{room.description}</p>
              ) : (
                <p className="text-gray-500 italic mb-6">No description provided.</p>
              )}
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-medium mb-4">Facilities</h3>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                <div className="flex items-center">
                  <FaUsers className="text-blue-500 mr-2" />
                  <span>Capacity: {room.capacity} people</span>
                </div>
                {room.hasProjector === 'true' && (
                  <div className="flex items-center">
                    <FaProjector className="text-blue-500 mr-2" />
                    <span>Projector</span>
                  </div>
                )}
                {room.hasWhiteboard === 'true' && (
                  <div className="flex items-center">
                    <FaChalkboard className="text-blue-500 mr-2" />
                    <span>Whiteboard</span>
                  </div>
                )}
                {room.hasVideoConference === 'true' && (
                  <div className="flex items-center">
                    <FaVideo className="text-blue-500 mr-2" />
                    <span>Video Conference</span>
                  </div>
                )}
                {room.hasAirConditioning === 'true' && (
                  <div className="flex items-center">
                    <FaSnowflake className="text-blue-500 mr-2" />
                    <span>Air Conditioning</span>
                  </div>
                )}
                {Array.isArray(room.facilities) && room.facilities.map((facility, index) => (
                  <div key={index} className="flex items-center">
                    <span className="w-2 h-2 rounded-full bg-blue-500 mr-2"></span>
                    <span>{facility}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          <div className="md:border-l md:pl-6">
            <h3 className="text-lg font-medium mb-4">Room Information</h3>
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-medium text-gray-500">Status</h4>
                <p className="mt-1">
                  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                    room.status === 'available' 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-yellow-100 text-yellow-800'
                  }`}>
                    {room.status || 'Available'}
                  </span>
                </p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500">Created</h4>
                <p className="mt-1">{formatDate(room.createdAt)}</p>
              </div>
              
              <div>
                <h4 className="text-sm font-medium text-gray-500">Last Updated</h4>
                <p className="mt-1">{formatDate(room.updatedAt)}</p>
              </div>
            </div>

            <div className="mt-8">
              <h3 className="text-lg font-medium mb-4">Quick Actions</h3>
              <div className="space-y-2">
                <Link
                  to={`/admin/meeting-rooms/edit/${room._id}`}
                  className="flex items-center justify-center w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
                >
                  <FaEdit className="mr-2" /> Edit Room Details
                </Link>
                <Link
                  to={`/book-meeting-room/${room._id}`}
                  className="flex items-center justify-center w-full px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-green-600 hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
                >
                  <FaCalendarPlus className="mr-2" /> Book This Room
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  // If used as modal, wrap with overlay
  if (isModal) {
    return (
      <div className="fixed inset-0 z-50 overflow-y-auto" onClick={onClose}>
        <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
          <div className="fixed inset-0 transition-opacity bg-gray-500 bg-opacity-75" aria-hidden="true"></div>
          <span className="hidden sm:inline-block sm:align-middle sm:h-screen" aria-hidden="true">&#8203;</span>
          <div 
            className="inline-block w-full max-w-4xl overflow-hidden text-left align-middle transition-all transform bg-white rounded-lg shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            {content}
          </div>
        </div>
      </div>
    );
  }

  // Otherwise, return content directly (route mode)
  return content;
};

export default MeetingRoomDetails;
