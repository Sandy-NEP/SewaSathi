import { ProviderService } from '../services/providerService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';

export const ProviderController = {
  apply: async (req, res, next) => {
    try {
      const provider = await ProviderService.apply(req.user.id, req.body);
      return sendCreated(res, provider, 'Provider application submitted successfully! It is now under review.');
    } catch (error) {
      next(error);
    }
  },

  getMyProfile: async (req, res, next) => {
    try {
      const profile = await ProviderService.getMyProfile(req.user.id);
      return sendSuccess(res, profile, 'Provider profile retrieved.');
    } catch (error) {
      next(error);
    }
  },

  updateMyProfile: async (req, res, next) => {
    try {
      const updated = await ProviderService.updateMyProfile(req.user.id, req.body);
      return sendSuccess(res, updated, 'Provider profile updated successfully.');
    } catch (error) {
      next(error);
    }
  },

  searchProviders: async (req, res, next) => {
    try {
      const {
        search,
        category_id,
        category_slug,
        city,
        district,
        min_rating,
        min_price,
        max_price,
        pricing_type,
        day_of_week,
        sort_by,
        page = 1,
        limit = 12,
      } = req.query;

      const result = await ProviderService.searchProviders({
        search,
        category_id,
        category_slug,
        city,
        district,
        min_rating: min_rating ? parseFloat(min_rating) : 0,
        min_price: min_price ? parseFloat(min_price) : null,
        max_price: max_price ? parseFloat(max_price) : null,
        pricing_type,
        day_of_week: day_of_week !== undefined && day_of_week !== '' ? parseInt(day_of_week, 10) : null,
        sort_by,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
        status: 'approved',
        exclude_user_id: req.user?.id || null,
      });

      return sendSuccess(res, result, 'Providers retrieved successfully.');
    } catch (error) {
      next(error);
    }
  },

  getProviderById: async (req, res, next) => {
    try {
      const provider = await ProviderService.getPublicProfile(req.params.id);
      return sendSuccess(res, provider, 'Provider profile retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getProviderStats: async (req, res, next) => {
    try {
      const stats = await ProviderService.getProviderStats(req.params.id);
      return sendSuccess(res, stats, 'Provider stats retrieved.');
    } catch (error) {
      next(error);
    }
  },
};
