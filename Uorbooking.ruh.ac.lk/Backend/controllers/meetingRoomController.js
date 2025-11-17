import mongoose from 'mongoose';
import MeetingRoom from '../models/MeetingRoom.js';
import MeetingRoomBooking from '../models/MeetingRoomBooking.js';
import asyncHandler from 'express-async-handler';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';

// ESM __dirname shim
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// @desc    Get all meeting rooms
// @route   GET /api/meeting-rooms
// @access  Public
const getMeetingRooms = asyncHandler(async (req, res) => {
  try {
    const { search, minCapacity, maxCapacity, facilities, status, sort, fields } = req.query;
    const query = {};

    // Search by name or description
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    // Filter by capacity range
    if (minCapacity || maxCapacity) {
      query.capacity = {};
      if (minCapacity) query.capacity.$gte = Number(minCapacity);
      if (maxCapacity) query.capacity.$lte = Number(maxCapacity);
    }

    // Filter by facilities
    if (facilities) {
      const facilitiesArray = Array.isArray(facilities) ? facilities : [facilities];
      facilitiesArray.forEach(facility => {
        const field = `has${facility.charAt(0).toUpperCase() + facility.slice(1)}`;
        query[field] = true;
      });
    }

    // Filter by status
    if (status) {
      query.status = status;
    }

    // Build the query
    let result = MeetingRoom.find(query);

    // Select fields
    if (fields) {
      const fieldsList = fields.split(',').join(' ');
      result = result.select(fieldsList);
    }

    // Sort
    if (sort) {
      const sortList = sort.split(',').join(' ');
      result = result.sort(sortList);
    } else {
      result = result.sort('name');
    }

    // Pagination
    const page = Number(req.query.page) || 1;
    const limit = Number(req.query.limit) || 100;
    const skip = (page - 1) * limit;
    
    let [rooms, total] = await Promise.all([
      result.skip(skip).limit(limit),
      MeetingRoom.countDocuments(query)
    ]);

    // Normalize image URLs to absolute for frontend previews
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    rooms = rooms.map((room) => {
      const r = room.toObject ? room.toObject() : room;
      if (r.imageUrl && !String(r.imageUrl).startsWith('http')) {
        r.imageUrl = r.imageUrl.startsWith('/') ? `${baseUrl}${r.imageUrl}` : `${baseUrl}/${r.imageUrl}`;
      }
      return r;
    });

    res.status(200).json({
      success: true,
      count: rooms.length,
      total,
      pages: Math.ceil(total / limit),
      currentPage: page,
      data: rooms
    });
  } catch (error) {
    console.error('Error fetching meeting rooms:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching meeting rooms',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined
    });
  }
});

// @desc    Get single meeting room
// @route   GET /api/meeting-rooms/:id
// @access  Public
const getMeetingRoomById = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    
    // Basic validation
    if (!id) {
      return res.status(400).json({
        success: false,
        message: 'Meeting room ID is required'
      });
    }

    // Check if ID is a valid MongoDB ObjectId
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid meeting room ID format'
      });
    }

    const room = await MeetingRoom.findById(id)
      .populate('createdBy', 'firstName lastName email')
      .populate('assignedTo', 'firstName lastName email')
      .lean();
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Meeting room not found'
      });
    }

    // If image URL is relative, make it absolute
    if (room.imageUrl && !room.imageUrl.startsWith('http')) {
      const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
      room.imageUrl = room.imageUrl.startsWith('/') 
        ? `${baseUrl}${room.imageUrl}`
        : `${baseUrl}/${room.imageUrl}`;
    }

    res.status(200).json({
      success: true,
      data: room
    });
  } catch (error) {
    console.error('Error fetching meeting room:', error);
    res.status(500).json({
      success: false,
      message: 'Error fetching meeting room',
      ...(process.env.NODE_ENV === 'development' && { 
        error: error.message,
        stack: error.stack 
      })
    });
  }
});

