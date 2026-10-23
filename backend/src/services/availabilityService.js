import { AvailabilityModel } from '../models/availabilityModel.js';
import { httpError } from '../utils/response.js';
import { ProviderModel } from '../models/providerModel.js';

export const AvailabilityService = {
  getMyAvailability: async (userId) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) return [];
    return AvailabilityModel.findByProviderId(provider.id);
  },

  getProviderAvailability: async (providerId) => {
    return AvailabilityModel.findByProviderId(providerId);
  },

  updateAvailability: async (userId, scheduleList) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) {
      throw httpError('Provider profile not found.', 404);
    }
    return AvailabilityModel.upsertSchedule(provider.id, scheduleList);
  },
};
