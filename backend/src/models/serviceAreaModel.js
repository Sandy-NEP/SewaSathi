import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const ServiceAreaModel = {
  findByProviderId: async (providerId) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('service_areas')
      .select('*')
      .eq('provider_id', providerId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching service areas from Supabase:', error);
      return [];
    }
    return data || [];
  },

  syncAreas: async (providerId, areasList = []) => {
    const supabase = getSupabase();

    // Remove existing areas for provider
    await supabase.from('service_areas').delete().eq('provider_id', providerId);

    if (!areasList || areasList.length === 0) return [];

    const now = new Date().toISOString();
    const rows = areasList.map((a) => ({
      id: uuidv4(),
      provider_id: providerId,
      city: a.city,
      district: a.district || null,
      area_name: a.area_name || null,
      radius_km: a.radius_km || 10.0,
      created_at: now,
    }));

    const { data, error } = await supabase
      .from('service_areas')
      .insert(rows)
      .select();

    if (error) {
      throw new Error(`Failed to update service areas: ${error.message}`);
    }
    return data || [];
  },
  replaceForProvider: async (providerId, areasList) => ServiceAreaModel.syncAreas(providerId, areasList),
};
