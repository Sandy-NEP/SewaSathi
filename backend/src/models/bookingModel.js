import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

const mapBooking = (b) => {
  const review = Array.isArray(b.reviews) ? b.reviews[0] : b.reviews;
  return {
    ...b,
    customer_name: b.customer?.full_name,
    customer_email: b.customer?.email,
    customer_phone: b.customer?.phone,
    customer_image: b.customer?.profile_image_path,
    provider_name: b.provider_profiles?.users?.full_name,
    provider_email: b.provider_profiles?.users?.email,
    provider_phone: b.provider_profiles?.users?.phone,
    provider_image: b.provider_profiles?.users?.profile_image_path,
    service_title: b.provider_services?.title,
    category_name: b.provider_services?.service_categories?.name,
    ...(b.booking_attachments ? { attachments: b.booking_attachments } : {}),
    review_id: review?.id,
    review_rating: review?.rating,
    review_comment: review?.comment,
  };
};

const paginate = async (query, page, limit) => {
  const from = (page - 1) * limit;
  const { data, count, error } = await query
    .order('created_at', { ascending: false })
    .range(from, from + limit - 1);

  if (error) {
    console.error('Error fetching bookings from Supabase:', error);
    return { bookings: [], total: 0, page, limit, totalPages: 0 };
  }

  const total = count || 0;
  return {
    bookings: (data || []).map(mapBooking),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
};

export const BookingModel = {
  findById: async (id) => {
    const { data, error } = await getSupabase()
      .from('bookings')
      .select(`
        *,
        customer:users!bookings_customer_id_fkey(full_name, email, phone, profile_image_path),
        provider_profiles(
          user_id,
          users(full_name, email, phone, profile_image_path)
        ),
        provider_services(title, starting_price, service_categories(name)),
        booking_attachments(id, file_path, file_type),
        reviews(id, rating, comment)
      `)
      .eq('id', id)
      .single();

    if (error && error.code !== 'PGRST116') {
      console.error('Error fetching booking by ID:', error);
    }
    return data ? mapBooking(data) : null;
  },

  create: async (bookingData) => {
    const supabase = getSupabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      customer_id,
      provider_id,
      provider_service_id = null,
      issue_description,
      service_address,
      building_number = null,
      city = null,
      district = null,
      scheduled_date,
      scheduled_start,
      scheduled_end = null,
      estimated_price = null,
      customer_note = null,
      attachments = [],
    } = bookingData;

    const payload = {
      id,
      customer_id,
      provider_id,
      provider_service_id,
      issue_description,
      service_address,
      building_number,
      city,
      district,
      scheduled_date,
      scheduled_start,
      scheduled_end,
      status: 'pending',
      estimated_price,
      final_price: null,
      customer_note,
      provider_note: null,
      created_at: now,
      updated_at: now,
      completed_at: null,
    };

    let { data, error } = await supabase
      .from('bookings')
      .insert(payload)
      .select()
      .single();

    // Graceful fallback if building_number column does not exist in Supabase yet
    if (error && (error.code === '42703' || error.message?.includes('building_number'))) {
      const fallbackPayload = { ...payload };
      delete fallbackPayload.building_number;
      if (building_number) {
        fallbackPayload.service_address = `${service_address} (Building/House: ${building_number})`;
      }
      const retry = await supabase
        .from('bookings')
        .insert(fallbackPayload)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      console.error('Error inserting booking into Supabase:', error);
      throw new Error(`Failed to create booking: ${error.message}`);
    }

    if (attachments?.length > 0) {
      try {
        await supabase.from('booking_attachments').insert(attachments.map((att) => ({
          id: uuidv4(),
          booking_id: id,
          file_path: typeof att === 'string' ? att : att.file_path,
          file_type: typeof att === 'object' ? att.file_type || 'image/jpeg' : 'image/jpeg',
          created_at: now,
        })));
      } catch (attErr) {
        console.warn('Could not insert booking attachments:', attErr.message);
      }
    }

    return data;
  },

  update: async (id, updateFields = {}) => {
    const now = new Date().toISOString();
    const payload = { ...updateFields, updated_at: now };
    if (payload.status === 'completed' && !payload.completed_at) {
      payload.completed_at = now;
    }

    const { data, error } = await getSupabase()
      .from('bookings')
      .update(payload)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update booking: ${error.message}`);
    }
    return data;
  },

  updateStatus: async (id, status, extraFields = {}) => {
    return BookingModel.update(id, { status, ...extraFields });
  },

  findActiveByCustomerAndProvider: async (customerId, providerId) => {
    const { data, error } = await getSupabase()
      .from('bookings')
      .select('id, status, scheduled_date, scheduled_start')
      .eq('customer_id', customerId)
      .eq('provider_id', providerId)
      .in('status', ['pending', 'accepted', 'in_progress'])
      .order('created_at', { ascending: false })
      .limit(1);

    if (error && error.code !== 'PGRST116') {
      console.error('Error checking active booking in Supabase:', error);
    }
    return data?.[0] || null;
  },

  findByCustomerId: async (customerId, { status = '', page = 1, limit = 20 } = {}) => {
    let query = getSupabase()
      .from('bookings')
      .select(`
        *,
        provider_profiles(
          users(full_name, phone, profile_image_path)
        ),
        provider_services(title, service_categories(name)),
        reviews(id, rating)
      `, { count: 'exact' })
      .eq('customer_id', customerId);

    if (status) {
      query = status === 'active'
        ? query.in('status', ['pending', 'accepted', 'in_progress'])
        : query.eq('status', status);
    }
    return paginate(query, page, limit);
  },

  findByProviderId: async (providerId, { status = '', page = 1, limit = 20 } = {}) => {
    let query = getSupabase()
      .from('bookings')
      .select(`
        *,
        customer:users!bookings_customer_id_fkey(full_name, email, phone, profile_image_path),
        provider_services(title, service_categories(name)),
        booking_attachments(id, file_path)
      `, { count: 'exact' })
      .eq('provider_id', providerId);

    if (status) query = query.eq('status', status);
    return paginate(query, page, limit);
  },

  findAll: async ({ status = '', page = 1, limit = 20 } = {}) => {
    let query = getSupabase()
      .from('bookings')
      .select(`
        *,
        customer:users!bookings_customer_id_fkey(full_name),
        provider_profiles(users(full_name)),
        provider_services(title, service_categories(name))
      `, { count: 'exact' });

    if (status) query = query.eq('status', status);
    return paginate(query, page, limit);
  },
};
