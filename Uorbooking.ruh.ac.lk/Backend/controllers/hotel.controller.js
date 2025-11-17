import Hotel from '../models/Hotel.model.js';
import Room from '../models/Room.model.js';

// @desc    Create new hotel
// @route   POST /api/hotels
// @access  Private/Admin
export const createHotel = async (req, res, next) => {
  try {
    req.body.owner = req.user.id;
    const hotel = await Hotel.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Hotel created successfully',
      data: hotel
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all hotels
// @route   GET /api/hotels
// @access  Public
export const getAllHotels = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const query = { isActive: true };

    // Filter by star rating
    if (req.query.starRating) {
      query.starRating = parseInt(req.query.starRating);
    }

    // Filter by city
    if (req.query.city) {
      query['address.city'] = new RegExp(req.query.city, 'i');
    }

    const hotels = await Hotel.find(query)
      .populate('owner', 'firstName lastName email')
      .skip(skip)
      .limit(limit)
      .sort({ 'rating.average': -1 });

    const total = await Hotel.countDocuments(query);

    res.json({
      success: true,
      count: hotels.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: hotels
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get hotel by ID
// @route   GET /api/hotels/:id
// @access  Public
export const getHotelById = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id)
      .populate('owner', 'firstName lastName email phone');

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Get rooms for this hotel
    const rooms = await Room.find({ hotel: hotel._id, 'availability.isAvailable': true });

    res.json({
      success: true,
      data: {
        hotel,
        rooms
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update hotel
// @route   PUT /api/hotels/:id
// @access  Private/Admin
export const updateHotel = async (req, res, next) => {
  try {
    const hotel = await Hotel.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    res.json({
      success: true,
      message: 'Hotel updated successfully',
      data: hotel
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete hotel
// @route   DELETE /api/hotels/:id
// @access  Private/Admin
export const deleteHotel = async (req, res, next) => {
  try {
    const hotel = await Hotel.findById(req.params.id);

    if (!hotel) {
      return res.status(404).json({
        success: false,
        message: 'Hotel not found'
      });
    }

    // Soft delete - just mark as inactive
    hotel.isActive = false;
    await hotel.save();

    res.json({
      success: true,
      message: 'Hotel deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Search hotels
// @route   GET /api/hotels/search
// @access  Public
export const searchHotels = async (req, res, next) => {
  try {
    const { city, checkIn, checkOut, guests, minPrice, maxPrice, starRating, amenities } = req.query;

    const query = { isActive: true };

    if (city) {
      query['address.city'] = new RegExp(city, 'i');
    }

    if (starRating) {
      query.starRating = { $gte: parseInt(starRating) };
    }

    if (amenities) {
      const amenitiesList = amenities.split(',');
      query.facilities = { $all: amenitiesList };
    }

    const hotels = await Hotel.find(query)
      .populate('owner', 'firstName lastName')
      .sort({ 'rating.average': -1 });

    // If price range is specified, filter by room prices
    let filteredHotels = hotels;
    if (minPrice || maxPrice) {
      const hotelIds = hotels.map(h => h._id);
      const roomQuery = { hotel: { $in: hotelIds } };
      
      if (minPrice) roomQuery['pricing.basePrice'] = { $gte: parseFloat(minPrice) };
      if (maxPrice) roomQuery['pricing.basePrice'] = { ...roomQuery['pricing.basePrice'], $lte: parseFloat(maxPrice) };

      const matchingRooms = await Room.find(roomQuery).distinct('hotel');
      filteredHotels = hotels.filter(h => matchingRooms.some(id => id.equals(h._id)));
    }

    res.json({
      success: true,
      count: filteredHotels.length,
      data: filteredHotels
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get featured hotels
// @route   GET /api/hotels/featured
// @access  Public
export const getFeaturedHotels = async (req, res, next) => {
  try {
    const hotels = await Hotel.find({ featured: true, isActive: true })
      .limit(6)
      .sort({ 'rating.average': -1 });

    res.json({
      success: true,
      count: hotels.length,
      data: hotels
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get hotels by city
// @route   GET /api/hotels/city/:city
// @access  Public
export const getHotelsByCity = async (req, res, next) => {
  try {
    const hotels = await Hotel.find({
      'address.city': new RegExp(req.params.city, 'i'),
      isActive: true
    }).sort({ 'rating.average': -1 });

    res.json({
      success: true,
      count: hotels.length,
      data: hotels
    });
  } catch (error) {
    next(error);
  }
};
