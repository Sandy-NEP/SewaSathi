import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const BookingModel = {
  findById: async (id) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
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
    if (!data) return null;

    const review = Array.isArray(data.reviews) ? data.reviews[0] : data.reviews;

    return {
      ...data,
      customer_name: data.customer?.full_name,
      customer_email: data.customer?.email,
      customer_phone: data.customer?.phone,
      customer_image: data.customer?.profile_image_path,
      provider_name: data.provider_profiles?.users?.full_name,
      provider_email: data.provider_profiles?.users?.email,
      provider_phone: data.provider_profiles?.users?.phone,
      provider_image: data.provider_profiles?.users?.profile_image_path,
      service_title: data.provider_services?.title,
      category_name: data.provider_services?.service_categories?.name,
      attachments: data.booking_attachments || [],
      review_id: review?.id,
      review_rating: review?.rating,
      review_comment: review?.comment,
    };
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

    // Insert attachments if provided
    if (attachments && attachments.length > 0) {
      try {
        const attachRows = attachments.map((att) => ({
          id: uuidv4(),
          booking_id: id,
          file_path: typeof att === 'string' ? att : att.file_path,
          file_type: typeof att === 'object' ? att.file_type || 'image/jpeg' : 'image/jpeg',
          created_at: now,
        }));
        await supabase.from('booking_attachments').insert(attachRows);
      } catch (attErr) {
        console.warn('Could not insert booking attachments:', attErr.message);
      }
    }

    return data;
  },

  update: async (id, updateFields = {}) => {
    const supabase = getSupabase();
    const now = new Date().toISOString();
    const payload = { ...updateFields, updated_at: now };
    if (payload.status === 'completed' && !payload.completed_at) {
      payload.completed_at = now;
    }

    const { data, error } = await supabase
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
    const supabase = getSupabase();
    const activeStatuses = ['pending', 'accepted', 'in_progress'];
    const { data, error } = await supabase
      .from('bookings')
      .select('id, status, scheduled_date, scheduled_start')
      .eq('customer_id', customerId)
      .eq('provider_id', providerId)
      .in('status', activeStatuses)
      .order('created_at', { ascending: false })
      .limit(1);

    if (error && error.code !== 'PGRST116') {
      console.error('Error checking active booking in Supabase:', error);
    }
    return (data && data.length > 0) ? data[0] : null;
  },

  findByCustomerId: async (customerId, { status = '', page = 1, limit = 20 } = {}) => {
    const supabase = getSupabase();
    let query = supabase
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
      if (status === 'active') {
        query = query.in('status', ['pending', 'accepted', 'in_progress']);
      } else {
        query = query.eq('status', status);
      }
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching customer bookings from Supabase:', error);
      return { bookings: [], total: 0, page, limit, totalPages: 0 };
    }

    const mapped = (data || []).map((b) => {
      const review = Array.isArray(b.reviews) ? b.reviews[0] : b.reviews;
      return {
        ...b,
        provider_name: b.provider_profiles?.users?.full_name,
        provider_phone: b.provider_profiles?.users?.phone,
        provider_image: b.provider_profiles?.users?.profile_image_path,
        service_title: b.provider_services?.title,
        category_name: b.provider_services?.service_categories?.name,
        review_id: review?.id,
        review_rating: review?.rating,
      };
    });

    const total = count || 0;
    return {
      bookings: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },

  findByProviderId: async (providerId, { status = '', page = 1, limit = 20 } = {}) => {
    const supabase = getSupabase();
    let query = supabase
      .from('bookings')
      .select(`
        *,
        customer:users!bookings_customer_id_fkey(full_name, email, phone, profile_image_path),
        provider_services(title, service_categories(name)),
        booking_attachments(id, file_path)
      `, { count: 'exact' })
      .eq('provider_id', providerId);

    if (status) {
      query = query.eq('status', status);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching provider bookings from Supabase:', error);
      return { bookings: [], total: 0, page, limit, totalPages: 0 };
    }

    const mapped = (data || []).map((b) => ({
      ...b,
      customer_name: b.customer?.full_name,
      customer_email: b.customer?.email,
      customer_phone: b.customer?.phone,
      customer_image: b.customer?.profile_image_path,
      service_title: b.provider_services?.title,
      category_name: b.provider_services?.service_categories?.name,
      attachments: b.booking_attachments || [],
    }));

    const total = count || 0;
    return {
      bookings: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },

  findAllAdmin: async (options) => {
    return BookingModel.findAll(options);
  },

  findAll: async ({ status = '', page = 1, limit = 20 } = {}) => {
    const supabase = getSupabase();
    let query = supabase
      .from('bookings')
      .select(`
        *,
        customer:users!bookings_customer_id_fkey(full_name),
        provider_profiles(users(full_name)),
        provider_services(title, service_categories(name))
      `, { count: 'exact' });

    if (status) {
      query = query.eq('status', status);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching all bookings from Supabase:', error);
      return { bookings: [], total: 0, page, limit, totalPages: 0 };
    }

    const mapped = (data || []).map((b) => ({
      ...b,
      customer_name: b.customer?.full_name,
      provider_name: b.provider_profiles?.users?.full_name,
      service_title: b.provider_services?.title,
      category_name: b.provider_services?.service_categories?.name,
    }));

    const total = count || 0;
    return {
      bookings: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },
};
