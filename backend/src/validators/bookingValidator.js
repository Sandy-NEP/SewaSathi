import { body } from 'express-validator';

export const createBookingValidator = [
  body('provider_id').notEmpty().withMessage('Provider ID is required'),
  body('issue_description').trim().notEmpty().withMessage('Issue description is required').isLength({ min: 10 }).withMessage('Please provide at least 10 characters describing the problem'),
  body('service_address').trim().notEmpty().withMessage('Service address is required'),
  body('scheduled_date').notEmpty().withMessage('Scheduled date is required'),
  body('scheduled_start').notEmpty().withMessage('Scheduled start time is required'),
];

export const updateBookingStatusValidator = [
  body('status').notEmpty().withMessage('Status is required').isIn(['accepted', 'rejected', 'cancelled', 'in_progress', 'completed']).withMessage('Invalid booking status'),
];

