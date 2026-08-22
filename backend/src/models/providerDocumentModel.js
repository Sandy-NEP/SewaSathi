import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const ProviderDocumentModel = {
  findByProviderId: async (providerId) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('provider_documents')
      .select('*')
      .eq('provider_id', providerId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching provider documents:', error);
      return [];
    }
    return data || [];
  },

  create: async (docData) => {
    const supabase = getSupabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const {
      provider_id,
      document_type,
      file_path,
      document_name = null,
      verification_status = 'pending',
      admin_note = null,
    } = docData;

    const payload = {
      id,
      provider_id,
      document_type,
      file_path,
      verification_status,
      admin_note,
      created_at: now,
    };

    const { data, error } = await supabase
      .from('provider_documents')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to upload provider document: ${error.message}`);
    }
    return { ...data, document_name: document_name || document_type };
  },

  update: async (id, updateFields) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('provider_documents')
      .update(updateFields)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.warn('Document update note:', error.message);
    }
    return data;
  },

  updateVerification: async (id, status, adminNote = null, reviewedBy = null) => {
    const supabase = getSupabase();
    const now = new Date().toISOString();
    const isValidUUID = typeof reviewedBy === 'string' && /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(reviewedBy);

    const { data, error } = await supabase
      .from('provider_documents')
      .update({
        verification_status: status,
        admin_note: adminNote,
        reviewed_by: isValidUUID ? reviewedBy : null,
        reviewed_at: now,
      })
      .eq('id', id)
      .select()
      .single();

    if (error) {
      console.warn('Failed to update document status:', error.message);
    }
    return data;
  },

  findAllAdmin: async (options) => {
    return ProviderDocumentModel.findAll(options);
  },

  findAll: async ({ status = '', page = 1, limit = 50 } = {}) => {
    const supabase = getSupabase();
    let query = supabase
      .from('provider_documents')
      .select(`
        *,
        provider_profiles(
          id,
          user_id,
          verification_status,
          users(full_name, email, phone, city, district, profile_image_path)
        )
      `, { count: 'exact' });

    if (status) {
      query = query.eq('verification_status', status);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching admin documents:', error);
      return { documents: [], total: 0, page, limit, totalPages: 0 };
    }

    const mapped = (data || []).map((d) => ({
      ...d,
      document_name: d.document_type === 'nid_front' 
        ? 'Citizenship / National ID (Front)' 
        : d.document_type === 'nid_back' 
        ? 'Citizenship / National ID (Back)' 
        : d.document_type === 'service_certificate'
        ? 'Professional / Trade Certificate'
        : d.document_type === 'experience_certificate'
        ? 'Experience Certificate'
        : d.document_type?.replace(/_/g, ' '),
      provider_name: d.provider_profiles?.users?.full_name || 'Provider',
      provider_email: d.provider_profiles?.users?.email || '',
      provider_phone: d.provider_profiles?.users?.phone || '',
      provider_city: d.provider_profiles?.users?.city || '',
      provider_district: d.provider_profiles?.users?.district || '',
      provider_profile_image: d.provider_profiles?.users?.profile_image_path || null,
      provider_verification_status: d.provider_profiles?.verification_status || 'pending',
    }));

    const total = count || 0;
    return {
      documents: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },
};
