import { ServiceAreaModel } from '../models/serviceAreaModel.js';
import { httpError } from '../utils/response.js';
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
      throw httpError('Provider profile not found.', 404);
    }
    return ServiceAreaModel.replaceForProvider(provider.id, areasList);
  },
};
