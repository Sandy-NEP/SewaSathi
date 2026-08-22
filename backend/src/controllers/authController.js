import { AuthService } from '../services/authService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';

export const AuthController = {
  register: async (req, res, next) => {
    try {
      const result = await AuthService.register(req.body);
      return sendCreated(res, result, 'Registration successful! Welcome to SewaSathi.');
    } catch (error) {
      next(error);
    }
  },

  login: async (req, res, next) => {
    try {
      const result = await AuthService.login(req.body);
      return sendSuccess(res, result, 'Logged in successfully.');
    } catch (error) {
      next(error);
    }
  },

  getMe: async (req, res, next) => {
    try {
      const result = await AuthService.getMe(req.user.id);
      return sendSuccess(res, result, 'User details retrieved.');
    } catch (error) {
      next(error);
    }
  },

  updatePassword: async (req, res, next) => {
    try {
      await AuthService.updatePassword(req.user.id, req.body);
      return sendSuccess(res, null, 'Password changed successfully.');
    } catch (error) {
      next(error);
    }
  },

  checkSession: async (req, res, next) => {
    try {
      if (!req.user) {
        return sendSuccess(res, { session_active: false, user: null, message: 'No active session found.' });
      }
      const result = await AuthService.getMe(req.user.id);
      return sendSuccess(
        res,
        {
          session_active: true,
          user: result.user,
          provider: result.provider,
          expires_in: '24h',
          session_duration_seconds: 86400,
        },
        'Active 24-hour session confirmed.'
      );
    } catch (error) {
      next(error);
    }
  },

  logout: async (req, res, next) => {
    try {
      return sendSuccess(res, null, 'Logged out successfully.');
    } catch (error) {
      next(error);
    }
  },
};
