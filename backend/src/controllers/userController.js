import { UserService } from '../services/userService.js';
import { sendSuccess } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

export const UserController = wrap({
  getProfile: async (req, res) =>
    sendSuccess(res, await UserService.getProfile(req.user.id), 'Profile retrieved successfully.'),

  updateProfile: async (req, res) =>
    sendSuccess(res, await UserService.updateProfile(req.user.id, req.body), 'Profile updated successfully.'),
});
