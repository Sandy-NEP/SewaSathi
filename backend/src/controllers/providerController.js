import { ProviderService } from '../services/providerService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

const toNumber = (value, fallback = null) =>
  value === undefined || value === '' ? fallback : Number(value);

export const ProviderController = wrap({
  apply: async (req, res) =>
    sendCreated(res, await ProviderService.apply(req.user.id, req.body), 'Provider application submitted successfully! It is now under review.'),

  getMyProfile: async (req, res) =>
    sendSuccess(res, await ProviderService.getMyProfile(req.user.id), 'Provider profile retrieved.'),

  updateMyProfile: async (req, res) =>
    sendSuccess(res, await ProviderService.updateMyProfile(req.user.id, req.body), 'Provider profile updated successfully.'),

  searchProviders: async (req, res) => {
    const query = req.query;
    const result = await ProviderService.searchProviders({
      ...query,
      min_rating: toNumber(query.min_rating, 0),
      min_price: toNumber(query.min_price),
      max_price: toNumber(query.max_price),
      day_of_week: toNumber(query.day_of_week),
      page: toNumber(query.page, 1),
      limit: toNumber(query.limit, 12),
      status: 'approved',
      exclude_user_id: req.user?.id || null,
    });
    return sendSuccess(res, result, 'Providers retrieved successfully.');
  },

  getProviderById: async (req, res) =>
    sendSuccess(res, await ProviderService.getPublicProfile(req.params.id), 'Provider profile retrieved.'),

  getProviderStats: async (req, res) =>
    sendSuccess(res, await ProviderService.getProviderStats(req.params.id), 'Provider stats retrieved.'),
});
