import { ReviewService } from '../services/reviewService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';

export const ReviewController = {
  createReview: async (req, res, next) => {
    try {
      const review = await ReviewService.createReview(req.user.id, req.body);
      return sendCreated(res, review, 'Thank you! Your review has been submitted.');
    } catch (error) {
      next(error);
    }
  },

  getProviderReviews: async (req, res, next) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      const result = await ReviewService.getProviderReviews(req.params.providerId, {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Provider reviews retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getMyReviews: async (req, res, next) => {
    try {
      const { page = 1, limit = 10 } = req.query;
      const result = await ReviewService.getMyReviews(req.user.id, {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'My reviews retrieved.');
    } catch (error) {
      next(error);
    }
  },

  updateReview: async (req, res, next) => {
    try {
      const updated = await ReviewService.updateReview(req.params.id, req.user.id, req.body);
      return sendSuccess(res, updated, 'Review updated successfully.');
    } catch (error) {
      next(error);
    }
  },
};
