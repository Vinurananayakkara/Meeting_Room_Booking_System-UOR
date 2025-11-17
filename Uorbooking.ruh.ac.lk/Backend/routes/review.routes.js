import express from 'express';
import {
  createReview,
  getHotelReviews,
  updateReview,
  deleteReview,
  markHelpful,
  respondToReview
} from '../controllers/review.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/hotel/:hotelId', getHotelReviews);

// Protected routes
router.post('/', protect, createReview);
router.put('/:id', protect, updateReview);
router.delete('/:id', protect, deleteReview);
router.put('/:id/helpful', protect, markHelpful);

// Admin routes
router.post('/:id/respond', protect, authorize('admin'), respondToReview);

export default router;
