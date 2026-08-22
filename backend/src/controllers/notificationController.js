import { NotificationService } from '../services/notificationService.js';
import { sendSuccess } from '../utils/response.js';

export const NotificationController = {
  getMyNotifications: async (req, res, next) => {
    try {
      const { page = 1, limit = 20 } = req.query;
      const result = await NotificationService.getUserNotifications(req.user.id, {
        page: parseInt(page, 10),
        limit: parseInt(limit, 10),
      });
      return sendSuccess(res, result, 'Notifications retrieved.');
    } catch (error) {
      next(error);
    }
  },

  getUnreadCount: async (req, res, next) => {
    try {
      const count = await NotificationService.getUnreadCount(req.user.id);
      return sendSuccess(res, { count }, 'Unread count retrieved.');
    } catch (error) {
      next(error);
    }
  },

  markAsRead: async (req, res, next) => {
    try {
      const notification = await NotificationService.markAsRead(req.params.id, req.user.id);
      return sendSuccess(res, notification, 'Notification marked as read.');
    } catch (error) {
      next(error);
    }
  },

  markAllAsRead: async (req, res, next) => {
    try {
      await NotificationService.markAllAsRead(req.user.id);
      return sendSuccess(res, null, 'All notifications marked as read.');
    } catch (error) {
      next(error);
    }
  },
};
