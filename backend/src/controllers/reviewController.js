import { ReviewService } from '../services/reviewService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

const paging = ({ page = 1, limit = 10 }) => ({
  page: parseInt(page, 10),
  limit: parseInt(limit, 10),
});

export const ReviewController = wrap({
  createReview: async (req, res) =>
    sendCreated(res, await ReviewService.createReview(req.user.id, req.body), 'Thank you! Your review has been submitted.'),

  getProviderReviews: async (req, res) =>
    sendSuccess(res, await ReviewService.getProviderReviews(req.params.providerId, paging(req.query)), 'Provider reviews retrieved.'),

  getMyReviews: async (req, res) =>
    sendSuccess(res, await ReviewService.getMyReviews(req.user.id, paging(req.query)), 'My reviews retrieved.'),

  updateReview: async (req, res) =>
    sendSuccess(res, await ReviewService.updateReview(req.params.id, req.user.id, req.body), 'Review updated successfully.'),
});
