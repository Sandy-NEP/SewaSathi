import { ServiceAreaService } from '../services/serviceAreaService.js';
import { sendSuccess } from '../utils/response.js';

export const ServiceAreaController = {
  getMyServiceAreas: async (req, res, next) => {
    try {
      const areas = await ServiceAreaService.getMyServiceAreas(req.user.id);
      return sendSuccess(res, areas, 'Service areas retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getProviderServiceAreas: async (req, res, next) => {
    try {
      const areas = await ServiceAreaService.getProviderServiceAreas(req.params.providerId);
      return sendSuccess(res, areas, 'Provider service areas retrieved.');
    } catch (error) {
      next(error);
    }
  },

  updateServiceAreas: async (req, res, next) => {
    try {
      const areas = await ServiceAreaService.updateServiceAreas(req.user.id, req.body.areas || req.body);
      return sendSuccess(res, areas, 'Service areas updated successfully.');
    } catch (error) {
      next(error);
    }
  },
};
