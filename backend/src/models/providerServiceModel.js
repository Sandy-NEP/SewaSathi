import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const mapService = (s) => ({
  ...s,
  category_name: s.service_categories?.name,
  category_slug: s.service_categories?.slug,
});

export const ProviderServiceModel = {
  findByProviderId: async (providerId, { activeOnly = true } = {}) => {
    let query = getSupabase()
      .from('provider_services')
      .select('*, service_categories(name, slug)')
      .eq('provider_id', providerId);

    if (activeOnly) query = query.eq('is_active', true);

    const { data, error } = await query;
    if (error) {
      console.error('Error fetching provider services from Supabase:', error);
      return [];
    }
    return (data || []).map(mapService);
  },

  findById: async (id) => {
    const { data, error } = await getSupabase()
      .from('provider_services')
      .select('*, service_categories(name, slug)')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching provider service by ID:', error);
    }
    return data ? mapService(data) : null;
  },

  create: async (serviceData) => {
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      provider_id,
      category_id,
      title,
      description = null,
      starting_price = 0,
      pricing_type = 'starting_from',
      is_active = true,
    } = serviceData;

    const { data, error } = await getSupabase()
      .from('provider_services')
      .insert({
        id,
        provider_id,
        category_id,
        title,
        description,
        starting_price,
        pricing_type,
        is_active,
        created_at: now,
        updated_at: now,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create provider service: ${error.message}`);
    }
    return data;
  },

  update: async (id, updateFields) => {
    const { data, error } = await getSupabase()
      .from('provider_services')
      .update({ ...updateFields, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update provider service: ${error.message}`);
    }
    return data;
  },

  delete: async (id) => {
    const { error } = await getSupabase().from('provider_services').delete().eq('id', id);
    if (error) {
      throw new Error(`Failed to delete service: ${error.message}`);
    }
    return true;
  },
};
