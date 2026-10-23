import { ServiceAreaService } from '../services/serviceAreaService.js';
import { sendSuccess } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

export const ServiceAreaController = wrap({
  getMyServiceAreas: async (req, res) =>
    sendSuccess(res, await ServiceAreaService.getMyServiceAreas(req.user.id), 'Service areas retrieved.'),

  getProviderServiceAreas: async (req, res) =>
    sendSuccess(res, await ServiceAreaService.getProviderServiceAreas(req.params.providerId), 'Provider service areas retrieved.'),

  updateServiceAreas: async (req, res) =>
    sendSuccess(res, await ServiceAreaService.updateServiceAreas(req.user.id, req.body.areas || req.body), 'Service areas updated successfully.'),
});
