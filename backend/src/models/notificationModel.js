import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const NotificationModel = {
  create: async (notifData) => {
    const supabase = getSupabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const { user_id, type, title, message, reference_type = null, reference_id = null } = notifData;

    const payload = {
      id,
      user_id,
      type,
      title,
      message,
      reference_type,
      reference_id,
      is_read: false,
      created_at: now,
    };

    const { data, error } = await supabase
      .from('notifications')
      .insert(payload)
      .select()
      .single();

    if (error) {
      console.error('Error creating notification in Supabase:', error);
      return null;
    }
    return data;
  },

  findByUserId: async (userId, { limit = 20 } = {}) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('notifications')
      .select('*')
      .eq('user_id', userId)
      .order('created_at', { ascending: false })
      .limit(limit);

    if (error) {
      console.error('Error fetching notifications:', error);
      return [];
    }
    return data || [];
  },

  getUnreadCount: async (userId) => {
    const supabase = getSupabase();
    const { count, error } = await supabase
      .from('notifications')
      .select('*', { count: 'exact', head: true })
      .eq('user_id', userId)
      .eq('is_read', false);

    if (error) {
      console.error('Error fetching unread notification count:', error);
      return 0;
    }
    return count || 0;
  },

  markAsRead: async (id, userId) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('id', id)
      .eq('user_id', userId)
      .select()
      .single();

    if (error) {
      console.error('Error marking notification as read:', error);
      return null;
    }
    return data;
  },

  markAllAsRead: async (userId) => {
    const supabase = getSupabase();
    const { error } = await supabase
      .from('notifications')
      .update({ is_read: true })
      .eq('user_id', userId);

    if (error) {
      console.error('Error marking all notifications as read:', error);
      return false;
    }
    return true;
  },
};
