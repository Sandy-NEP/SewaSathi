import { AdminModel } from '../models/adminModel.js';
import { httpError } from '../utils/response.js';
import { UserModel } from '../models/userModel.js';
import { ProviderModel } from '../models/providerModel.js';
import { ProviderDocumentModel } from '../models/providerDocumentModel.js';
import { BookingModel } from '../models/bookingModel.js';
import { ReviewModel } from '../models/reviewModel.js';
import { ServiceCategoryModel } from '../models/serviceCategoryModel.js';

export const AdminService = {
  getStats: async () => {
    return AdminModel.getDashboardStats();
  },

  getUsers: async (filters) => {
    return UserModel.findAll(filters);
  },

  updateUserRole: async (userId, role) => {
    if (!['user', 'admin', 'provider'].includes(role)) {
      throw httpError('Invalid user role.', 400);
    }
    const updated = await UserModel.update(userId, { role });
    if (!updated) {
      throw httpError('User not found.', 404);
    }
    const { password: _p, password_hash: _ph, ...safeUser } = updated;
    return safeUser;
  },

  getProviders: async (filters) => {
    return AdminModel.getAllProviders(filters);
  },

  getPendingProviders: async (filters) => {
    return AdminModel.getPendingProviders(filters);
  },

  getDocuments: async (filters) => {
    return ProviderDocumentModel.findAll(filters);
  },

  getBookings: async (filters) => {
    return BookingModel.findAll(filters);
  },

  getReviews: async (filters) => {
    return ReviewModel.findAll(filters);
  },

  deleteReview: async (reviewId) => {
    const deleted = await ReviewModel.delete(reviewId);
    if (!deleted) {
      throw httpError('Review not found.', 404);
    }
    return deleted;
  },

  manageCategory: async ({ icon, ...categoryData }) => {
    const payload = icon ? { ...categoryData, icon_name: icon } : categoryData;
    if (payload.id) {
      return ServiceCategoryModel.update(payload.id, payload);
    }
    return ServiceCategoryModel.create(payload);
  },
};