// @desc    Create a meeting room
// @route   POST /api/meeting-rooms
// @access  Private/Admin
const createMeetingRoom = asyncHandler(async (req, res) => {
  try {
    let roomData = {};
    
    // Handle form data (for file uploads)
    if (req.body.data) {
      try {
        roomData = JSON.parse(req.body.data);
      } catch (e) {
        console.error('Error parsing room data:', e);
        return res.status(400).json({
          success: false,
          message: 'Invalid room data format'
        });
      }
    } else {
      roomData = { ...req.body };
    }

    // Validate required fields
    const { name, capacity, description = '' } = roomData;
    
    if (!name || !capacity) {
      return res.status(400).json({
        success: false,
        message: 'Name and capacity are required fields',
        fields: {
          name: !name ? 'Name is required' : undefined,
          capacity: !capacity ? 'Capacity is required' : undefined
        }
      });
    }

    // Prepare room data
    // Handle boolean values from FormData (they come as strings "true"/"false")
    const parseBoolean = (value) => {
      if (typeof value === 'boolean') return value;
      if (typeof value === 'string') {
        return value === 'true' || value === '1';
      }
      return Boolean(value);
    };

    const newRoom = {
      name: name.trim(),
      capacity: Number(capacity),
      description: description.trim(),
      hasProjector: parseBoolean(roomData.hasProjector),
      hasWhiteboard: parseBoolean(roomData.hasWhiteboard),
      hasVideoConference: parseBoolean(roomData.hasVideoConference),
      hasAirConditioning: parseBoolean(roomData.hasAirConditioning),
      facilities: Array.isArray(roomData.facilities) 
        ? roomData.facilities 
        : (roomData.facilities ? [roomData.facilities] : []),
      pricePerHour: roomData.pricePerHour ? Number(roomData.pricePerHour) : 0,
      status: roomData.status || 'available'
    };

    // Add createdBy if user is authenticated
    if (req.user && req.user._id) {
      newRoom.createdBy = req.user._id;
    }
    
    // Add assignedTo if provided
    if (roomData.assignedTo) {
      newRoom.assignedTo = roomData.assignedTo;
    }

    // Handle file upload if present
    if (req.file) {
      newRoom.imageUrl = `/uploads/meeting-rooms/${req.file.filename}`;
    } else if (roomData.imageUrl) {
      // Accept direct imageUrl from body (uploaded via separate endpoint)
      newRoom.imageUrl = roomData.imageUrl;
    }

    // Create the meeting room in the database
    const room = await MeetingRoom.create(newRoom);
    
    res.status(201).json({
      success: true,
      message: 'Meeting room created successfully',
      data: room
    });
  } catch (error) {
    console.error('Error creating meeting room:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A meeting room with this name already exists',
        field: 'name'
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message;
      });
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    
    // Handle other errors
    res.status(500).json({
      success: false,
      message: 'Error creating meeting room',
      ...(process.env.NODE_ENV === 'development' && {
        error: error.message,
        stack: error.stack
      })
    });
  }
});

