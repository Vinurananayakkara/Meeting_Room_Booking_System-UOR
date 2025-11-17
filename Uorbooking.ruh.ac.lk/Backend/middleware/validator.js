import { body, validationResult } from 'express-validator';

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      errors: errors.array()
    });
  }
  next();
};

export const registerValidation = [
  body('username').trim().isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('firstName').trim().notEmpty().withMessage('First name is required'),
  body('lastName').trim().notEmpty().withMessage('Last name is required'),
  body('phone').trim().notEmpty().withMessage('Phone number is required')
];

export const loginValidation = [
  body('email').isEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

export const bookingValidation = [
  body('traineeId').notEmpty().withMessage('Trainee is required'),
  body('trainerId').notEmpty().withMessage('Trainer is required'),
  body('trainingId').notEmpty().withMessage('Training is required'),
  body('bookingDate').isISO8601().withMessage('Valid booking date is required'),
  body('startTime').notEmpty().withMessage('Start time is required'),
  body('duration').isNumeric().withMessage('Duration must be a number')
];
