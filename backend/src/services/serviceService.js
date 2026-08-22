import { ServiceCategoryModel } from '../models/serviceCategoryModel.js';
import { ProviderServiceModel } from '../models/providerServiceModel.js';
import { ProviderModel } from '../models/providerModel.js';

export const ServiceService = {
  getCategories: async (options) => {
    return ServiceCategoryModel.findAll(options);
  },

  getCategoryBySlug: async (slug) => {
    const category = await ServiceCategoryModel.findBySlug(slug);
    if (!category) {
      const err = new Error('Category not found.');
      err.statusCode = 404;
      throw err;
    }
    return category;
  },

  getMyServices: async (userId) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) return [];
    return ProviderServiceModel.findByProviderId(provider.id);
  },

  getProviderServices: async (providerId) => {
    return ProviderServiceModel.findByProviderId(providerId, { activeOnly: true });
  },

  createService: async (userId, serviceData) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) {
      const err = new Error('Provider account not found. Please apply to become a provider first.');
      err.statusCode = 403;
      throw err;
    }

    const { category_id, title, description = '', starting_price = 0, pricing_type = 'starting_from', is_active = true } = serviceData;

    // Verify category exists
    const category = await ServiceCategoryModel.findById(category_id);
    if (!category) {
      const err = new Error('Invalid service category.');
      err.statusCode = 400;
      throw err;
    }

    return ProviderServiceModel.create({
      provider_id: provider.id,
      category_id,
      title,
      description,
      starting_price,
      pricing_type,
      is_active,
    });
  },

  updateService: async (userId, serviceId, updateData) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) {
      const err = new Error('Unauthorized.');
      err.statusCode = 403;
      throw err;
    }

    const service = await ProviderServiceModel.findById(serviceId);
    if (!service) {
      const err = new Error('Service not found.');
      err.statusCode = 404;
      throw err;
    }

    // Enforce ownership: only the owner of the provider profile can edit this service
    if (service.provider_id !== provider.id) {
      const err = new Error('You do not have permission to modify this service.');
      err.statusCode = 403;
      throw err;
    }

    const allowed = ['title', 'description', 'starting_price', 'pricing_type', 'is_active', 'category_id'];
    const filtered = {};
    for (const key of allowed) {
      if (updateData[key] !== undefined) {
        filtered[key] = updateData[key];
      }
    }

    return ProviderServiceModel.update(serviceId, filtered);
  },

  deleteService: async (userId, serviceId) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) {
      const err = new Error('Unauthorized.');
      err.statusCode = 403;
      throw err;
    }

    const service = await ProviderServiceModel.findById(serviceId);
    if (!service) {
      const err = new Error('Service not found.');
      err.statusCode = 404;
      throw err;
    }

    if (service.provider_id !== provider.id) {
      const err = new Error('You do not have permission to delete this service.');
      err.statusCode = 403;
      throw err;
    }

    return ProviderServiceModel.delete(serviceId);
  },
};
