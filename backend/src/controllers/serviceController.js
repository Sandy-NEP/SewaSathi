import { ServiceService } from '../services/serviceService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';

export const ServiceController = {
  getCategories: async (req, res, next) => {
    try {
      const categories = await ServiceService.getCategories({ is_active: true });
      return sendSuccess(res, categories, 'Service categories retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getAllCategoriesAdmin: async (req, res, next) => {
    try {
      const categories = await ServiceService.getCategories();
      return sendSuccess(res, categories, 'All service categories retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getMyServices: async (req, res, next) => {
    try {
      const services = await ServiceService.getMyServices(req.user.id);
      return sendSuccess(res, services, 'My services retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getProviderServices: async (req, res, next) => {
    try {
      const services = await ServiceService.getProviderServices(req.params.providerId);
      return sendSuccess(res, services, 'Provider services retrieved.');
    } catch (error) {
      next(error);
    }
  },

  createService: async (req, res, next) => {
    try {
      const service = await ServiceService.createService(req.user.id, req.body);
      return sendCreated(res, service, 'Service offering created successfully.');
    } catch (error) {
      next(error);
    }
  },

  updateService: async (req, res, next) => {
    try {
      const service = await ServiceService.updateService(req.user.id, req.params.id, req.body);
      return sendSuccess(res, service, 'Service updated successfully.');
    } catch (error) {
      next(error);
    }
  },

  deleteService: async (req, res, next) => {
    try {
      const deleted = await ServiceService.deleteService(req.user.id, req.params.id);
      return sendSuccess(res, deleted, 'Service deleted successfully.');
    } catch (error) {
      next(error);
    }
  },
};
