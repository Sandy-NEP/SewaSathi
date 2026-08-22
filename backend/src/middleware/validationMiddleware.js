import { validationResult } from 'express-validator';
import { sendBadRequest } from '../utils/response.js';

export const validateRequest = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const formattedErrors = errors.array().map((err) => ({
      field: err.path || err.param,
      message: err.msg,
      value: err.value,
    }));
    return sendBadRequest(res, 'Validation failed. Please check the input fields.', formattedErrors);
  }
  next();
};
