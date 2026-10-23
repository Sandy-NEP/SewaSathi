/**
 * Standard API response helper functions
 */

export const httpError = (message, statusCode = 500) =>
  Object.assign(new Error(message), { statusCode });

export const sendSuccess = (res, data = {}, message = 'Success', statusCode = 200) => {
  return res.status(statusCode).json({
    success: true,
    message,
    data,
  });
};

export const sendCreated = (res, data = {}, message = 'Created successfully') => {
  return sendSuccess(res, data, message, 201);
};

export const sendError = (res, message = 'Internal Server Error', statusCode = 500, errors = []) => {
  return res.status(statusCode).json({
    success: false,
    message,
    errors: Array.isArray(errors) ? errors : [errors],
  });
};

export const sendBadRequest = (res, message = 'Bad Request', errors = []) => {
  return sendError(res, message, 400, errors);
};

export const sendUnauthorized = (res, message = 'Unauthorized access') => {
  return sendError(res, message, 401);
};

export const sendForbidden = (res, message = 'Forbidden: insufficient permissions') => {
  return sendError(res, message, 403);
};

export const sendNotFound = (res, message = 'Resource not found') => {
  return sendError(res, message, 404);
};

export const sendConflict = (res, message = 'Resource conflict or duplicate entry') => {
  return sendError(res, message, 409);
};
