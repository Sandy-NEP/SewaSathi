import { ServiceService } from '../services/serviceService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

export const ServiceController = wrap({
  getCategories: async (req, res) =>
    sendSuccess(res, await ServiceService.getCategories({ is_active: true }), 'Service categories retrieved.'),

  getAllCategoriesAdmin: async (req, res) =>
    sendSuccess(res, await ServiceService.getCategories(), 'All service categories retrieved.'),

  getMyServices: async (req, res) =>
    sendSuccess(res, await ServiceService.getMyServices(req.user.id), 'My services retrieved.'),

  getProviderServices: async (req, res) =>
    sendSuccess(res, await ServiceService.getProviderServices(req.params.providerId), 'Provider services retrieved.'),

  createService: async (req, res) =>
    sendCreated(res, await ServiceService.createService(req.user.id, req.body), 'Service offering created successfully.'),

  updateService: async (req, res) =>
    sendSuccess(res, await ServiceService.updateService(req.user.id, req.params.id, req.body), 'Service updated successfully.'),

  deleteService: async (req, res) =>
    sendSuccess(res, await ServiceService.deleteService(req.user.id, req.params.id), 'Service deleted successfully.'),
});
