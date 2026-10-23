import { ServiceCategoryModel } from '../models/serviceCategoryModel.js';
import { httpError } from '../utils/response.js';
import { ProviderServiceModel } from '../models/providerServiceModel.js';
import { ProviderModel } from '../models/providerModel.js';

export const ServiceService = {
  getCategories: async (options) => {
    return ServiceCategoryModel.findAll(options);
  },

  getCategoryBySlug: async (slug) => {
    const category = await ServiceCategoryModel.findBySlug(slug);
    if (!category) {
      throw httpError('Category not found.', 404);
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
      throw httpError('Provider account not found. Please apply to become a provider first.', 403);
    }

    const { category_id, title, description = '', starting_price = 0, pricing_type = 'starting_from', is_active = true } = serviceData;

    // Verify category exists
    const category = await ServiceCategoryModel.findById(category_id);
    if (!category) {
      throw httpError('Invalid service category.', 400);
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
      throw httpError('Unauthorized.', 403);
    }

    const service = await ProviderServiceModel.findById(serviceId);
    if (!service) {
      throw httpError('Service not found.', 404);
    }

    // Enforce ownership: only the owner of the provider profile can edit this service
    if (service.provider_id !== provider.id) {
      throw httpError('You do not have permission to modify this service.', 403);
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
      throw httpError('Unauthorized.', 403);
    }

    const service = await ProviderServiceModel.findById(serviceId);
    if (!service) {
      throw httpError('Service not found.', 404);
    }

    if (service.provider_id !== provider.id) {
      throw httpError('You do not have permission to delete this service.', 403);
    }

    return ProviderServiceModel.delete(serviceId);
  },
};
