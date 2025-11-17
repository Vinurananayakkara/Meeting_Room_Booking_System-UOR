import express from 'express';
import {
  register,
  login,
  getMe,
  updateProfile,
  changePassword,
  logout
} from '../controllers/auth.controller.js';
import { protect, authorize } from '../middleware/auth.js';
import { registerValidation, loginValidation, validateRequest } from '../middleware/validator.js';

const router = express.Router();

// Register route - public (users can register themselves to be available for meeting room assignment)
router.post('/register', registerValidation, validateRequest, register);
router.post('/login', loginValidation, validateRequest, login);
router.get('/me', protect, getMe);
router.put('/profile', protect, updateProfile);
router.put('/change-password', protect, changePassword);
router.post('/logout', protect, logout);

export default router;
