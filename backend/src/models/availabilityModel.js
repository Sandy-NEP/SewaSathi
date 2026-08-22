import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const AvailabilityModel = {
  findByProviderId: async (providerId) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('provider_availability')
      .select('*')
      .eq('provider_id', providerId)
      .order('day_of_week', { ascending: true });

    if (error) {
      console.error('Error fetching availability from Supabase:', error);
      return [];
    }
    return data || [];
  },

  syncAvailability: async (providerId, scheduleList = []) => {
    const supabase = getSupabase();

    // Remove existing
    await supabase.from('provider_availability').delete().eq('provider_id', providerId);

    if (!scheduleList || scheduleList.length === 0) return [];

    const rows = scheduleList.map((s) => ({
      id: uuidv4(),
      provider_id: providerId,
      day_of_week: s.day_of_week,
      start_time: s.start_time || '08:00:00',
      end_time: s.end_time || '18:00:00',
      is_available: s.is_available !== undefined ? s.is_available : true,
    }));

    const { data, error } = await supabase
      .from('provider_availability')
      .insert(rows)
      .select();

    if (error) {
      throw new Error(`Failed to update availability: ${error.message}`);
    }
    return data || [];
  },
  upsertSchedule: async (providerId, scheduleList) => AvailabilityModel.syncAvailability(providerId, scheduleList),
};
