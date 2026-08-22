import { NotificationModel } from '../models/notificationModel.js';

export const NotificationService = {
  createNotification: async (data) => {
    return NotificationModel.create(data);
  },

  getUserNotifications: async (userId, options) => {
    return NotificationModel.findByUserId(userId, options);
  },

  getUnreadCount: async (userId) => {
    return NotificationModel.getUnreadCount(userId);
  },

  markAsRead: async (notificationId, userId) => {
    return NotificationModel.markAsRead(notificationId, userId);
  },

  markAllAsRead: async (userId) => {
    return NotificationModel.markAllAsRead(userId);
  },
};
