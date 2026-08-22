import { sendForbidden } from '../utils/response.js';
import { ROLES } from '../utils/constants.js';

export const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== ROLES.ADMIN) {
    return sendForbidden(res, 'Administrator access required.');
  }
  next();
};
