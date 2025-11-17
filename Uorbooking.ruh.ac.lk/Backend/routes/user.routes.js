import express from 'express';
import {
  getAllUsers,
  getUserById,
  createUser,
  updateUser,
  deleteUser,
  resetUserPassword
} from '../controllers/user.controller.js';
import { protect, authorize } from '../middleware/auth.js';

const router = express.Router();

// Admin only routes - allow both admin and super_admin
router.get('/', protect, authorize('admin', 'super_admin'), getAllUsers);
router.post('/', protect, authorize('admin', 'super_admin'), createUser);
router.get('/:id', protect, authorize('admin', 'super_admin'), getUserById);
router.put('/:id', protect, authorize('admin', 'super_admin'), updateUser);
router.put('/:id/reset-password', protect, authorize('admin', 'super_admin'), resetUserPassword);
router.delete('/:id', protect, authorize('admin', 'super_admin'), deleteUser);

export default router;
