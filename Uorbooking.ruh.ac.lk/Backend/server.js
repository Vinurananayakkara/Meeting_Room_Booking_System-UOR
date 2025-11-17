import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import helmet from 'helmet';
import morgan from 'morgan';
import { createServer } from 'http';
import { Server } from 'socket.io';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import connectDB from './config/database.js';
import authRoutes from './routes/auth.routes.js';
import userRoutes from './routes/user.routes.js';
import hotelRoutes from './routes/hotel.routes.js';
import roomRoutes from './routes/room.routes.js';
import reservationRoutes from './routes/reservation.routes.js';
import reviewRoutes from './routes/review.routes.js';
import dashboardRoutes from './routes/dashboard.routes.js';
// import paymentRoutes from './routes/payment.routes.js'; // Removed - not needed for meeting room system
import meetingRoomRoutes from './routes/meetingRooms.js';
import { errorHandler } from './middleware/errorHandler.js';

// ES module fix for __dirname
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load environment variables
dotenv.config();

// Initialize Express app
const app = express();
const httpServer = createServer(app);

// Create uploads directory if it doesn't exist
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Helpers to normalize and expand allowed origins
const normalizeOrigin = (origin) => origin?.replace(/\/$/, '');
const expandOriginVariants = (origin) => {
  const variants = [];
  const normalized = normalizeOrigin(origin);
  if (!normalized) return variants;
  variants.push(normalized);
  if (normalized.startsWith('https://')) {
    variants.push(normalized.replace('https://', 'http://'));
  } else if (normalized.startsWith('http://')) {
    variants.push(normalized.replace('http://', 'https://'));
  }
  return variants;
};

const rawOrigins = (process.env.FRONTEND_URL || 'http://Uorbooking.ruh.ac.lk')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOriginsSet = new Set();
rawOrigins.forEach((origin) => {
  expandOriginVariants(origin).forEach((variant) => allowedOriginsSet.add(variant));
});

const allowedOrigins = allowedOriginsSet.size
  ? Array.from(allowedOriginsSet)
  : ['http://Uorbooking.ruh.ac.lk'];

// Initialize Socket.IO
const io = new Server(httpServer, {
  cors: {
    origin: allowedOrigins,
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    credentials: true
  }
});

// Make io accessible to routes
app.set('io', io);

// Connect to Database
connectDB();

// Middleware
app.use(helmet({
  crossOriginResourcePolicy: { policy: "cross-origin" },
  crossOriginEmbedderPolicy: false
})); // Security headers with CORS-friendly config
app.use(morgan('dev')); // Logging

// CORS configuration - allow multiple origins and HTTP/HTTPS variants
app.use(cors({
  origin: (origin, callback) => {
    // Allow requests with no origin (like mobile apps or curl requests)
    if (!origin) return callback(null, true);
    
    // Normalize origin by removing trailing slash
    const normalizedOrigin = origin.replace(/\/$/, '');
    
    // Check if normalized origin is in allowed list
    if (allowedOrigins.includes(normalizedOrigin)) {
      callback(null, true);
    } else {
      callback(new Error(`Not allowed by CORS: ${normalizedOrigin}`));
    }
  },
  credentials: true
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ limit: '10mb', extended: true }));

// Socket.IO connection handling
io.on('connection', (socket) => {
  console.log('Client connected:', socket.id);

  socket.on('join-room', (userId) => {
    socket.join(`user-${userId}`);
    console.log(`User ${userId} joined their room`);
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Serve static files from the uploads directory with CORS headers
app.use('/uploads', (req, res, next) => {
  res.header('Cross-Origin-Resource-Policy', 'cross-origin');
  res.header('Access-Control-Allow-Origin', '*');
  next();
}, express.static(path.join(__dirname, 'public/uploads')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/hotels', hotelRoutes);
app.use('/api/rooms', roomRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/dashboard', dashboardRoutes);
// app.use('/api/payments', paymentRoutes); // Removed - not needed for meeting room system
app.use('/api/meeting-rooms', meetingRoomRoutes);

// Health check route
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', message: 'Server is running' });
});

// Error handling middleware
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 3000;
httpServer.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
  console.log(`📡 Socket.IO server ready for real-time updates`);
});

export { io };
