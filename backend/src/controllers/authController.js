import { AuthService } from '../services/authService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

export const AuthController = wrap({
  register: async (req, res) =>
    sendCreated(res, await AuthService.register(req.body), 'Registration successful! Welcome to SewaSathi.'),

  login: async (req, res) =>
    sendSuccess(res, await AuthService.login(req.body), 'Logged in successfully.'),

  getMe: async (req, res) =>
    sendSuccess(res, await AuthService.getMe(req.user.id), 'User details retrieved.'),

  updatePassword: async (req, res) => {
    await AuthService.updatePassword(req.user.id, req.body);
    return sendSuccess(res, null, 'Password changed successfully.');
  },

  checkSession: async (req, res) => {
    if (!req.user) {
      return sendSuccess(res, { session_active: false, user: null, message: 'No active session found.' });
    }
    const { user, provider } = await AuthService.getMe(req.user.id);
    return sendSuccess(res, {
      session_active: true,
      user,
      provider,
      expires_in: '24h',
      session_duration_seconds: 86400,
    }, 'Active 24-hour session confirmed.');
  },

  logout: (req, res) => sendSuccess(res, null, 'Logged out successfully.'),
});
