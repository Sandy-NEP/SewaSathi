import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const UserModel = {
  findById: async (id) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', id)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Database error fetching user by ID: ${error.message}`);
    }
    return data || null;
  },

  findByEmail: async (email) => {
    if (!email) return null;
    const cleanEmail = email.trim().toLowerCase();
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .ilike('email', cleanEmail)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Database error fetching user: ${error.message}`);
    }
    return data || null;
  },

  findByPhone: async (phone) => {
    if (!phone) return null;
    const cleanPhone = phone.trim();
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('phone', cleanPhone)
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        return null;
      }
      throw new Error(`Database error fetching user by phone: ${error.message}`);
    }
    return data || null;
  },


  create: async (userData) => {
    const supabase = getSupabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      auth_user_id = null,
      role = 'user',
      full_name,
      email,
      password,
      password_hash,
      phone = null,
      profile_image_path = null,
      address = null,
      building_number = null,
      city = null,
      district = null,
    } = userData;

    const payload = {
      id,
      auth_user_id,
      role,
      full_name,
      email,
      password: password || password_hash,
      phone,
      profile_image_path,
      address,
      building_number,
      city,
      district,
      created_at: now,
      updated_at: now,
    };

    const { data, error } = await supabase
      .from('users')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create user in Supabase: ${error.message}`);
    }
    return data;
  },

  update: async (id, updateFields) => {
    const supabase = getSupabase();
    const now = new Date().toISOString();

    let { data, error } = await supabase
      .from('users')
      .update({ ...updateFields, updated_at: now })
      .eq('id', id)
      .select()
      .single();

    // Fallback if building_number does not exist in users table yet
    if (error && (error.code === '42703' || error.message?.includes('building_number'))) {
      const fallbackFields = { ...updateFields };
      delete fallbackFields.building_number;
      const retry = await supabase
        .from('users')
        .update({ ...fallbackFields, updated_at: now })
        .eq('id', id)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(`Failed to update user: ${error.message}`);
    }
    return data;
  },

  findAll: async ({ search = '', role = '', page = 1, limit = 20 } = {}) => {
    const supabase = getSupabase();
    let query = supabase.from('users').select('*', { count: 'exact' });

    if (search) {
      query = query.or(`full_name.ilike.%${search}%,email.ilike.%${search}%,phone.ilike.%${search}%`);
    }

    if (role) {
      query = query.eq('role', role);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      throw new Error(`Failed to list users from Supabase: ${error.message}`);
    }

    const total = count || 0;
    return {
      users: (data || []).map(({ password, password_hash, ...u }) => u),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  },
};