// @desc    Update a meeting room
// @route   PUT /api/meeting-rooms/:id
// @access  Private/Admin
const updateMeetingRoom = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;
    
    // Validate room ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid meeting room ID format'
      });
    }
    
    // Find the room to update
    const room = await MeetingRoom.findById(id);
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Meeting room not found'
      });
    }
    
    // Check permissions: Only admin or assigned user can edit
    const isAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'super_admin');
    const isAssignedUser = req.user && room.assignedTo && String(room.assignedTo) === String(req.user._id || req.user.id);
    
    if (!isAdmin && !isAssignedUser) {
      return res.status(403).json({
        success: false,
        message: 'You do not have permission to edit this meeting room. Only admin or the assigned user can edit.'
      });
    }
    
    // Parse request data
    let updateData = {};
    
    // Handle form data (for file uploads)
    if (req.body.data) {
      try {
        updateData = JSON.parse(req.body.data);
      } catch (e) {
        console.error('Error parsing update data:', e);
        return res.status(400).json({
          success: false,
          message: 'Invalid update data format'
        });
      }
    } else {
      updateData = { ...req.body };
    }
    
    // Prepare update object
    const updates = {};
    
    // Update name if provided
    if (updateData.name) updates.name = updateData.name.trim();
    
    // Update capacity if provided
    if (updateData.capacity) updates.capacity = Number(updateData.capacity);
    
    // Update description if provided
    if (updateData.description !== undefined) {
      updates.description = updateData.description.trim();
    }
    
    // Update boolean fields if provided
    if (updateData.hasProjector !== undefined) updates.hasProjector = Boolean(updateData.hasProjector);
    if (updateData.hasWhiteboard !== undefined) updates.hasWhiteboard = Boolean(updateData.hasWhiteboard);
    if (updateData.hasVideoConference !== undefined) updates.hasVideoConference = Boolean(updateData.hasVideoConference);
    if (updateData.hasAirConditioning !== undefined) updates.hasAirConditioning = Boolean(updateData.hasAirConditioning);
    
    // Update facilities if provided
    if (updateData.facilities !== undefined) {
      updates.facilities = Array.isArray(updateData.facilities) 
        ? updateData.facilities 
        : [updateData.facilities];
    }
    
    // Update price if provided
    if (updateData.pricePerHour !== undefined) {
      updates.pricePerHour = Number(updateData.pricePerHour) || 0;
    }
    
    // Update status if provided and valid
    const validStatuses = ['available', 'booked', 'maintenance'];
    if (updateData.status && validStatuses.includes(updateData.status)) {
      updates.status = updateData.status;
    }
    
    // Update assignedTo if provided (only admin can change assignment)
    if (updateData.assignedTo !== undefined && isAdmin) {
      updates.assignedTo = updateData.assignedTo || null;
    }

    // Update maintenance periods if provided
    if (updateData.maintenancePeriods) {
      try {
        const periods = Array.isArray(updateData.maintenancePeriods)
          ? updateData.maintenancePeriods
          : JSON.parse(updateData.maintenancePeriods);
        updates.maintenancePeriods = periods
          .filter(p => p && p.startDate && p.endDate)
          .map(p => ({
            startDate: new Date(p.startDate),
            endDate: new Date(p.endDate),
            note: p.note || ''
          }))
          .filter(p => !isNaN(p.startDate) && !isNaN(p.endDate) && p.endDate >= p.startDate);
      } catch (e) {
        return res.status(400).json({ success: false, message: 'Invalid maintenancePeriods format' });
      }
    }
    
    // Handle file upload if present
    if (req.file) {
      // Delete old image if it exists
      if (room.imageUrl) {
        const oldImagePath = path.join(__dirname, '..', 'public', room.imageUrl);
        try {
          if (fs.existsSync(oldImagePath)) {
            fs.unlinkSync(oldImagePath);
          }
        } catch (error) {
          console.error('Error deleting old image:', error);
        }
      }
      updates.imageUrl = `/uploads/meeting-rooms/${req.file.filename}`;
    } else if (updateData.imageUrl !== undefined) {
      updates.imageUrl = updateData.imageUrl || '';
    }
    
    // Update the room in the database
    const updatedRoom = await MeetingRoom.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name email');
    
    if (!updatedRoom) {
      return res.status(404).json({
        success: false,
        message: 'Meeting room not found after update attempt'
      });
    }
    
    res.json({
      success: true,
      message: 'Meeting room updated successfully',
      data: updatedRoom
    });
    
  } catch (error) {
    console.error('Error updating meeting room:', error);
    
    // Handle duplicate key error
    if (error.code === 11000) {
      return res.status(400).json({
        success: false,
        message: 'A meeting room with this name already exists',
        field: 'name'
      });
    }
    
    // Handle validation errors
    if (error.name === 'ValidationError') {
      const errors = {};
      Object.keys(error.errors).forEach(key => {
        errors[key] = error.errors[key].message;
      });
      
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors
      });
    }
    
    // Handle other errors
    res.status(500).json({
      success: false,
      message: 'Error updating meeting room',
      ...(process.env.NODE_ENV === 'development' && {
        error: error.message,
        stack: error.stack
      })
    });
  }
});

