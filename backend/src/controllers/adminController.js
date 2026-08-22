import { AdminService } from '../services/adminService.js';
import { VerificationService } from '../services/verificationService.js';
import { sendSuccess } from '../utils/response.js';

export const AdminController = {
  getDashboardStats: async (req, res, next) => {
    try {
      const stats = await AdminService.getStats();
      return sendSuccess(res, stats, 'Admin dashboard statistics retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getUsers: async (req, res, next) => {
    try {
      const { search, role, page = 1, limit = 20 } = req.query;
      const result = await AdminService.getUsers({
        search,
        role,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Users list retrieved.');
    } catch (error) {
      next(error);
    }
  },

  updateUserRole: async (req, res, next) => {
    try {
      const { role } = req.body;
      const user = await AdminService.updateUserRole(req.params.id, role);
      return sendSuccess(res, user, `User role updated to ${role}.`);
    } catch (error) {
      next(error);
    }
  },

  getProviders: async (req, res, next) => {
    try {
      const { search, status, category_id, page = 1, limit = 20 } = req.query;
      const result = await AdminService.getProviders({
        search,
        status,
        category_id,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Providers list retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getPendingProviders: async (req, res, next) => {
    try {
      const { search, page = 1, limit = 20 } = req.query;
      const result = await AdminService.getPendingProviders({
        search,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Pending verification providers retrieved.');
    } catch (error) {
      next(error);
    }
  },

  approveProvider: async (req, res, next) => {
    try {
      const { admin_note } = req.body;
      const provider = await VerificationService.approveProvider(req.params.id, req.user.id, admin_note);
      return sendSuccess(res, provider, 'Provider has been approved and is now active on the platform.');
    } catch (error) {
      next(error);
    }
  },

  rejectProvider: async (req, res, next) => {
    try {
      const { admin_note } = req.body;
      const provider = await VerificationService.rejectProvider(req.params.id, req.user.id, admin_note);
      return sendSuccess(res, provider, 'Provider application has been rejected.');
    } catch (error) {
      next(error);
    }
  },

  suspendProvider: async (req, res, next) => {
    try {
      const { admin_note } = req.body;
      const provider = await VerificationService.suspendProvider(req.params.id, req.user.id, admin_note);
      return sendSuccess(res, provider, 'Provider account has been suspended.');
    } catch (error) {
      next(error);
    }
  },

  getDocuments: async (req, res, next) => {
    try {
      const { status, page = 1, limit = 20 } = req.query;
      const result = await AdminService.getDocuments({
        status,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Submitted documents retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getBookings: async (req, res, next) => {
    try {
      const { status, search, page = 1, limit = 20 } = req.query;
      const result = await AdminService.getBookings({
        status,
        search,
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Platform bookings retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getReviews: async (req, res, next) => {
    try {
      const { page = 1, limit = 20 } = req.query;
      const result = await AdminService.getReviews({
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Customer reviews retrieved.');
    } catch (error) {
      next(error);
    }
  },

  deleteReview: async (req, res, next) => {
    try {
      const deleted = await AdminService.deleteReview(req.params.id);
      return sendSuccess(res, deleted, 'Review deleted by admin.');
    } catch (error) {
      next(error);
    }
  },

  manageCategory: async (req, res, next) => {
    try {
      const category = await AdminService.manageCategory(req.body);
      return sendSuccess(res, category, 'Service category saved successfully.');
    } catch (error) {
      next(error);
    }
  },
};
