import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  getMeetingRooms,
  getMeetingRoomById,
  createMeetingRoom,
  updateMeetingRoom,
  deleteMeetingRoom,
  getMeetingRoomAvailability,
  bookMeetingRoom,
  getMyMeetingRoomBookings,
  getAllMeetingRoomBookings,
  updateMeetingRoomBooking,
  confirmMeetingRoomBooking,
  cancelMeetingRoomBooking,
  deleteMeetingRoomBooking,
  getMyAssignedMeetingRooms
} from '../controllers/meetingRoomController.js';
import { protect, admin } from '../middleware/authMiddleware.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    const uploadDir = path.join(__dirname, '../public/uploads/meeting-rooms');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }
    cb(null, uploadDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1e9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({
  storage: storage,
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB limit
  },
  fileFilter: (req, file, cb) => {
    // Allow any image mimetype (e.g., jpeg, png, webp, gif, svg, etc.)
    if (file.mimetype && file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Invalid file type. Only image files are allowed.'), false);
    }
  },
});

// Public routes
router.get('/', getMeetingRooms);

// Booking listing (place specific routes BEFORE :id)
router.get('/bookings', protect, admin, getAllMeetingRoomBookings);
router.get('/my-bookings', protect, getMyMeetingRoomBookings);
router.get('/my-rooms', protect, getMyAssignedMeetingRooms);

// Availability (Public)
router.get('/:id/availability', getMeetingRoomAvailability);

// Get meeting room by ID (keep AFTER the above specific routes)
router.get('/:id', getMeetingRoomById);

// Protected Admin routes
router.post(
  '/',
  protect,
  admin,
  (req, res, next) => {
    console.log('File upload middleware processing...');
    
    // Handle single image upload
    const uploadSingle = upload.single('image');
    
    uploadSingle(req, res, function(err) {
      if (err) {
        console.error('File upload error:', err);
        return res.status(400).json({ 
          success: false,
          message: err.message || 'Error uploading file' 
        });
      }
      next();
    });
  },
  createMeetingRoom
);

// Book a meeting room (Private)
router.post('/book', protect, bookMeetingRoom);

// Update/Delete/Confirm/Cancel bookings
router.put('/bookings/:id', protect, updateMeetingRoomBooking);
router.put('/bookings/:id/confirm', protect, admin, confirmMeetingRoomBooking);
router.put('/bookings/:id/cancel', protect, cancelMeetingRoomBooking);
router.delete('/bookings/:id', protect, deleteMeetingRoomBooking);


router.put(
  '/:id',
  protect,
  // Note: Permission check is done in the controller (admin or assigned user)
  (req, res, next) => {
    // Handle single image upload
    const uploadSingle = upload.single('image');
    
    uploadSingle(req, res, function(err) {
      if (err) {
        console.error('File upload error:', err);
        return res.status(400).json({ 
          success: false,
          message: err.message || 'Error uploading file' 
        });
      }
      next();
    });
  },
  updateMeetingRoom
);

router.delete('/:id', protect, admin, deleteMeetingRoom);

// Upload image
router.post('/upload', protect, admin, (req, res) => {
  // Handle both 'image' and 'images' field names
  const uploadMiddleware = upload.fields([
    { name: 'image', maxCount: 1 },
    { name: 'images', maxCount: 1 }
  ]);
  
  uploadMiddleware(req, res, function(err) {
    try {
      if (err) {
        console.error('File upload error:', err);
        return res.status(400).json({ 
          success: false,
          message: err.message || 'Error uploading file' 
        });
      }
      
      // Check which field was used for the upload
      const uploadedFile = (req.files && req.files.images) 
        ? req.files.images[0] 
        : (req.files && req.files.image) ? req.files.image[0] : null;
      
      if (!uploadedFile) {
        return res.status(400).json({ 
          success: false,
          message: 'No file uploaded. Please use either "image" or "images" as the field name.' 
        });
      }
      
      // In a production app, you might want to upload to cloud storage (e.g., AWS S3, Google Cloud Storage)
      // and return the public URL
      const imageUrl = `/uploads/meeting-rooms/${uploadedFile.filename}`;
      
      res.json({ 
        success: true,
        url: imageUrl,
        message: 'Image uploaded successfully' 
      });
    } catch (error) {
      console.error('Error processing uploaded file:', error);
      res.status(500).json({ 
        success: false,
        message: error.message || 'Error processing uploaded file' 
      });
    }
  });
});

export default router;
