import { ProviderModel } from '../models/providerModel.js';
import { ProviderServiceModel } from '../models/providerServiceModel.js';
import { ServiceCategoryModel } from '../models/serviceCategoryModel.js';
import { ServiceAreaModel } from '../models/serviceAreaModel.js';
import { AvailabilityModel } from '../models/availabilityModel.js';
import { ReviewModel } from '../models/reviewModel.js';
import { ProviderDocumentModel } from '../models/providerDocumentModel.js';
import { BookingModel } from '../models/bookingModel.js';
import { NotificationService } from './notificationService.js';
import { PROVIDER_STATUS, NOTIFICATION_TYPES } from '../utils/constants.js';

export const ProviderService = {
  apply: async (userId, applicationData) => {
    // 1. Check if user is already a provider
    const existing = await ProviderModel.findByUserId(userId);
    if (existing) {
      if (existing.verification_status === PROVIDER_STATUS.PENDING) {
        const err = new Error('You already have a pending provider application under review.');
        err.statusCode = 400;
        throw err;
      }
      if (existing.verification_status === PROVIDER_STATUS.APPROVED) {
        const err = new Error('You are already an approved service provider.');
        err.statusCode = 400;
        throw err;
      }
    }

    const {
      bio = '',
      experience_years = 0,
      service_area = '',
      category_id,
      service_title,
      service_description = '',
      starting_price = 500,
      pricing_type = 'starting_from',
      service_areas = [],
      availability = [],
      documents = [], // [{ document_type, file_path }]
    } = applicationData;

    // 2. Create or reset provider profile
    let provider = null;
    if (existing) {
      provider = await ProviderModel.update(existing.id, {
        bio,
        experience_years,
        service_area: service_area || null,
        verification_status: PROVIDER_STATUS.PENDING,
      });
    } else {
      provider = await ProviderModel.create({
        user_id: userId,
        bio,
        experience_years,
        service_area: service_area || null,
        verification_status: PROVIDER_STATUS.PENDING,
      });
    }

    // 3. Create initial provider service if category_id provided
    if (category_id) {
      const category = await ServiceCategoryModel.findById(category_id);
      const title = service_title || (category ? `${category.name} Services` : 'General Service');
      try {
        await ProviderServiceModel.create({
          provider_id: provider.id,
          category_id,
          title,
          description: service_description || bio,
          starting_price: starting_price || 500,
          pricing_type: pricing_type || 'starting_from',
          is_active: true,
        });
      } catch (svcErr) {
        console.warn('Initial service creation note:', svcErr.message);
      }
    }

    // 4. Save service areas
    if (Array.isArray(service_areas) && service_areas.length > 0) {
      await ServiceAreaModel.replaceForProvider(provider.id, service_areas);
    }

    // 5. Save weekly availability
    if (Array.isArray(availability) && availability.length > 0) {
      await AvailabilityModel.upsertSchedule(provider.id, availability);
    }

    // 6. Save verification documents
    if (Array.isArray(documents) && documents.length > 0) {
      for (const doc of documents) {
        if (doc.file_path && doc.document_type) {
          await ProviderDocumentModel.create({
            provider_id: provider.id,
            document_type: doc.document_type,
            file_path: doc.file_path,
            verification_status: 'pending',
          });
        }
      }
    }

    // 7. Notify user
    await NotificationService.createNotification({
      user_id: userId,
      type: NOTIFICATION_TYPES.BOOKING_REQUEST,
      title: 'Provider Application Received',
      message: 'Your service provider application has been submitted and is currently being verified by our administration team.',
      reference_type: 'provider_application',
      reference_id: provider.id,
    });

    return provider;
  },

  getMyProfile: async (userId) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) return null;

    const services = await ProviderServiceModel.findByProviderId(provider.id);
    const serviceAreas = await ServiceAreaModel.findByProviderId(provider.id);
    const availability = await AvailabilityModel.findByProviderId(provider.id);
    const documents = await ProviderDocumentModel.findByProviderId(provider.id);

    return {
      ...provider,
      services,
      service_areas: serviceAreas,
      availability,
      documents,
    };
  },

  updateMyProfile: async (userId, updateData) => {
    const provider = await ProviderModel.findByUserId(userId);
    if (!provider) {
      const err = new Error('Provider profile not found.');
      err.statusCode = 404;
      throw err;
    }

    const allowed = ['bio', 'experience_years'];
    const filtered = {};
    for (const key of allowed) {
      if (updateData[key] !== undefined) {
        filtered[key] = updateData[key];
      }
    }

    return ProviderModel.update(provider.id, filtered);
  },

  getPublicProfile: async (providerId) => {
    const provider = await ProviderModel.findById(providerId);
    if (!provider) {
      const err = new Error('Provider not found.');
      err.statusCode = 404;
      throw err;
    }

    // Fetch active services, service areas, availability schedule, and recent reviews
    const services = await ProviderServiceModel.findByProviderId(providerId, { activeOnly: true });
    const serviceAreas = await ServiceAreaModel.findByProviderId(providerId);
    const availability = await AvailabilityModel.findByProviderId(providerId);
    const reviewsResult = await ReviewModel.findByProviderId(providerId, { page: 1, limit: 10 });

    return {
      ...provider,
      services,
      service_areas: serviceAreas,
      availability,
      reviews: reviewsResult.reviews,
      total_reviews_count: reviewsResult.total,
    };
  },

  searchProviders: async (filters) => {
    return ProviderModel.search(filters);
  },

  getProviderStats: async (providerId) => {
    const provider = await ProviderModel.findById(providerId);
    if (!provider) {
      const err = new Error('Provider not found.');
      err.statusCode = 404;
      throw err;
    }

    // Get booking breakdown
    const pendingBookings = await BookingModel.findByProviderId(providerId, { status: 'pending', limit: 1 });
    const inProgressBookings = await BookingModel.findByProviderId(providerId, { status: 'in_progress', limit: 1 });
    const completedBookings = await BookingModel.findByProviderId(providerId, { status: 'completed', limit: 1 });

    return {
      average_rating: provider.average_rating,
      total_reviews: provider.total_reviews,
      completed_jobs: completedBookings.total !== undefined ? completedBookings.total : (provider.completed_jobs || 0),
      pending_requests: pendingBookings.total,
      active_jobs: inProgressBookings.total,
      total_completed: completedBookings.total,
    };
  },
};