// @desc    Delete a meeting room
// @route   DELETE /api/meeting-rooms/:id
// @access  Private/Admin
const deleteMeetingRoom = asyncHandler(async (req, res) => {
  try {
    const { id } = req.params;

    // Validate room ID
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid meeting room ID format'
      });
    }

    // Find the room to delete
    const room = await MeetingRoom.findById(id);
    
    if (!room) {
      return res.status(404).json({
        success: false,
        message: 'Meeting room not found'
      });
    }
    
    // Only admin can delete meeting rooms
    const isAdmin = req.user && (req.user.role === 'admin' || req.user.role === 'super_admin');
    if (!isAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Only admin can delete meeting rooms'
      });
    }

    // Delete associated image if it exists (handle absolute or relative)
    if (room.imageUrl) {
      const imagePath = room.imageUrl.startsWith('/')
        ? path.join(__dirname, '..', 'public', room.imageUrl)
        : path.join(__dirname, '..', 'public', '/', room.imageUrl);
      try {
        if (fs.existsSync(imagePath)) {
          fs.unlinkSync(imagePath);
        }
      } catch (error) {
        console.error('Error deleting image file:', error);
      }
    }

    // Prevent deleting if there are active (non-cancelled) bookings referencing this room
    // Admin should still be able to delete if all bookings are cancelled/rejected
    const existingBookings = await MeetingRoomBooking.findOne({ 
      room: id, 
      status: { $in: ['pending', 'confirmed'] } 
    });
    if (existingBookings) {
      return res.status(409).json({
        success: false,
        message: 'Cannot delete room with active bookings. Cancel or delete them first.'
      });
    }

    // Delete the room
    await MeetingRoom.findByIdAndDelete(id);

    res.status(200).json({
      success: true,
      message: 'Meeting room deleted successfully'
    });

  } catch (error) {
    console.error('Error deleting meeting room:', error);
    res.status(500).json({
      success: false,
      message: 'Error deleting meeting room',
      ...(process.env.NODE_ENV === 'development' && {
        error: error.message,
        stack: error.stack
      })
    });
  }
});

export {
  getMeetingRooms,
  getMeetingRoomById,
  createMeetingRoom,
  updateMeetingRoom,
  deleteMeetingRoom
};



// --- New: Availability and Booking Handlers ---

// @desc    Get availability (hour slots) for a meeting room on a date
// @route   GET /api/meeting-rooms/:id/availability?date=YYYY-MM-DD
// @access  Public
export const getMeetingRoomAvailability = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { date } = req.query;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid meeting room ID format' });
  }
  if (!date) {
    return res.status(400).json({ success: false, message: 'date query param is required (YYYY-MM-DD)' });
  }

  const room = await MeetingRoom.findById(id);
  if (!room) {
    return res.status(404).json({ success: false, message: 'Meeting room not found' });
  }

  // Maintenance blackout: if date within any maintenance period, return no slots
  if (room.maintenancePeriods && room.maintenancePeriods.length > 0) {
    const target = new Date(date);
    target.setHours(0,0,0,0);
    const inMaintenance = room.maintenancePeriods.some(p => {
      const s = new Date(p.startDate);
      const e = new Date(p.endDate);
      s.setHours(0,0,0,0);
      e.setHours(23,59,59,999);
      return target >= s && target <= e;
    });
    if (inMaintenance) {
      return res.json({ success: true, availableSlots: [], maintenance: true });
    }
  }

  // Working hours 08:00 to 20:00, 1-hour slots
  const slots = [];
  for (let h = 8; h < 20; h++) {
    const start = `${String(h).padStart(2, '0')}:00`;
    const end = `${String(h + 1).padStart(2, '0')}:00`;
    slots.push({ start, end });
  }

  const bookings = await MeetingRoomBooking.find({ room: id, date });

  const overlaps = (aStart, aEnd, bStart, bEnd) => {
    return aStart < bEnd && bStart < aEnd; // simple time string compare works for HH:mm
  };

  const availableSlots = slots
    .filter(slot => !bookings.some(b => overlaps(slot.start, slot.end, b.startTime, b.endTime)))
    .map(s => `${s.start} - ${s.end}`);

  res.json({ success: true, availableSlots });
});

