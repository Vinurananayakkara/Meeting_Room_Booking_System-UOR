import Room from '../models/Room.model.js';
import Reservation from '../models/Reservation.model.js';

// @desc    Create new room
// @route   POST /api/rooms
// @access  Private/Admin
export const createRoom = async (req, res, next) => {
  try {
    const room = await Room.create(req.body);

    res.status(201).json({
      success: true,
      message: 'Room created successfully',
      data: room
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all rooms
// @route   GET /api/rooms
// @access  Public
export const getAllRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({ 'availability.isAvailable': true })
      .populate('hotel', 'name address starRating');

    res.json({
      success: true,
      count: rooms.length,
      data: rooms
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get room by ID
// @route   GET /api/rooms/:id
// @access  Public
export const getRoomById = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id)
      .populate('hotel', 'name address contactInfo checkInTime checkOutTime');

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      data: room
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get rooms by hotel
// @route   GET /api/rooms/hotel/:hotelId
// @access  Public
export const getRoomsByHotel = async (req, res, next) => {
  try {
    const rooms = await Room.find({
      hotel: req.params.hotelId,
      'availability.isAvailable': true
    });

    res.json({
      success: true,
      count: rooms.length,
      data: rooms
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update room
// @route   PUT /api/rooms/:id
// @access  Private/Admin
export const updateRoom = async (req, res, next) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    res.json({
      success: true,
      message: 'Room updated successfully',
      data: room
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete room
// @route   DELETE /api/rooms/:id
// @access  Private/Admin
export const deleteRoom = async (req, res, next) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    await room.deleteOne();

    res.json({
      success: true,
      message: 'Room deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check room availability
// @route   POST /api/rooms/check-availability
// @access  Public
export const checkAvailability = async (req, res, next) => {
  try {
    const { roomId, checkInDate, checkOutDate } = req.body;

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    // Find overlapping reservations
    const overlappingReservations = await Reservation.find({
      room: roomId,
      status: { $in: ['confirmed', 'checked-in'] },
      $or: [
        {
          checkInDate: { $lte: checkOut },
          checkOutDate: { $gte: checkIn }
        }
      ]
    });

    const isAvailable = overlappingReservations.length === 0;

    res.json({
      success: true,
      data: {
        isAvailable,
        conflictingReservations: overlappingReservations.length
      }
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get available rooms
// @route   GET /api/rooms/available
// @access  Public
export const getAvailableRooms = async (req, res, next) => {
  try {
    const { hotelId, checkInDate, checkOutDate, guests } = req.query;

    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);

    // Find all rooms for the hotel
    const query = {
      'availability.isAvailable': true,
      'availability.maintenanceMode': false
    };

    if (hotelId) {
      query.hotel = hotelId;
    }

    if (guests) {
      query['capacity.adults'] = { $gte: parseInt(guests) };
    }

    const rooms = await Room.find(query).populate('hotel', 'name address');

    // Filter out rooms with conflicting reservations
    const availableRooms = [];
    for (const room of rooms) {
      const overlapping = await Reservation.find({
        room: room._id,
        status: { $in: ['confirmed', 'checked-in'] },
        $or: [
          {
            checkInDate: { $lte: checkOut },
            checkOutDate: { $gte: checkIn }
          }
        ]
      });

      if (overlapping.length === 0) {
        availableRooms.push(room);
      }
    }

    res.json({
      success: true,
      count: availableRooms.length,
      data: availableRooms
    });
  } catch (error) {
    next(error);
  }
};
