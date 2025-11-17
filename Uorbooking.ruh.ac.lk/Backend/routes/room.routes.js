import express from 'express';
import {
  createRoom,
  getAllRooms,
  getRoomById,
  getRoomsByHotel,
  updateRoom,
  deleteRoom,
  checkAvailability,
  getAvailableRooms
} from '../controllers/room.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAllRooms);
router.get('/hotel/:hotelId', getRoomsByHotel);
router.get('/available', getAvailableRooms);
router.post('/check-availability', checkAvailability);
router.get('/:id', getRoomById);

// Protected routes (Admin only)
router.post('/', protect, authorize('admin'), createRoom);
router.put('/:id', protect, authorize('admin'), updateRoom);
router.delete('/:id', protect, authorize('admin'), deleteRoom);

export default router;
