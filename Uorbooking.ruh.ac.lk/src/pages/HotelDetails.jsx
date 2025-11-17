import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { FaStar, FaMapMarkerAlt, FaWifi, FaParking, FaSwimmingPool, FaDumbbell, FaUtensils, FaCheck } from 'react-icons/fa';
import axios from 'axios';
import toast from 'react-hot-toast';
import { PLACEHOLDERS } from '../utils/placeholders';

const HotelDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [hotel, setHotel] = useState(null);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState(0);
  const [bookingData, setBookingData] = useState({
    checkIn: '',
    checkOut: '',
    guests: 1
  });

  useEffect(() => {
    fetchHotelDetails();
  }, [id]);

  const fetchHotelDetails = async () => {
    try {
      setLoading(true);
      const response = await axios.get(`${import.meta.env.VITE_API_URL || 'http://localhost:3000/api'}/hotels/${id}`);
      setHotel(response.data.data.hotel);
      setRooms(response.data.data.rooms);
      if (response.data.data.hotel.images?.length > 0) {
        setSelectedImage(0);
      }
    } catch (error) {
      toast.error('Failed to fetch hotel details');
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const facilityIcons = {
    wifi: <FaWifi />,
    parking: <FaParking />,
    pool: <FaSwimmingPool />,
    gym: <FaDumbbell />,
    restaurant: <FaUtensils />
  };

  const handleBookRoom = (room) => {
    if (!bookingData.checkIn || !bookingData.checkOut) {
      toast.error('Please select check-in and check-out dates');
      return;
    }
    navigate(`/booking/${room._id}`, {
      state: {
        room,
        hotel,
        checkIn: bookingData.checkIn,
        checkOut: bookingData.checkOut,
        guests: bookingData.guests
      }
    });
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-32 w-32 border-t-2 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!hotel) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Meeting room not found</h2>
          <button
            onClick={() => navigate('/hotels')}
            className="bg-blue-600 text-white px-6 py-3 rounded-lg"
          >
            Back to Meeting Rooms
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pt-20">
      {/* Image Gallery */}
      <div className="bg-white">
        <div className="max-w-7xl mx-auto px-4 py-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-4"
          >
            <div className="h-96 rounded-xl overflow-hidden">
              <img
                src={hotel.images?.[selectedImage]?.url || PLACEHOLDERS.HOTEL_LARGE()}
                alt={hotel.name}
                className="w-full h-full object-cover"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              {hotel.images?.slice(0, 4).map((image, index) => (
                <div
                  key={index}
                  onClick={() => setSelectedImage(index)}
                  className={`h-44 rounded-xl overflow-hidden cursor-pointer ${
                    selectedImage === index ? 'ring-4 ring-blue-600' : ''
                  }`}
                >
                  <img
                    src={image.url}
                    alt={image.caption}
                    className="w-full h-full object-cover hover:scale-110 transition-transform duration-300"
                  />
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Hotel Info */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="bg-white rounded-xl shadow-lg p-8 mb-6"
            >
              <div className="flex items-start justify-between mb-4">
                <div>
                  <h1 className="text-4xl font-bold text-gray-800 mb-2">{hotel.name}</h1>
                  <p className="text-gray-600 flex items-center gap-2">
                    <FaMapMarkerAlt className="text-blue-600" />
                    {hotel.address?.street}, {hotel.address?.city}, {hotel.address?.state}, {hotel.address?.country}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-yellow-500">
                  {[...Array(hotel.starRating)].map((_, i) => (
                    <FaStar key={i} className="text-2xl" />
                  ))}
                </div>
              </div>

              <div className="flex items-center gap-4 mb-6">
                <div className="bg-blue-600 text-white px-4 py-2 rounded-lg font-bold text-xl">
                  {hotel.rating?.average || 'New'}
                </div>
                <div>
                  <div className="font-semibold text-gray-800">Excellent</div>
                  <div className="text-sm text-gray-600">{hotel.rating?.totalReviews || 0} reviews</div>
                </div>
              </div>

              <p className="text-gray-700 leading-relaxed mb-6">{hotel.description}</p>

              {/* Facilities */}
              <div className="border-t pt-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Facilities</h3>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {hotel.facilities?.map((facility, index) => (
                    <div key={index} className="flex items-center gap-3 text-gray-700">
                      <div className="text-blue-600 text-xl">
                        {facilityIcons[facility] || <FaCheck />}
                      </div>
                      <span className="capitalize">{facility.replace('-', ' ')}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Policies */}
              <div className="border-t pt-6 mt-6">
                <h3 className="text-2xl font-bold text-gray-800 mb-4">Booking Policies</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Check-in</h4>
                    <p className="text-gray-600">{hotel.checkInTime}</p>
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-800 mb-2">Check-out</h4>
                    <p className="text-gray-600">{hotel.checkOutTime}</p>
                  </div>
                  <div className="md:col-span-2">
                    <h4 className="font-semibold text-gray-800 mb-2">Cancellation Policy</h4>
                    <p className="text-gray-600">{hotel.policies?.cancellation}</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Available Rooms */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
              className="bg-white rounded-xl shadow-lg p-8"
            >
              <h2 className="text-3xl font-bold text-gray-800 mb-6">Available Rooms</h2>
              <div className="space-y-6">
                {rooms.map((room) => (
                  <div key={room._id} className="border border-gray-200 rounded-lg p-6 hover:shadow-lg transition-shadow">
                    <div className="flex flex-col md:flex-row gap-6">
                      <div className="w-full md:w-48 h-32 rounded-lg overflow-hidden">
                        <img
                          src={room.images?.[0]?.url || PLACEHOLDERS.MEDIUM(300, 200)}
                          alt={room.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1">
                        <h3 className="text-xl font-bold text-gray-800 mb-2">{room.name}</h3>
                        <p className="text-gray-600 mb-3">{room.description}</p>
                        <div className="flex flex-wrap gap-2 mb-3">
                          {room.features?.slice(0, 4).map((feature, index) => (
                            <span key={index} className="bg-gray-100 px-3 py-1 rounded-full text-sm text-gray-700">
                              {feature.replace('-', ' ')}
                            </span>
                          ))}
                        </div>
                        <div className="flex items-center justify-between">
                          <div>
                            <span className="text-3xl font-bold text-blue-600">
                              ${room.pricing?.basePrice}
                            </span>
                            <span className="text-gray-600"> / night</span>
                          </div>
                          <button
                            onClick={() => handleBookRoom(room)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-semibold transition-all transform hover:scale-105"
                          >
                            Book Now
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </motion.div>
          </div>

          {/* Booking Sidebar */}
          <div className="lg:col-span-1">
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="bg-white rounded-xl shadow-lg p-6 sticky top-24"
            >
              <h3 className="text-2xl font-bold text-gray-800 mb-6">Book Meeting Room</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-in Date
                  </label>
                  <input
                    type="date"
                    value={bookingData.checkIn}
                    onChange={(e) => setBookingData({ ...bookingData, checkIn: e.target.value })}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Check-out Date
                  </label>
                  <input
                    type="date"
                    value={bookingData.checkOut}
                    onChange={(e) => setBookingData({ ...bookingData, checkOut: e.target.value })}
                    min={bookingData.checkIn || new Date().toISOString().split('T')[0]}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Number of Guests
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={bookingData.guests}
                    onChange={(e) => setBookingData({ ...bookingData, guests: e.target.value })}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="mt-6 pt-6 border-t">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-gray-600">Contact</span>
                  <span className="font-semibold">{hotel.contactInfo?.phone}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-gray-600">Email</span>
                  <span className="font-semibold text-sm">{hotel.contactInfo?.email}</span>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default HotelDetails;
