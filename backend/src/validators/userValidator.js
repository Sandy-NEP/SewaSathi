import { body } from 'express-validator';

export const createReviewValidator = [
  body('booking_id').notEmpty().withMessage('Booking ID is required'),
  body('rating').notEmpty().withMessage('Rating is required').isInt({ min: 1, max: 5 }).withMessage('Rating must be an integer between 1 and 5'),
  body('comment').optional().trim().isLength({ max: 1000 }).withMessage('Comment cannot exceed 1000 characters'),
];

export const applyProviderValidator = [
  body('category_id').notEmpty().withMessage('Please select your primary service category'),
  body('service_title').optional({ checkFalsy: true }).trim().isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters'),
  body('experience_years').optional().isInt({ min: 0, max: 60 }).withMessage('Experience years must be a valid number between 0 and 60'),
  body('starting_price').optional().isFloat({ min: 0 }).withMessage('Starting price must be a non-negative number'),
];

export const createServiceValidator = [
  body('category_id').notEmpty().withMessage('Service category is required'),
  body('title').trim().notEmpty().withMessage('Service title is required').isLength({ min: 3, max: 100 }).withMessage('Title must be between 3 and 100 characters'),
  body('starting_price').notEmpty().withMessage('Starting price is required').isFloat({ min: 0 }).withMessage('Starting price must be a non-negative number'),
  body('pricing_type').optional().isIn(['fixed', 'hourly', 'starting_from', 'negotiable']).withMessage('Invalid pricing type'),
];

export const updateProfileValidator = [
  body('full_name').optional().trim().isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters'),
  body('phone').optional({ checkFalsy: true }).trim().isLength({ min: 7, max: 20 }).withMessage('Please provide a valid phone number'),
];