// @desc    Book a meeting room
// @route   POST /api/meeting-rooms/book
// @access  Private
export const bookMeetingRoom = asyncHandler(async (req, res) => {
  const { roomId, date, startTime, endTime, purpose, attendees, specialRequests } = req.body;

  if (!mongoose.Types.ObjectId.isValid(roomId)) {
    return res.status(400).json({ success: false, message: 'Invalid roomId' });
  }
  if (!date || !startTime || !endTime || !purpose || !attendees) {
    return res.status(400).json({ success: false, message: 'Missing required fields' });
  }

  const room = await MeetingRoom.findById(roomId);
  if (!room) return res.status(404).json({ success: false, message: 'Meeting room not found' });
  // Block if room is under maintenance globally or within a maintenance period for the date
  if (room.status === 'maintenance') return res.status(400).json({ success: false, message: 'Room under maintenance' });
  if (room.maintenancePeriods && room.maintenancePeriods.length > 0) {
    const target = new Date(date);
    target.setHours(0,0,0,0);
    const inMaintenance = room.maintenancePeriods.some(p => {
      const s = new Date(p.startDate);
      const e = new Date(p.endDate);
      s.setHours(0,0,0,0);
      e.setHours(23,59,59,999);
      return target >= s && target <= e;
    });
    if (inMaintenance) {
      return res.status(400).json({ success: false, message: 'Room unavailable due to maintenance on selected date' });
    }
  }
  if (Number(attendees) > room.capacity) return res.status(400).json({ success: false, message: 'Exceeds room capacity' });

  // Check overlap
  const conflicting = await MeetingRoomBooking.find({ room: roomId, date, $or: [
    { startTime: { $lt: endTime }, endTime: { $gt: startTime } }
  ]});
  if (conflicting.length > 0) {
    return res.status(400).json({ success: false, message: 'Time slot not available' });
  }

  const booking = await MeetingRoomBooking.create({
    room: roomId,
    user: req.user?._id || req.user?.id, // requires auth middleware upstream
    date,
    startTime,
    endTime,
    purpose,
    attendees: Number(attendees),
    specialRequests
  });

  res.status(201).json({ success: true, message: 'Meeting room booked successfully', data: booking });
});

// @desc    Get my meeting room bookings
// @route   GET /api/meeting-rooms/my-bookings
// @access  Private
export const getMyMeetingRoomBookings = asyncHandler(async (req, res) => {
  const userId = req.user?._id || req.user?.id;
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

  let bookings = await MeetingRoomBooking.find({ user: userId })
    .populate('room')
    .sort({ date: -1, startTime: -1 });

  // Normalize image URLs for rooms
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  bookings = bookings.map(b => {
    const obj = b.toObject ? b.toObject() : b;
    if (obj.room && obj.room.imageUrl && !String(obj.room.imageUrl).startsWith('http')) {
      obj.room.imageUrl = obj.room.imageUrl.startsWith('/') ? `${baseUrl}${obj.room.imageUrl}` : `${baseUrl}/${obj.room.imageUrl}`;
    }
    return obj;
  });

  res.json({ success: true, count: bookings.length, data: bookings });
});

// @desc    Get meeting rooms assigned to current user
// @route   GET /api/meeting-rooms/my-rooms
// @access  Private
export const getMyAssignedMeetingRooms = asyncHandler(async (req, res) => {
  const userId = req.user?._id || req.user?.id;
  if (!userId) return res.status(401).json({ success: false, message: 'Unauthorized' });

  let rooms = await MeetingRoom.find({ assignedTo: userId })
    .populate('createdBy', 'firstName lastName email')
    .populate('assignedTo', 'firstName lastName email')
    .sort({ createdAt: -1 });

  // Normalize image URLs
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  rooms = rooms.map(room => {
    const r = room.toObject ? room.toObject() : room;
    if (r.imageUrl && !String(r.imageUrl).startsWith('http')) {
      r.imageUrl = r.imageUrl.startsWith('/') ? `${baseUrl}${r.imageUrl}` : `${baseUrl}/${r.imageUrl}`;
    }
    return r;
  });

  res.json({ 
    success: true, 
    count: rooms.length, 
    data: rooms 
  });
});

// @desc    Get all meeting room bookings
// @route   GET /api/meeting-rooms/bookings
// @access  Private/Admin
export const getAllMeetingRoomBookings = asyncHandler(async (req, res) => {
  let bookings = await MeetingRoomBooking.find()
    .populate('room')
    .populate('user', 'firstName lastName email')
    .sort({ createdAt: -1 });

  // Normalize image URLs for rooms
  const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
  bookings = bookings.map(b => {
    const obj = b.toObject ? b.toObject() : b;
    if (obj.room && obj.room.imageUrl && !String(obj.room.imageUrl).startsWith('http')) {
      obj.room.imageUrl = obj.room.imageUrl.startsWith('/') ? `${baseUrl}${obj.room.imageUrl}` : `${baseUrl}/${obj.room.imageUrl}`;
    }
    return obj;
  });

  res.json({ success: true, count: bookings.length, data: bookings });
});

