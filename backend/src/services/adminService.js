import { AdminModel } from '../models/adminModel.js';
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
      const err = new Error('Invalid user role.');
      err.statusCode = 400;
      throw err;
    }
    const updated = await UserModel.update(userId, { role });
    if (!updated) {
      const err = new Error('User not found.');
      err.statusCode = 404;
      throw err;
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
      const err = new Error('Review not found.');
      err.statusCode = 404;
      throw err;
    }
    return deleted;
  },

  manageCategory: async (categoryData) => {
    if (categoryData.id) {
      return ServiceCategoryModel.update(categoryData.id, categoryData);
    }
    return ServiceCategoryModel.create(categoryData);
  },
};
