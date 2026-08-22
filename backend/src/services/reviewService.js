import { ReviewModel } from '../models/reviewModel.js';
import { BookingModel } from '../models/bookingModel.js';
import { ProviderModel } from '../models/providerModel.js';
import { NotificationService } from './notificationService.js';
import { BOOKING_STATUS, NOTIFICATION_TYPES } from '../utils/constants.js';

export const ReviewService = {
  createReview: async (customerId, { booking_id, rating, comment = '' }) => {
    // 1. Validate rating
    const numRating = parseInt(rating, 10);
    if (isNaN(numRating) || numRating < 1 || numRating > 5) {
      const err = new Error('Rating must be an integer between 1 and 5.');
      err.statusCode = 400;
      throw err;
    }

    // 2. Fetch booking
    const booking = await BookingModel.findById(booking_id);
    if (!booking) {
      const err = new Error('Booking not found.');
      err.statusCode = 404;
      throw err;
    }

    // 3. Verify customer owns this booking
    if (booking.customer_id !== customerId) {
      const err = new Error('You can only review bookings that you created.');
      err.statusCode = 403;
      throw err;
    }

    // 4. Verify booking is COMPLETED
    if (booking.status !== BOOKING_STATUS.COMPLETED) {
      const err = new Error(`Reviews can only be submitted after a service has been completed (Current status: ${booking.status}).`);
      err.statusCode = 400;
      throw err;
    }

    // 5. Verify no existing review
    const existing = await ReviewModel.findByBookingId(booking_id);
    if (existing) {
      const err = new Error('A review has already been submitted for this booking.');
      err.statusCode = 409;
      throw err;
    }

    // 6. Create review
    const review = await ReviewModel.create({
      booking_id,
      customer_id: customerId,
      provider_id: booking.provider_id,
      rating: numRating,
      comment,
    });

    // 7. Notify provider of review
    const provider = await ProviderModel.findById(booking.provider_id);
    if (provider) {
      await NotificationService.createNotification({
        user_id: provider.user_id,
        type: NOTIFICATION_TYPES.REVIEW_SUBMITTED,
        title: 'New Customer Review Received',
        message: `A customer has given you a ${numRating}-star rating for your service.`,
        reference_type: 'review',
        reference_id: review.id,
      });
    }

    const createdReview = await ReviewModel.findById(review.id);
    return createdReview || review;
  },

  getProviderReviews: async (providerId, options) => {
    return ReviewModel.findByProviderId(providerId, options);
  },

  getMyReviews: async (customerId, options) => {
    return ReviewModel.findByCustomerId(customerId, options);
  },

  updateReview: async (reviewId, customerId, { rating, comment }) => {
    const review = await ReviewModel.findById(reviewId);
    if (!review) {
      const err = new Error('Review not found.');
      err.statusCode = 404;
      throw err;
    }

    if (review.customer_id !== customerId) {
      const err = new Error('You do not have permission to update this review.');
      err.statusCode = 403;
      throw err;
    }

    const updateFields = {};
    if (rating !== undefined) {
      const numRating = parseInt(rating, 10);
      if (isNaN(numRating) || numRating < 1 || numRating > 5) {
        const err = new Error('Rating must be an integer between 1 and 5.');
        err.statusCode = 400;
        throw err;
      }
      updateFields.rating = numRating;
    }
    if (comment !== undefined) updateFields.comment = comment;

    return ReviewModel.update(reviewId, updateFields);
  },
};