// @desc    Update a meeting room booking (reschedule)
// @route   PUT /api/meeting-rooms/bookings/:id
// @access  Private (owner) / Admin
export const updateMeetingRoomBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid booking ID format' });
  }

  const booking = await MeetingRoomBooking.findById(id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  const isOwner = String(booking.user) === String(req.user?._id || req.user?.id);
  const isAdmin = req.user?.role === 'admin';
  if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Forbidden' });

  const { date, startTime, endTime, purpose, attendees, specialRequests } = req.body;

  // If times/dates change, check for conflicts
  const nextDate = date || booking.date;
  const nextStart = startTime || booking.startTime;
  const nextEnd = endTime || booking.endTime;

  const conflict = await MeetingRoomBooking.findOne({
    _id: { $ne: booking._id },
    room: booking.room,
    date: nextDate,
    startTime: { $lt: nextEnd },
    endTime: { $gt: nextStart }
  });
  if (conflict) {
    return res.status(400).json({ success: false, message: 'Time slot not available' });
  }

  booking.date = nextDate;
  booking.startTime = nextStart;
  booking.endTime = nextEnd;
  if (purpose !== undefined) booking.purpose = purpose;
  if (attendees !== undefined) booking.attendees = Number(attendees);
  if (specialRequests !== undefined) booking.specialRequests = specialRequests;

  await booking.save();

  const populated = await booking.populate('room');
  res.json({ success: true, message: 'Booking updated', data: populated });
});

// @desc    Cancel a meeting room booking
// @route   PUT /api/meeting-rooms/bookings/:id/cancel
// @access  Private (owner) / Admin
export const cancelMeetingRoomBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid booking ID format' });
  }

  const booking = await MeetingRoomBooking.findById(id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  const isOwner = String(booking.user) === String(req.user?._id || req.user?.id);
  const isAdmin = req.user?.role === 'admin';
  if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Forbidden' });

  if (booking.status === 'cancelled') {
    return res.status(400).json({ success: false, message: 'Booking is already cancelled' });
  }

  booking.status = 'cancelled';
  await booking.save();

  res.json({ success: true, message: 'Booking cancelled', data: booking });
});

// @desc    Confirm meeting room booking (Admin only)
// @route   PUT /api/meeting-rooms/bookings/:id/confirm
// @access  Private/Admin
export const confirmMeetingRoomBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid booking ID format' });
  }

  const booking = await MeetingRoomBooking.findById(id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  // Check if already confirmed
  if (booking.status === 'confirmed') {
    return res.status(400).json({ success: false, message: 'Booking is already confirmed' });
  }

  // Check if cancelled
  if (booking.status === 'cancelled') {
    return res.status(400).json({ success: false, message: 'Cannot confirm a cancelled booking' });
  }

  // Update booking status to confirmed
  booking.status = 'confirmed';
  await booking.save();

  // Populate the booking for email
  await booking.populate([
    { path: 'room', select: 'name description capacity hasProjector hasWhiteboard hasVideoConference hasAirConditioning' },
    { path: 'user', select: 'firstName lastName email' }
  ]);

  // Import email service
  const { sendMeetingRoomBookingConfirmation } = await import('../utils/emailService.js');

  // Send confirmation email
  try {
    await sendMeetingRoomBookingConfirmation(booking);
  } catch (emailError) {
    console.error('Email sending failed:', emailError);
    // Don't fail the confirmation if email fails, but log it
  }

  res.json({
    success: true,
    message: 'Meeting room booking confirmed successfully and confirmation email sent to user',
    data: booking
  });
});

// @desc    Delete a meeting room booking
// @route   DELETE /api/meeting-rooms/bookings/:id
// @access  Private (owner) / Admin
export const deleteMeetingRoomBooking = asyncHandler(async (req, res) => {
  const { id } = req.params;
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({ success: false, message: 'Invalid booking ID format' });
  }

  const booking = await MeetingRoomBooking.findById(id);
  if (!booking) return res.status(404).json({ success: false, message: 'Booking not found' });

  const isOwner = String(booking.user) === String(req.user?._id || req.user?.id);
  const isAdmin = req.user?.role === 'admin';
  if (!isOwner && !isAdmin) return res.status(403).json({ success: false, message: 'Forbidden' });

  await booking.deleteOne();
  res.json({ success: true, message: 'Booking deleted' });
});