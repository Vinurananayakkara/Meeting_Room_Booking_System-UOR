import Reservation from '../models/Reservation.model.js';
import Room from '../models/Room.model.js';
import Hotel from '../models/Hotel.model.js';
import { sendBookingConfirmation, sendBookingCancellation } from '../utils/emailService.js';

// @desc    Create new reservation
// @route   POST /api/reservations
// @access  Private
export const createReservation = async (req, res, next) => {
  try {
    const { roomId, checkInDate, checkOutDate, guests, guestDetails, specialRequests } = req.body;

    // Validate dates
    const checkIn = new Date(checkInDate);
    const checkOut = new Date(checkOutDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    if (checkIn < today) {
      return res.status(400).json({
        success: false,
        message: 'Check-in date cannot be in the past'
      });
    }

    if (checkOut <= checkIn) {
      return res.status(400).json({
        success: false,
        message: 'Check-out date must be after check-in date'
      });
    }

    // Get room details
    const room = await Room.findById(roomId).populate('hotel');
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Room not found'
      });
    }

    // Check availability
    const overlapping = await Reservation.find({
      room: roomId,
      status: { $in: ['confirmed', 'checked-in'] },
      $or: [
        {
          checkInDate: { $lte: checkOut },
          checkOutDate: { $gte: checkIn }
        }
      ]
    });

    if (overlapping.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Room is not available for selected dates'
      });
    }

    // Calculate pricing
    const numberOfNights = Math.ceil((checkOut - checkIn) / (1000 * 60 * 60 * 24));
    const roomRate = room.pricing.basePrice * numberOfNights;
    const taxes = roomRate * 0.1; // 10% tax
    const serviceFees = roomRate * 0.05; // 5% service fee
    const totalAmount = roomRate + taxes + serviceFees;

    // Create reservation
    const reservation = await Reservation.create({
      user: req.user.id,
      hotel: room.hotel._id,
      room: roomId,
      checkInDate: checkIn,
      checkOutDate: checkOut,
      numberOfNights,
      guests,
      guestDetails: {
        ...guestDetails,
        specialRequests
      },
      pricing: {
        roomRate,
        taxes,
        serviceFees,
        totalAmount
      }
    });

    // Populate the reservation
    await reservation.populate([
      { path: 'hotel', select: 'name address contactInfo' },
      { path: 'room', select: 'roomNumber roomType name images' },
      { path: 'user', select: 'firstName lastName email' }
    ]);

    // Emit socket event for real-time update
    const io = req.app.get('io');
    io.emit('new-reservation', reservation);

    // Don't send confirmation email here - admin will confirm and send email
    // Email will be sent when admin confirms the booking

    res.status(201).json({
      success: true,
      message: 'Reservation created successfully. Waiting for admin confirmation.',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all reservations
// @route   GET /api/reservations
// @access  Private/Admin
export const getAllReservations = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 20;
    const skip = (page - 1) * limit;

    const query = {};
    if (req.query.status) {
      query.status = req.query.status;
    }

    const reservations = await Reservation.find(query)
      .populate('user', 'firstName lastName email phone')
      .populate('hotel', 'name address')
      .populate('room', 'roomNumber roomType')
      .skip(skip)
      .limit(limit)
      .sort({ createdAt: -1 });

    const total = await Reservation.countDocuments(query);

    res.json({
      success: true,
      count: reservations.length,
      total,
      page,
      pages: Math.ceil(total / limit),
      data: reservations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reservation by ID
// @route   GET /api/reservations/:id
// @access  Private
export const getReservationById = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id)
      .populate('user', 'firstName lastName email phone')
      .populate('hotel')
      .populate('room');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Check if user owns this reservation or is admin
    if (reservation.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this reservation'
      });
    }

    res.json({
      success: true,
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user's reservations
// @route   GET /api/reservations/my-reservations
// @access  Private
export const getUserReservations = async (req, res, next) => {
  try {
    const reservations = await Reservation.find({ user: req.user.id })
      .populate('hotel', 'name address images')
      .populate('room', 'roomNumber roomType images')
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: reservations.length,
      data: reservations
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update reservation
// @route   PUT /api/reservations/:id
// @access  Private/Admin
export const updateReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Emit socket event
    const io = req.app.get('io');
    io.emit('reservation-updated', reservation);

    res.json({
      success: true,
      message: 'Reservation updated successfully',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Cancel reservation
// @route   PUT /api/reservations/:id/cancel
// @access  Private
export const cancelReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Check authorization
    if (reservation.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to cancel this reservation'
      });
    }

    // Check if already cancelled
    if (reservation.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Reservation is already cancelled'
      });
    }

    // Update reservation
    reservation.status = 'cancelled';
    reservation.cancellation = {
      cancelledAt: Date.now(),
      cancelledBy: req.user.id,
      reason: req.body.reason || 'User requested cancellation'
    };

    await reservation.save();

    // Emit socket event
    const io = req.app.get('io');
    io.emit('reservation-cancelled', reservation);

    // Send cancellation email
    try {
      await reservation.populate([
        { path: 'hotel', select: 'name address contactInfo' },
        { path: 'room', select: 'name' }
      ]);
      await sendBookingCancellation(reservation);
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
    }

    res.json({
      success: true,
      message: 'Reservation cancelled successfully',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check-in
// @route   PUT /api/reservations/:id/check-in
// @access  Private/Admin
export const checkIn = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    reservation.status = 'checked-in';
    reservation.checkIn = {
      actualTime: Date.now(),
      checkedInBy: req.user.id,
      notes: req.body.notes
    };

    await reservation.save();

    res.json({
      success: true,
      message: 'Guest checked in successfully',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Check-out
// @route   PUT /api/reservations/:id/check-out
// @access  Private/Admin
export const checkOut = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    reservation.status = 'checked-out';
    reservation.checkOut = {
      actualTime: Date.now(),
      checkedOutBy: req.user.id,
      notes: req.body.notes
    };

    await reservation.save();

    res.json({
      success: true,
      message: 'Guest checked out successfully',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get reservation by reference
// @route   GET /api/reservations/reference/:reference
// @access  Public
export const getReservationByReference = async (req, res, next) => {
  try {
    const reservation = await Reservation.findOne({
      bookingReference: req.params.reference
    })
      .populate('hotel', 'name address contactInfo')
      .populate('room', 'roomNumber roomType');

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    res.json({
      success: true,
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Confirm reservation (Admin only)
// @route   PUT /api/reservations/:id/confirm
// @access  Private/Admin
export const confirmReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Check if already confirmed
    if (reservation.status === 'confirmed') {
      return res.status(400).json({
        success: false,
        message: 'Reservation is already confirmed'
      });
    }

    // Check if cancelled
    if (reservation.status === 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Cannot confirm a cancelled reservation'
      });
    }

    // Update reservation status to confirmed
    reservation.status = 'confirmed';
    await reservation.save();

    // Populate the reservation for email
    await reservation.populate([
      { path: 'hotel', select: 'name address contactInfo checkInTime checkOutTime' },
      { path: 'room', select: 'name roomType' },
      { path: 'user', select: 'firstName lastName email' }
    ]);

    // Send confirmation email
    try {
      await sendBookingConfirmation(reservation);
    } catch (emailError) {
      console.error('Email sending failed:', emailError);
      // Don't fail the confirmation if email fails, but log it
    }

    // Emit socket event
    const io = req.app.get('io');
    io.emit('reservation-confirmed', reservation);

    res.json({
      success: true,
      message: 'Reservation confirmed successfully and confirmation email sent to user',
      data: reservation
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete reservation (Admin only - for cancelled bookings)
// @route   DELETE /api/reservations/:id
// @access  Private/Admin
export const deleteReservation = async (req, res, next) => {
  try {
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found'
      });
    }

    // Only allow deletion of cancelled reservations
    if (reservation.status !== 'cancelled') {
      return res.status(400).json({
        success: false,
        message: 'Only cancelled reservations can be deleted'
      });
    }

    await reservation.deleteOne();

    res.json({
      success: true,
      message: 'Reservation deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
