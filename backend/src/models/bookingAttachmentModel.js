import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const BookingAttachmentModel = {
  findByBookingId: async (bookingId) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('booking_attachments')
      .select('*')
      .eq('booking_id', bookingId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching booking attachments from Supabase:', error);
      return [];
    }
    return data || [];
  },

  create: async (data) => {
    const supabase = getSupabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const { booking_id, file_path, file_type = 'image/jpeg', file_size = 0 } = data;

    const payload = {
      id,
      booking_id,
      file_path,
      file_type,
      file_size,
      created_at: now,
    };

    const { data: newAtt, error } = await supabase
      .from('booking_attachments')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create booking attachment in Supabase: ${error.message}`);
    }
    return newAtt;
  },

  delete: async (id) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('booking_attachments')
      .delete()
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to delete booking attachment: ${error.message}`);
    }
    return data;
  },
};
