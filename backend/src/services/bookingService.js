import { BookingModel } from '../models/bookingModel.js';
import { BookingAttachmentModel } from '../models/bookingAttachmentModel.js';
import { ProviderModel } from '../models/providerModel.js';
import { ProviderServiceModel } from '../models/providerServiceModel.js';
import { UserModel } from '../models/userModel.js';
import { NotificationService } from './notificationService.js';
import { BOOKING_STATUS, PROVIDER_STATUS, NOTIFICATION_TYPES } from '../utils/constants.js';

export const BookingService = {
  createBooking: async (customerId, bookingData) => {
    const {
      provider_id,
      provider_service_id = null,
      issue_description,
      service_address,
      building_number = '',
      city = '',
      district = '',
      scheduled_date,
      scheduled_start,
      scheduled_end = null,
      customer_note = '',
      attachments = [], // Array of file_path strings or { file_path, file_type, file_size }
      update_profile_address = true,
    } = bookingData;

    // 1. Verify provider exists and is APPROVED
    const provider = await ProviderModel.findById(provider_id);
    if (!provider) {
      const err = new Error('Service provider not found.');
      err.statusCode = 404;
      throw err;
    }

    if (provider.verification_status !== PROVIDER_STATUS.APPROVED) {
      const err = new Error('This provider is not currently approved to accept new bookings.');
      err.statusCode = 400;
      throw err;
    }

    // 2. Prevent booking oneself
    if (provider.user_id === customerId) {
      const err = new Error('You cannot hire yourself or create a service booking for your own provider profile.');
      err.statusCode = 400;
      throw err;
    }

    // 3. Prevent duplicate active booking with the same provider
    const activeBooking = await BookingModel.findActiveByCustomerAndProvider(customerId, provider_id);
    if (activeBooking) {
      const err = new Error(
        `You already have an active booking (${activeBooking.status}) with ${provider.full_name || 'this provider'}. Please wait until your current service request is completed or cancelled before booking again.`
      );
      err.statusCode = 400;
      throw err;
    }

    // 4. Check service pricing if selected
    let estimated_price = null;
    if (provider_service_id) {
      const service = await ProviderServiceModel.findById(provider_service_id);
      if (service) {
        estimated_price = service.starting_price;
      }
    }

    // 5. Create booking
    const booking = await BookingModel.create({
      customer_id: customerId,
      provider_id,
      provider_service_id,
      issue_description,
      service_address,
      building_number,
      city,
      district,
      scheduled_date,
      scheduled_start,
      scheduled_end,
      status: BOOKING_STATUS.PENDING,
      estimated_price,
      customer_note,
    });

    // 6. Update user's profile location to keep it flexible when moving/migrating
    if (update_profile_address && (service_address || city || district || building_number)) {
      try {
        const profileUpdate = {};
        if (service_address) profileUpdate.address = service_address;
        if (building_number !== undefined) profileUpdate.building_number = building_number;
        if (city) profileUpdate.city = city;
        if (district) profileUpdate.district = district;
        await UserModel.update(customerId, profileUpdate);
      } catch (profileErr) {
        console.warn('Could not auto-update user profile address on booking:', profileErr.message);
      }
    }

    // 7. Notify provider safely
    try {
      await NotificationService.createNotification({
        user_id: provider.user_id,
        type: NOTIFICATION_TYPES.BOOKING_REQUEST,
        title: 'New Service Booking Request',
        message: `You have received a new booking request for ${scheduled_date} at ${scheduled_start}.`,
        reference_type: 'booking',
        reference_id: booking.id,
      });
    } catch (notifErr) {
      console.warn('Could not dispatch booking notification:', notifErr.message);
    }

    try {
      const fullBooking = await BookingModel.findById(booking.id);
      return fullBooking || booking;
    } catch (fetchErr) {
      return booking;
    }
  },

  getBookingDetails: async (bookingId, userId, userRole) => {
    const booking = await BookingModel.findById(bookingId);
    if (!booking) {
      const err = new Error('Booking not found.');
      err.statusCode = 404;
      throw err;
    }

    // Authorization check: Customer, Provider owner, or Admin
    const provider = await ProviderModel.findById(booking.provider_id);
    const isCustomer = booking.customer_id === userId;
    const isProviderOwner = provider && provider.user_id === userId;
    const isAdmin = userRole === 'admin';

    if (!isCustomer && !isProviderOwner && !isAdmin) {
      const err = new Error('You do not have permission to view this booking.');
      err.statusCode = 403;
      throw err;
    }

    return booking;
  },

  getCustomerBookings: async (customerId, options) => {
    return BookingModel.findByCustomerId(customerId, options);
  },

  getProviderBookings: async (userId, options) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) {
      const err = new Error('Provider profile not found.');
      err.statusCode = 404;
      throw err;
    }
    return BookingModel.findByProviderId(provider.id, options);
  },

  updateBookingStatus: async (bookingId, userId, newStatus, { provider_note, final_price } = {}) => {
    const booking = await BookingModel.findById(bookingId);
    if (!booking) {
      const err = new Error('Booking not found.');
      err.statusCode = 404;
      throw err;
    }

    const provider = await ProviderModel.findById(booking.provider_id);
    if (!provider || provider.user_id !== userId) {
      const err = new Error('Only the assigned provider can update this booking status.');
      err.statusCode = 403;
      throw err;
    }

    // Status Transition State Machine Rules
    const current = booking.status;
    const validTransitions = {
      [BOOKING_STATUS.PENDING]: [BOOKING_STATUS.ACCEPTED, BOOKING_STATUS.REJECTED, BOOKING_STATUS.CANCELLED],
      [BOOKING_STATUS.ACCEPTED]: [BOOKING_STATUS.IN_PROGRESS, BOOKING_STATUS.CANCELLED],
      [BOOKING_STATUS.IN_PROGRESS]: [BOOKING_STATUS.COMPLETED, BOOKING_STATUS.CANCELLED],
      [BOOKING_STATUS.COMPLETED]: [],
      [BOOKING_STATUS.REJECTED]: [],
      [BOOKING_STATUS.CANCELLED]: [],
    };

    if (!validTransitions[current] || !validTransitions[current].includes(newStatus)) {
      const err = new Error(`Cannot transition booking status from "${current}" to "${newStatus}".`);
      err.statusCode = 400;
      throw err;
    }

    const updateFields = { status: newStatus };
    if (provider_note !== undefined) updateFields.provider_note = provider_note;
    if (final_price !== undefined) updateFields.final_price = parseFloat(final_price);
    if (newStatus === BOOKING_STATUS.COMPLETED) {
      updateFields.completed_at = new Date().toISOString();
      if (final_price === undefined && booking.estimated_price) {
        updateFields.final_price = booking.estimated_price;
      }
    }

    const updated = await BookingModel.update(bookingId, updateFields);

    // Notify customer
    let notifTitle = `Booking ${newStatus.toUpperCase()}`;
    let notifMessage = `Your booking status has been updated to ${newStatus}.`;
    if (newStatus === BOOKING_STATUS.ACCEPTED) {
      notifTitle = 'Booking Confirmed';
      notifMessage = 'The provider has accepted your booking request!';
    } else if (newStatus === BOOKING_STATUS.COMPLETED) {
      notifTitle = 'Job Completed';
      notifMessage = 'Your service has been marked as completed. Please leave a review!';
    } else if (newStatus === BOOKING_STATUS.REJECTED) {
      notifTitle = 'Booking Declined';
      notifMessage = `The provider was unable to accept your request. Note: ${provider_note || 'None'}`;
    }

    try {
      await NotificationService.createNotification({
        user_id: booking.customer_id,
        type: `booking_${newStatus}`,
        title: notifTitle,
        message: notifMessage,
        reference_type: 'booking',
        reference_id: bookingId,
      });
    } catch (notifErr) {
      console.warn('Booking status notification error:', notifErr.message);
    }

    // Synchronize provider completed_jobs in provider_profiles
    if (booking.provider_id) {
      try {
        await ProviderModel.syncCompletedJobs(booking.provider_id);
      } catch (syncErr) {
        console.warn('Sync completed jobs after status change note:', syncErr.message);
      }
    }

    return BookingModel.findById(bookingId);
  },

  cancelBooking: async (bookingId, userId, reason = '') => {
    const booking = await BookingModel.findById(bookingId);
    if (!booking) {
      const err = new Error('Booking not found.');
      err.statusCode = 404;
      throw err;
    }

    const provider = await ProviderModel.findById(booking.provider_id);
    const isCustomer = booking.customer_id === userId;
    const isProvider = provider && provider.user_id === userId;

    if (!isCustomer && !isProvider) {
      const err = new Error('Unauthorized to cancel this booking.');
      err.statusCode = 403;
      throw err;
    }

    if (booking.status === BOOKING_STATUS.COMPLETED || booking.status === BOOKING_STATUS.CANCELLED) {
      const err = new Error(`Cannot cancel a booking that is already ${booking.status}.`);
      err.statusCode = 400;
      throw err;
    }

    const note = isCustomer ? `Cancelled by customer: ${reason}` : `Cancelled by provider: ${reason}`;
    await BookingModel.update(bookingId, {
      status: BOOKING_STATUS.CANCELLED,
      customer_note: isCustomer ? (booking.customer_note ? `${booking.customer_note}\n${note}` : note) : booking.customer_note,
      provider_note: isProvider ? (booking.provider_note ? `${booking.provider_note}\n${note}` : note) : booking.provider_note,
    });

    // Notify other party
    try {
      const targetUserId = isCustomer ? provider.user_id : booking.customer_id;
      await NotificationService.createNotification({
        user_id: targetUserId,
        type: NOTIFICATION_TYPES.BOOKING_CANCELLED,
        title: 'Booking Cancelled',
        message: note,
        reference_type: 'booking',
        reference_id: bookingId,
      });
    } catch (notifErr) {
      console.warn('Booking cancel notification error:', notifErr.message);
    }

    return BookingModel.findById(bookingId);
  },

  addAttachment: async (bookingId, userId, attachmentData) => {
    const booking = await BookingModel.findById(bookingId);
    if (!booking) {
      const err = new Error('Booking not found.');
      err.statusCode = 404;
      throw err;
    }

    if (booking.customer_id !== userId) {
      const err = new Error('Only the customer who created this booking can add attachments.');
      err.statusCode = 403;
      throw err;
    }

    return BookingAttachmentModel.create({
      booking_id: bookingId,
      file_path: attachmentData.file_path,
      file_type: attachmentData.file_type || 'image/jpeg',
      file_size: attachmentData.file_size || 0,
    });
  },

  checkActiveBookingWithProvider: async (customerId, providerId) => {
    const active = await BookingModel.findActiveByCustomerAndProvider(customerId, providerId);
    return {
      hasActiveBooking: !!active,
      activeBooking: active,
    };
  },
};
