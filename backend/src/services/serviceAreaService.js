import { ServiceAreaModel } from '../models/serviceAreaModel.js';
import { ProviderModel } from '../models/providerModel.js';

export const ServiceAreaService = {
  getMyServiceAreas: async (userId) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) return [];
    return ServiceAreaModel.findByProviderId(provider.id);
  },

  getProviderServiceAreas: async (providerId) => {
    return ServiceAreaModel.findByProviderId(providerId);
  },

  updateServiceAreas: async (userId, areasList) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) {
      const err = new Error('Provider profile not found.');
      err.statusCode = 404;
      throw err;
    }
    return ServiceAreaModel.replaceForProvider(provider.id, areasList);
  },
};
