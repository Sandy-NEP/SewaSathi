import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const ProviderServiceModel = {
  findByProviderId: async (providerId, { activeOnly = true } = {}) => {
    const supabase = getSupabase();
    let query = supabase
      .from('provider_services')
      .select('*, service_categories(name, slug)')
      .eq('provider_id', providerId);

    if (activeOnly) {
      query = query.eq('is_active', true);
    }

    const { data, error } = await query;
    if (error) {
      console.error('Error fetching provider services from Supabase:', error);
      return [];
    }
    return (data || []).map((s) => ({
      ...s,
      category_name: s.service_categories?.name,
      category_slug: s.service_categories?.slug,
    }));
  },

  findById: async (id) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('provider_services')
      .select('*, service_categories(name, slug)')
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching provider service by ID:', error);
    }
    if (!data) return null;
    return {
      ...data,
      category_name: data.service_categories?.name,
      category_slug: data.service_categories?.slug,
    };
  },

  create: async (serviceData) => {
    const supabase = getSupabase();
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

    const payload = {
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
    };

    const { data, error } = await supabase
      .from('provider_services')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create provider service: ${error.message}`);
    }
    return data;
  },

  update: async (id, updateFields) => {
    const supabase = getSupabase();
    const now = new Date().toISOString();

    const { data, error } = await supabase
      .from('provider_services')
      .update({ ...updateFields, updated_at: now })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update provider service: ${error.message}`);
    }
    return data;
  },

  delete: async (id) => {
    const supabase = getSupabase();
    const { error } = await supabase.from('provider_services').delete().eq('id', id);
    if (error) {
      throw new Error(`Failed to delete service: ${error.message}`);
    }
    return true;
  },
};
