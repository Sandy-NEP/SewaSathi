import { AvailabilityService } from '../services/availabilityService.js';
import { sendSuccess } from '../utils/response.js';

export const AvailabilityController = {
  getMyAvailability: async (req, res, next) => {
    try {
      const schedule = await AvailabilityService.getMyAvailability(req.user.id);
      return sendSuccess(res, schedule, 'Availability schedule retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getProviderAvailability: async (req, res, next) => {
    try {
      const schedule = await AvailabilityService.getProviderAvailability(req.params.providerId);
      return sendSuccess(res, schedule, 'Provider availability retrieved.');
    } catch (error) {
      next(error);
    }
  },

  updateAvailability: async (req, res, next) => {
    try {
      const schedule = await AvailabilityService.updateAvailability(req.user.id, req.body.schedule || req.body);
      return sendSuccess(res, schedule, 'Availability schedule updated successfully.');
    } catch (error) {
      next(error);
    }
  },
};
