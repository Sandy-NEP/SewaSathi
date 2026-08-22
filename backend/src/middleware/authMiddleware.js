import { verifyToken } from '../utils/jwt.js';
import { UserModel } from '../models/userModel.js';
import { sendUnauthorized } from '../utils/response.js';

export const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return sendUnauthorized(res, 'Authentication required. No token provided.');
    }

    const token = authHeader.split(' ')[1];
    const decoded = verifyToken(token);

    if (!decoded || !decoded.id) {
      return sendUnauthorized(res, 'Invalid or expired authentication token.');
    }

    const user = await UserModel.findById(decoded.id);
    if (!user) {
      return sendUnauthorized(res, 'User account not found or deactivated.');
    }

    // Attach user without password fields
    const { password, password_hash, ...safeUser } = user;
    req.user = safeUser;
    next();
  } catch (error) {
    return sendUnauthorized(res, 'Authentication failed: ' + error.message);
  }
};

export const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = verifyToken(token);
      if (decoded && decoded.id) {
        const user = await UserModel.findById(decoded.id);
        if (user) {
          const { password, password_hash, ...safeUser } = user;
          req.user = safeUser;
        }
      }
    }
  } catch (err) {
    // Ignore error in optional authentication
  }
  next();
};
