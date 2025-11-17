import jwt from 'jsonwebtoken';
import asyncHandler from 'express-async-handler';
import User from '../models/User.js';

// Protect routes
export const protect = asyncHandler(async (req, res, next) => {
  let token;

  // Get token from header
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Get user from the token
      req.user = await User.findById(decoded.id).select('-password');

      next();
    } catch (error) {
      console.error(error);
      if (error.name === 'TokenExpiredError') {
        res.status(401);
        return next({ message: 'Not authorized, token expired', code: 'TOKEN_EXPIRED', statusCode: 401 });
      }
      res.status(401);
      return next({ message: 'Not authorized, token failed', code: 'TOKEN_INVALID', statusCode: 401 });
    }
  }

  if (!token) {
    res.status(401);
    return next({ message: 'Not authorized, no token', code: 'NO_TOKEN', statusCode: 401 });
  }
});

// Admin middleware
export const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') {
    next();
  } else {
    res.status(403);
    throw new Error('Not authorized as an admin');
  }
};

export default { protect, admin };
