import { BookingService } from '../services/bookingService.js';
import { sendSuccess, sendCreated } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

const paging = ({ status, page = 1, limit = 10 }) => ({
  status,
  page: parseInt(page, 10),
  limit: parseInt(limit, 10),
});

export const BookingController = wrap({
  createBooking: async (req, res) =>
    sendCreated(res, await BookingService.createBooking(req.user.id, req.body), 'Booking request created successfully!'),

  getBookingById: async (req, res) =>
    sendSuccess(res, await BookingService.getBookingDetails(req.params.id, req.user.id, req.user.role), 'Booking details retrieved.'),

  getMyCustomerBookings: async (req, res) =>
    sendSuccess(res, await BookingService.getCustomerBookings(req.user.id, paging(req.query)), 'Customer bookings retrieved.'),

  getMyProviderBookings: async (req, res) =>
    sendSuccess(res, await BookingService.getProviderBookings(req.user.id, paging(req.query)), 'Provider bookings retrieved.'),

  updateBookingStatus: async (req, res) => {
    const { status, provider_note, final_price } = req.body;
    const booking = await BookingService.updateBookingStatus(req.params.id, req.user.id, status, {
      provider_note,
      final_price,
    });
    return sendSuccess(res, booking, `Booking marked as ${status}.`);
  },

  cancelBooking: async (req, res) =>
    sendSuccess(res, await BookingService.cancelBooking(req.params.id, req.user.id, req.body.reason), 'Booking cancelled successfully.'),

  addAttachment: async (req, res) =>
    sendCreated(res, await BookingService.addAttachment(req.params.id, req.user.id, req.body), 'Attachment added to booking.'),

  checkActiveBooking: async (req, res) =>
    sendSuccess(res, await BookingService.checkActiveBookingWithProvider(req.user.id, req.params.providerId), 'Active booking status checked.'),
});
