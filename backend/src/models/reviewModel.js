import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const ReviewModel = {
  create: async (reviewData) => {
    const supabase = getSupabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const { booking_id, customer_id, provider_id, rating, comment = null } = reviewData;

    const payload = {
      id,
      booking_id,
      customer_id,
      provider_id,
      rating,
      comment,
      created_at: now,
      updated_at: now,
    };

    const { data, error } = await supabase
      .from('reviews')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to submit review in Supabase: ${error.message}`);
    }

    // Auto-recalculate provider average rating and review counts
    await ReviewModel.recalculateProviderRating(provider_id);

    return data;
  },

  findById: async (id) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('reviews')
      .select(`
        *,
        customer:users!reviews_customer_id_fkey(full_name, profile_image_path),
        provider_profiles(users(full_name))
      `)
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching review by ID:', error);
    }
    if (!data) return null;

    return {
      ...data,
      customer_name: data.customer?.full_name,
      customer_image: data.customer?.profile_image_path,
      provider_name: data.provider_profiles?.users?.full_name,
    };
  },

  findByBookingId: async (bookingId) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('booking_id', bookingId)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching review by booking ID:', error);
    }
    return data || null;
  },

  findByProviderId: async (providerId, { page = 1, limit = 20 } = {}) => {
    const supabase = getSupabase();
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await supabase
      .from('reviews')
      .select(`
        *,
        customer:users!reviews_customer_id_fkey(full_name, profile_image_path)
      `, { count: 'exact' })
      .eq('provider_id', providerId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching reviews by provider:', error);
      return { reviews: [], total: 0, page, limit, totalPages: 0 };
    }

    const mapped = (data || []).map((r) => ({
      ...r,
      customer_name: r.customer?.full_name,
      customer_image: r.customer?.profile_image_path,
    }));

    const total = count || 0;
    return {
      reviews: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },

  findByCustomerId: async (customerId, { page = 1, limit = 20 } = {}) => {
    const supabase = getSupabase();
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await supabase
      .from('reviews')
      .select(`
        *,
        provider_profiles(users(full_name))
      `, { count: 'exact' })
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching customer reviews:', error);
      return { reviews: [], total: 0, page, limit, totalPages: 0 };
    }

    const mapped = (data || []).map((r) => ({
      ...r,
      provider_name: r.provider_profiles?.users?.full_name,
    }));

    const total = count || 0;
    return {
      reviews: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },

  findAllAdmin: async (options) => {
    return ReviewModel.findAll(options);
  },

  findAll: async ({ page = 1, limit = 20 } = {}) => {
    const supabase = getSupabase();
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await supabase
      .from('reviews')
      .select(`
        *,
        customer:users!reviews_customer_id_fkey(full_name),
        provider_profiles(users(full_name))
      `, { count: 'exact' })
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching all reviews:', error);
      return { reviews: [], total: 0, page, limit, totalPages: 0 };
    }

    const mapped = (data || []).map((r) => ({
      ...r,
      customer_name: r.customer?.full_name,
      provider_name: r.provider_profiles?.users?.full_name,
    }));

    const total = count || 0;
    return {
      reviews: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },

  update: async (id, updateFields = {}) => {
    const supabase = getSupabase();
    const now = new Date().toISOString();
    const payload = { ...updateFields, updated_at: now };

    const { data, error } = await supabase
      .from('reviews')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update review: ${error.message}`);
    }

    if (data?.provider_id && updateFields.rating !== undefined) {
      await ReviewModel.recalculateProviderRating(data.provider_id);
    }

    const updated = await ReviewModel.findById(id);
    return updated || data;
  },

  delete: async (id) => {
    const supabase = getSupabase();
    const { data: rev } = await supabase.from('reviews').select('provider_id').eq('id', id).single();
    const { error } = await supabase.from('reviews').delete().eq('id', id);

    if (error) {
      throw new Error(`Failed to delete review: ${error.message}`);
    }

    if (rev?.provider_id) {
      await ReviewModel.recalculateProviderRating(rev.provider_id);
    }
    return true;
  },

  recalculateProviderRating: async (providerId) => {
    const supabase = getSupabase();
    const { data: allReviews } = await supabase
      .from('reviews')
      .select('rating')
      .eq('provider_id', providerId);

    const count = allReviews ? allReviews.length : 0;
    const avg = count > 0 ? (allReviews.reduce((sum, r) => sum + r.rating, 0) / count) : 0;
    const formattedAvg = parseFloat(avg.toFixed(2));

    await supabase
      .from('provider_profiles')
      .update({
        average_rating: formattedAvg,
        total_reviews: count,
        updated_at: new Date().toISOString(),
      })
      .eq('id', providerId);
  },
};
