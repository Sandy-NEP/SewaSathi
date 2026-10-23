import { AvailabilityService } from '../services/availabilityService.js';
import { sendSuccess } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

export const AvailabilityController = wrap({
  getMyAvailability: async (req, res) =>
    sendSuccess(res, await AvailabilityService.getMyAvailability(req.user.id), 'Availability schedule retrieved.'),

  getProviderAvailability: async (req, res) =>
    sendSuccess(res, await AvailabilityService.getProviderAvailability(req.params.providerId), 'Provider availability retrieved.'),

  updateAvailability: async (req, res) =>
    sendSuccess(res, await AvailabilityService.updateAvailability(req.user.id, req.body.schedule || req.body), 'Availability schedule updated successfully.'),
});
