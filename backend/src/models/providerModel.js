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
    pricing_type = '',
    day_of_week = null,
    sort_by = 'rating',
    page = 1,
    limit = 20,
    status = 'approved',
    exclude_user_id = null,
  } = {}) => {
    const supabase = getSupabase();
    const empty = { providers: [], total: 0, page, limit, totalPages: 0 };
    const term = String(search || '').replace(/[(),"']/g, ' ').trim();

    // PostgREST cannot OR across an embedded relation, so resolve filters to provider ids first.
    const idSets = [];
    const addProviderIds = async (builder) => {
      const { data, error } = await builder;
      if (error) {
        console.warn('Provider filter lookup note:', error.message);
        return;
      }
      idSets.push(new Set((data || []).map((row) => row.provider_id)));
    };

    if (category_slug) {
      await addProviderIds(supabase.from('provider_services')
        .select('provider_id, service_categories!inner(slug)')
        .eq('service_categories.slug', category_slug)
        .eq('is_active', true));
    }
    if (pricing_type) {
      await addProviderIds(supabase.from('provider_services')
        .select('provider_id')
        .eq('pricing_type', pricing_type)
        .eq('is_active', true));
    }
    if (day_of_week !== null && day_of_week !== undefined) {
      await addProviderIds(supabase.from('provider_availability')
        .select('provider_id')
        .eq('day_of_week', Number(day_of_week))
        .eq('is_available', true));
    }

    let allowedIds = null;
    if (idSets.length > 0) {
      allowedIds = [...idSets[0]].filter((id) => idSets.every((set) => set.has(id)));
      if (allowedIds.length === 0) return empty;
    }

    let nameUserIds = [];
    let searchProviderIds = [];
    if (term) {
      const { data: users } = await supabase.from('users').select('id').ilike('full_name', `%${term}%`);
      nameUserIds = (users || []).map((u) => u.id);

      const { data: categories } = await supabase.from('service_categories').select('id').ilike('name', `%${term}%`);
      const categoryIds = (categories || []).map((c) => c.id);
      let serviceQuery = supabase.from('provider_services').select('provider_id').eq('is_active', true);
      serviceQuery = categoryIds.length > 0
        ? serviceQuery.or(`title.ilike.%${term}%,category_id.in.(${categoryIds.join(',')})`)
        : serviceQuery.ilike('title', `%${term}%`);
      const { data: services } = await serviceQuery;
      searchProviderIds = [...new Set((services || []).map((s) => s.provider_id))];
    }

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
    if (allowedIds) query = query.in('id', allowedIds);
    if (min_rating) query = query.gte('average_rating', min_rating);
    if (term) {
      const filters = [`bio.ilike.%${term}%`];
      if (nameUserIds.length > 0) filters.push(`user_id.in.(${nameUserIds.join(',')})`);
      if (searchProviderIds.length > 0) filters.push(`id.in.(${searchProviderIds.join(',')})`);
      query = query.or(filters.join(','));
    }
    if (city) query = query.ilike('users.city', `%${city}%`);

    const sortColumn = { jobs: 'completed_jobs', newest: 'created_at' }[sort_by] || 'average_rating';
    query = query.order(sortColumn, { ascending: false });

    const from = (page - 1) * limit;
    const priceSort = sort_by === 'price_low' || sort_by === 'price_high';
    // ponytail: price sorts scan all matches; move to an RPC/aggregate column if provider count grows.
    if (!priceSort) query = query.range(from, from + limit - 1);
    const { data, count, error } = await query;

    if (error) {
      console.error('Error searching providers in Supabase:', error);
      return empty;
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

    if (priceSort) {
      providers.sort((a, b) => (
        sort_by === 'price_low'
          ? a.min_starting_price - b.min_starting_price
          : b.min_starting_price - a.min_starting_price
      ));
      providers = providers.slice(from, from + limit);
    }

    const total = count ?? providers.length;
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
