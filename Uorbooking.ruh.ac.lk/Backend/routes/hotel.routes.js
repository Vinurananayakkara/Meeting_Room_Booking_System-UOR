import express from 'express';
import {
  createHotel,
  getAllHotels,
  getHotelById,
  updateHotel,
  deleteHotel,
  searchHotels,
  getFeaturedHotels,
  getHotelsByCity
} from '../controllers/hotel.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public routes
router.get('/', getAllHotels);
router.get('/search', searchHotels);
router.get('/featured', getFeaturedHotels);
router.get('/city/:city', getHotelsByCity);
router.get('/:id', getHotelById);

// Protected routes (Admin only)
router.post('/', protect, authorize('admin'), createHotel);
router.put('/:id', protect, authorize('admin'), updateHotel);
router.delete('/:id', protect, authorize('admin'), deleteHotel);

export default router;
