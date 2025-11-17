import express from 'express';
import {
  createPaymentIntent,
  confirmPayment,
  refundPayment,
  getPaymentHistory
} from '../controllers/payment.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Protected routes
router.post('/create-intent', protect, createPaymentIntent);
router.post('/confirm', protect, confirmPayment);
router.get('/history', protect, getPaymentHistory);

// Admin routes
router.post('/refund/:reservationId', protect, authorize('admin'), refundPayment);

export default router;
