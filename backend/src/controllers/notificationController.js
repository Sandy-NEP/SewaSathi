import { NotificationService } from '../services/notificationService.js';
import { sendSuccess } from '../utils/response.js';
import { wrap } from '../utils/asyncHandler.js';

export const NotificationController = wrap({
  getMyNotifications: async (req, res) => {
    const { page = 1, limit = 20 } = req.query;
    const result = await NotificationService.getUserNotifications(req.user.id, {
      page: parseInt(page, 10),
      limit: parseInt(limit, 10),
    });
    return sendSuccess(res, result, 'Notifications retrieved.');
  },

  getUnreadCount: async (req, res) =>
    sendSuccess(res, { count: await NotificationService.getUnreadCount(req.user.id) }, 'Unread count retrieved.'),

  markAsRead: async (req, res) =>
    sendSuccess(res, await NotificationService.markAsRead(req.params.id, req.user.id), 'Notification marked as read.'),

  markAllAsRead: async (req, res) => {
    await NotificationService.markAllAsRead(req.user.id);
    return sendSuccess(res, null, 'All notifications marked as read.');
  },
});
