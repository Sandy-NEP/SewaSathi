import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const PROVIDER_SELECT = `
  *,
  users (
    full_name,
    email,
    phone,
    profile_image_path,
    city,
    district,
    address
  )
`;

const mapProvider = (data, completedJobs = data.completed_jobs || 0) => ({
  ...data,
  completed_jobs: completedJobs,
  full_name: data.users?.full_name,
  email: data.users?.email,
  phone: data.users?.phone,
  profile_image_path: data.users?.profile_image_path,
  user_city: data.users?.city,
  user_district: data.users?.district,
  user_address: data.users?.address,
});

const findBy = async (column, value) => {
  const supabase = getSupabase();
  const { data, error } = await supabase
    .from('provider_profiles')
    .select(PROVIDER_SELECT)
    .eq(column, value)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error(`Error fetching provider by ${column}:`, error);
  }
  if (!data) return null;

  let completedJobs = data.completed_jobs || 0;
  try {
    const { count } = await supabase
      .from('bookings')
      .select('*', { count: 'exact', head: true })
      .eq('provider_id', data.id)
      .eq('status', 'completed');

    if (typeof count === 'number') {
      completedJobs = count;
      if (completedJobs !== data.completed_jobs) {
        ProviderModel.syncCompletedJobs(data.id).catch(() => {});
      }
    }
  } catch {
    // Fallback to the stored completed_jobs value.
  }

  return mapProvider(data, completedJobs);
};

export const ProviderModel = {
  syncCompletedJobs: async (providerId) => {
    if (!providerId) return 0;
    const supabase = getSupabase();
    try {
      const { count, error } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('provider_id', providerId)
        .eq('status', 'completed');

      const completedCount = (!error && typeof count === 'number') ? count : 0;
      await supabase
        .from('provider_profiles')
        .update({ completed_jobs: completedCount, updated_at: new Date().toISOString() })
        .eq('id', providerId);

      return completedCount;
    } catch (e) {
      console.warn('Sync completed jobs error:', e.message);
      return 0;
    }
  },

  findById: (id) => findBy('id', id),
  findByUserId: (userId) => findBy('user_id', userId),

  create: async (providerData) => {
    const supabase = getSupabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      user_id,
      bio = null,
      experience_years = 0,
      service_area = null,
      verification_status = 'pending',
    } = providerData;

    const payload = {
      id,
      user_id,
      bio,
      experience_years,
      service_area,
      verification_status,
      average_rating: 0.0,
      total_reviews: 0,
      completed_jobs: 0,
      created_at: now,
      updated_at: now,
    };

    let { data, error } = await supabase
      .from('provider_profiles')
      .insert(payload)
      .select()
      .single();

    if (error && (error.code === '42703' || error.message?.includes('service_area'))) {
      const fallback = { ...payload };
      delete fallback.service_area;
      const retry = await supabase
        .from('provider_profiles')
        .insert(fallback)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(`Failed to create provider profile: ${error.message}`);
    }
    return data;
  },

  update: async (id, updateFields) => {
    const supabase = getSupabase();
    const now = new Date().toISOString();

    let { data, error } = await supabase
      .from('provider_profiles')
      .update({ ...updateFields, updated_at: now })
      .eq('id', id)
      .select()
      .single();

    if (error && (error.code === '42703' || error.message?.includes('service_area'))) {
      const fallback = { ...updateFields };
      delete fallback.service_area;
      const retry = await supabase
        .from('provider_profiles')
        .update({ ...fallback, updated_at: now })
        .eq('id', id)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(`Failed to update provider profile: ${error.message}`);
    }
    return data;
  },

  search: async ({
    category_slug = '',
    search = '',
    city = '',
    min_rating = 0,
    sort_by = 'rating',
    page = 1,
    limit = 20,
    status = 'approved',
    exclude_user_id = null,
  } = {}) => {
    const supabase = getSupabase();
    let query = supabase
      .from('provider_profiles')
      .select(`
        *,
        users!inner (
          full_name,
          email,
          phone,
          profile_image_path,
          city,
          district,
          address
        ),
        provider_services (
          id,
          title,
          starting_price,
          pricing_type,
          category_id,
          service_categories (
            name,
            slug
          )
        )
      `, { count: 'exact' });

    if (status) query = query.eq('verification_status', status);
    if (exclude_user_id) query = query.neq('user_id', exclude_user_id);
    if (min_rating) query = query.gte('average_rating', min_rating);
    if (search) query = query.or(`users.full_name.ilike.%${search}%,bio.ilike.%${search}%`);
    if (city) query = query.ilike('users.city', `%${city}%`);
    query = query.order(sort_by === 'jobs' ? 'completed_jobs' : 'average_rating', { ascending: false });

    const from = (page - 1) * limit;
    const { data, count, error } = await query.range(from, from + limit - 1);

    if (error) {
      console.error('Error searching providers in Supabase:', error);
      return { providers: [], total: 0, page, limit, totalPages: 0 };
    }

    const providerIds = (data || []).map((p) => p.id);
    const countsMap = {};
    if (providerIds.length > 0) {
      try {
        const { data: completedRows } = await supabase
          .from('bookings')
          .select('provider_id')
          .in('provider_id', providerIds)
          .eq('status', 'completed');

        (completedRows || []).forEach((b) => {
          countsMap[b.provider_id] = (countsMap[b.provider_id] || 0) + 1;
        });
      } catch (e) {
        console.warn('Completed jobs batch query note:', e.message);
      }
    }

    let providers = (data || []).map((p) => {
      const counted = countsMap[p.id] ?? (p.completed_jobs || 0);
      const services = p.provider_services || [];
      return {
        ...mapProvider(p, counted),
        services,
        min_starting_price: services.length > 0
          ? Math.min(...services.map((s) => s.starting_price || 0))
          : 450,
      };
    });

    if (category_slug) {
      providers = providers.filter((p) =>
        p.services.some((s) => s.service_categories?.slug === category_slug)
      );
    }

    const total = count || providers.length;
    return { providers, total, page, limit, totalPages: Math.ceil(total / limit) || 1 };
  },

  delete: async (id) => {
    const supabase = getSupabase();

    for (const table of ['provider_documents', 'provider_services', 'service_areas', 'provider_availability']) {
      try {
        await supabase.from(table).delete().eq('provider_id', id);
      } catch (e) {
        console.warn(`${table} delete fallback:`, e.message);
      }
    }

    const { data, error } = await supabase
      .from('provider_profiles')
      .delete()
      .eq('id', id)
      .select()
      .maybeSingle();

    if (error) {
      console.error('Error deleting provider profile from Supabase:', error);
      throw new Error(`Failed to delete provider profile: ${error.message}`);
    }
    return data || { id };
  },

  deleteByUserId: async (userId) => {
    const provider = await ProviderModel.findByUserId(userId);
    return provider?.id ? ProviderModel.delete(provider.id) : true;
  },
};
