import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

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

  findById: async (id) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('provider_profiles')
      .select(`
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
      `)
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching provider by ID:', error);
    }
    if (!data) return null;

    // Real-time completed jobs count from bookings table
    let realCompleted = data.completed_jobs || 0;
    try {
      const { count } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('provider_id', id)
        .eq('status', 'completed');

      if (typeof count === 'number') {
        realCompleted = count;
        if (realCompleted !== data.completed_jobs) {
          ProviderModel.syncCompletedJobs(id).catch(() => {});
        }
      }
    } catch (e) {
      // Fallback to data.completed_jobs
    }

    // Flatten user attributes
    return {
      ...data,
      completed_jobs: realCompleted,
      full_name: data.users?.full_name,
      email: data.users?.email,
      phone: data.users?.phone,
      profile_image_path: data.users?.profile_image_path,
      user_city: data.users?.city,
      user_district: data.users?.district,
      user_address: data.users?.address,
    };
  },

  findByUserId: async (userId) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('provider_profiles')
      .select(`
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
      `)
      .eq('user_id', userId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching provider by User ID:', error);
    }
    if (!data) return null;

    // Real-time completed jobs count from bookings table
    let realCompleted = data.completed_jobs || 0;
    try {
      const { count } = await supabase
        .from('bookings')
        .select('*', { count: 'exact', head: true })
        .eq('provider_id', data.id)
        .eq('status', 'completed');

      if (typeof count === 'number') {
        realCompleted = count;
        if (realCompleted !== data.completed_jobs) {
          ProviderModel.syncCompletedJobs(data.id).catch(() => {});
        }
      }
    } catch (e) {
      // Fallback to data.completed_jobs
    }

    return {
      ...data,
      completed_jobs: realCompleted,
      full_name: data.users?.full_name,
      email: data.users?.email,
      phone: data.users?.phone,
      profile_image_path: data.users?.profile_image_path,
      user_city: data.users?.city,
      user_district: data.users?.district,
      user_address: data.users?.address,
    };
  },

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
    category_id = '',
    search = '',
    city = '',
    district = '',
    min_rating = 0,
    pricing_type = '',
    day_of_week = undefined,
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

    if (status) {
      query = query.eq('verification_status', status);
    }

    if (exclude_user_id) {
      query = query.neq('user_id', exclude_user_id);
    }

    if (min_rating) {
      query = query.gte('average_rating', min_rating);
    }

    if (search) {
      query = query.or(`users.full_name.ilike.%${search}%,bio.ilike.%${search}%`);
    }

    if (city) {
      query = query.ilike('users.city', `%${city}%`);
    }

    if (sort_by === 'jobs') {
      query = query.order('completed_jobs', { ascending: false });
    } else {
      query = query.order('average_rating', { ascending: false });
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query.range(from, to);

    if (error) {
      console.error('Error searching providers in Supabase:', error);
      return { providers: [], total: 0, page, limit, totalPages: 0 };
    }

    // Batch query real-time completed jobs for all returned providers
    const providerIds = (data || []).map((p) => p.id);
    let countsMap = {};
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

    let mapped = (data || []).map((p) => ({
      ...p,
      completed_jobs: countsMap[p.id] !== undefined ? countsMap[p.id] : (p.completed_jobs || 0),
      full_name: p.users?.full_name,
      email: p.users?.email,
      phone: p.users?.phone,
      profile_image_path: p.users?.profile_image_path,
      user_city: p.users?.city,
      user_district: p.users?.district,
      user_address: p.users?.address,
      services: p.provider_services || [],
      min_starting_price: p.provider_services && p.provider_services.length > 0
        ? Math.min(...p.provider_services.map((s) => s.starting_price || 0))
        : 450,
    }));

    // Filter by category_slug in memory if requested
    if (category_slug) {
      mapped = mapped.filter((p) =>
        p.services.some((s) => s.service_categories?.slug === category_slug)
      );
    }

    const total = count || mapped.length;
    return {
      providers: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },

  delete: async (id) => {
    const supabase = getSupabase();
    // Explicitly delete child relations
    try {
      await supabase.from('provider_documents').delete().eq('provider_id', id);
    } catch (e) {
      console.warn('Documents delete fallback:', e.message);
    }
    try {
      await supabase.from('provider_services').delete().eq('provider_id', id);
    } catch (e) {
      console.warn('Services delete fallback:', e.message);
    }
    try {
      await supabase.from('service_areas').delete().eq('provider_id', id);
    } catch (e) {
      console.warn('Areas delete fallback:', e.message);
    }
    try {
      await supabase.from('provider_availability').delete().eq('provider_id', id);
    } catch (e) {
      console.warn('Availability delete fallback:', e.message);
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
    if (provider && provider.id) {
      return ProviderModel.delete(provider.id);
    }
    return true;
  },
};
