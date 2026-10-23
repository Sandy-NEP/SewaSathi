import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const mapReview = (r) => ({
  ...r,
  customer_name: r.customer?.full_name,
  customer_image: r.customer?.profile_image_path,
  provider_name: r.provider_profiles?.users?.full_name,
});

const paginate = async (query, page, limit) => {
  const from = (page - 1) * limit;
  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(from, from + limit - 1);

  if (error) {
    console.error('Error fetching reviews from Supabase:', error);
    return { reviews: [], total: 0, page, limit, totalPages: 0 };
  }

  const total = count || 0;
  return {
    reviews: (data || []).map(mapReview),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
};

export const ReviewModel = {
  create: async (reviewData) => {
    const id = uuidv4();
    const now = new Date().toISOString();
    const { booking_id, customer_id, provider_id, rating, comment = null } = reviewData;

    const { data, error } = await getSupabase()
      .from('reviews')
      .insert({ id, booking_id, customer_id, provider_id, rating, comment, created_at: now, updated_at: now })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to submit review in Supabase: ${error.message}`);
    }

    await ReviewModel.recalculateProviderRating(provider_id);
    return data;
  },

  findById: async (id) => {
    const { data, error } = await getSupabase()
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
    return data ? mapReview(data) : null;
  },

  findByBookingId: async (bookingId) => {
    const { data, error } = await getSupabase()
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
    const query = getSupabase()
      .from('reviews')
      .select(`
        *,
        customer:users!reviews_customer_id_fkey(full_name, profile_image_path)
      `, { count: 'exact' })
      .eq('provider_id', providerId);

    return paginate(query, page, limit);
  },

  findByCustomerId: async (customerId, { page = 1, limit = 20 } = {}) => {
    const query = getSupabase()
      .from('reviews')
      .select(`
        *,
        provider_profiles(users(full_name))
      `, { count: 'exact' })
      .eq('customer_id', customerId);

    return paginate(query, page, limit);
  },

  findAll: async ({ page = 1, limit = 20 } = {}) => {
    const query = getSupabase()
      .from('reviews')
      .select(`
        *,
        customer:users!reviews_customer_id_fkey(full_name),
        provider_profiles(users(full_name))
      `, { count: 'exact' });

    return paginate(query, page, limit);
  },

  update: async (id, updateFields = {}) => {
    const { data, error } = await getSupabase()
      .from('reviews')
      .update({ ...updateFields, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update review: ${error.message}`);
    }

    if (data?.provider_id && updateFields.rating !== undefined) {
      await ReviewModel.recalculateProviderRating(data.provider_id);
    }

    return (await ReviewModel.findById(id)) || data;
  },

  delete: async (id) => {
    const supabase = getSupabase();
    const { data: review } = await supabase.from('reviews').select('provider_id').eq('id', id).single();
    const { error } = await supabase.from('reviews').delete().eq('id', id);

    if (error) {
      throw new Error(`Failed to delete review: ${error.message}`);
    }

    if (review?.provider_id) {
      await ReviewModel.recalculateProviderRating(review.provider_id);
    }
    return true;
  },

  recalculateProviderRating: async (providerId) => {
    const supabase = getSupabase();
    const { data: reviews } = await supabase
      .from('reviews')
      .select('rating')
      .eq('provider_id', providerId);

    const count = reviews?.length || 0;
    const average = count > 0
      ? parseFloat((reviews.reduce((sum, r) => sum + r.rating, 0) / count).toFixed(2))
      : 0;

    await supabase
      .from('provider_profiles')
      .update({
        average_rating: average,
        total_reviews: count,
        updated_at: new Date().toISOString(),
      })
      .eq('id', providerId);
  },
};
