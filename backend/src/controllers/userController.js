import { UserService } from '../services/userService.js';
import { sendSuccess } from '../utils/response.js';

export const UserController = {
  getProfile: async (req, res, next) => {
    try {
      const user = await UserService.getProfile(req.user.id);
      return sendSuccess(res, user, 'Profile retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  updateProfile: async (req, res, next) => {
    try {
      const user = await UserService.updateProfile(req.user.id, req.body);
      return sendSuccess(res, user, 'Profile updated successfully.');
    } catch (error) {
      next(error);
    }
  },
};
