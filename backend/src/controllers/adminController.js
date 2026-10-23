import { AdminService } from '../services/adminService.js';
import { VerificationService } from '../services/verificationService.js';
import { sendSuccess } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

const paging = (query, limit = 20) => ({
  ...query,
  page: parseInt(query.page || 1, 10),
  limit: parseInt(query.limit || limit, 10),
});

export const AdminController = wrap({
  getDashboardStats: async (req, res) =>
    sendSuccess(res, await AdminService.getStats(), 'Admin dashboard statistics retrieved.'),

  getUsers: async (req, res) =>
    sendSuccess(res, await AdminService.getUsers(paging(req.query)), 'Users list retrieved.'),

  updateUserRole: async (req, res) =>
    sendSuccess(res, await AdminService.updateUserRole(req.params.id, req.body.role), `User role updated to ${req.body.role}.`),

  getProviders: async (req, res) =>
    sendSuccess(res, await AdminService.getProviders(paging(req.query)), 'Providers list retrieved.'),

  getPendingProviders: async (req, res) =>
    sendSuccess(res, await AdminService.getPendingProviders(paging(req.query)), 'Pending verification providers retrieved.'),

  approveProvider: async (req, res) =>
    sendSuccess(res, await VerificationService.approveProvider(req.params.id, req.user.id, req.body.admin_note), 'Provider has been approved and is now active on the platform.'),

  rejectProvider: async (req, res) =>
    sendSuccess(res, await VerificationService.rejectProvider(req.params.id, req.user.id, req.body.admin_note), 'Provider application has been rejected.'),

  suspendProvider: async (req, res) =>
    sendSuccess(res, await VerificationService.suspendProvider(req.params.id, req.user.id, req.body.admin_note), 'Provider account has been suspended.'),

  getDocuments: async (req, res) =>
    sendSuccess(res, await AdminService.getDocuments(paging(req.query)), 'Submitted documents retrieved.'),

  getBookings: async (req, res) =>
    sendSuccess(res, await AdminService.getBookings(paging(req.query)), 'Platform bookings retrieved.'),

  getReviews: async (req, res) =>
    sendSuccess(res, await AdminService.getReviews(paging(req.query)), 'Customer reviews retrieved.'),

  deleteReview: async (req, res) =>
    sendSuccess(res, await AdminService.deleteReview(req.params.id), 'Review deleted by admin.'),

  manageCategory: async (req, res) =>
    sendSuccess(res, await AdminService.manageCategory(req.body), 'Service category saved successfully.'),
});
