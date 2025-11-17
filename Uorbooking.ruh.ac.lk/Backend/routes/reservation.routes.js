import express from 'express';
import {
  createReservation,
  getAllReservations,
  getReservationById,
  getUserReservations,
  updateReservation,
  cancelReservation,
  confirmReservation,
  checkIn,
  checkOut,
  getReservationByReference,
  deleteReservation
} from '../controllers/reservation.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Specific routes first (before parameterized routes)
router.get('/my-reservations', protect, getUserReservations);
router.get('/reference/:reference', getReservationByReference);

// Admin routes
router.get('/', protect, authorize('admin'), getAllReservations);
router.put('/:id', protect, authorize('admin'), updateReservation);
router.put('/:id/confirm', protect, authorize('admin'), confirmReservation);
router.put('/:id/check-in', protect, authorize('admin'), checkIn);
router.put('/:id/check-out', protect, authorize('admin'), checkOut);
router.delete('/:id', protect, authorize('admin'), deleteReservation);

// Protected routes
router.post('/', protect, createReservation);
router.get('/:id', protect, getReservationById);
router.put('/:id/cancel', protect, cancelReservation);

export default router;
