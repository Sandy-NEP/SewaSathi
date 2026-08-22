import { BookingService } from '../services/bookingService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';

export const BookingController = {
  createBooking: async (req, res, next) => {
    try {
      const booking = await BookingService.createBooking(req.user.id, req.body);
      return sendCreated(res, booking, 'Booking request created successfully!');
    } catch (error) {
      next(error);
    }
  },

  getBookingById: async (req, res, next) => {
    try {
      const booking = await BookingService.getBookingDetails(req.params.id, req.user.id, req.user.role);
      return sendSuccess(res, booking, 'Booking details retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getMyCustomerBookings: async (req, res, next) => {
    try {
      const { status, page = 1, limit = 10 } = req.query;
      const result = await BookingService.getCustomerBookings(req.user.id, {
        status,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Customer bookings retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getMyProviderBookings: async (req, res, next) => {
    try {
      const { status, page = 1, limit = 10 } = req.query;
      const result = await BookingService.getProviderBookings(req.user.id, {
        status,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Provider bookings retrieved.');
    } catch (error) {
      next(error);
    }
  },

  updateBookingStatus: async (req, res, next) => {
    try {
      const { status, provider_note, final_price } = req.body;
      const booking = await BookingService.updateBookingStatus(req.params.id, req.user.id, status, {
        provider_note,
        final_price,
      });
      return sendSuccess(res, booking, `Booking marked as ${status}.`);
    } catch (error) {
      next(error);
    }
  },

  cancelBooking: async (req, res, next) => {
    try {
      const { reason } = req.body;
      const booking = await BookingService.cancelBooking(req.params.id, req.user.id, reason);
      return sendSuccess(res, booking, 'Booking cancelled successfully.');
    } catch (error) {
      next(error);
    }
  },

  addAttachment: async (req, res, next) => {
    try {
      const attachment = await BookingService.addAttachment(req.params.id, req.user.id, req.body);
      return sendCreated(res, attachment, 'Attachment added to booking.');
    } catch (error) {
      next(error);
    }
  },

  checkActiveBooking: async (req, res, next) => {
    try {
      const result = await BookingService.checkActiveBookingWithProvider(req.user.id, req.params.providerId);
      return sendSuccess(res, result, 'Active booking status checked.');
    } catch (error) {
      next(error);
    }
  },
};
