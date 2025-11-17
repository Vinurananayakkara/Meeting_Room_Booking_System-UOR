import express from 'express';
import {
  getDashboardStats,
  getRecentReservations,
  getRevenueStats,
  getOccupancyStats
} from '../controllers/dashboard.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Admin only routes
router.get('/stats', protect, authorize('admin'), getDashboardStats);
router.get('/recent-reservations', protect, authorize('admin'), getRecentReservations);
router.get('/revenue', protect, authorize('admin'), getRevenueStats);
router.get('/occupancy', protect, authorize('admin'), getOccupancyStats);

export default router;
