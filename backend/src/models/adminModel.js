import { getSupabase } from '../config/database.js';
import { documentLabel } from '../utils/constants.js';

const mapProvider = (p, { pricing = false, labelDocuments = false } = {}) => {
  const primaryService = p.provider_services?.[0];
  const categoryName =
    primaryService?.service_categories?.name ||
    primaryService?.title?.replace(' Services', '') ||
    'General Service';

  return {
    ...p,
    full_name: p.users?.full_name || 'Anonymous User',
    email: p.users?.email || '',
    phone: p.users?.phone || '',
    city: p.users?.city || '',
    district: p.users?.district || '',
    address: p.users?.address || '',
    profile_image_path: p.users?.profile_image_path || null,
    category_name: categoryName,
    service_title: primaryService?.title || categoryName,
    ...(pricing ? { starting_price: primaryService?.starting_price || 500 } : {}),
    documents: labelDocuments
      ? (p.provider_documents || []).map((d) => ({ ...d, document_name: documentLabel(d.document_type) }))
      : (p.provider_documents || []),
  };
};

const paginated = (data, count, page, limit, mapper) => {
  const total = count || 0;
  return {
    providers: (data || []).map(mapper),
    total,
    page,
    limit,
    totalPages: Math.ceil(total / limit) || 1,
  };
};

export const AdminModel = {
  getDashboardStats: async () => {
    const supabase = getSupabase();
    const keys = [
      'totalUsers',
      'totalProviders',
      'pendingProviders',
      'totalBookings',
      'completedBookings',
      'totalReviews',
      'totalCategories',
    ];

    const results = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('provider_profiles').select('*', { count: 'exact', head: true }).eq('verification_status', 'approved'),
      supabase.from('provider_profiles').select('*', { count: 'exact', head: true }).eq('verification_status', 'pending'),
      supabase.from('bookings').select('*', { count: 'exact', head: true }),
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('reviews').select('*', { count: 'exact', head: true }),
      supabase.from('service_categories').select('*', { count: 'exact', head: true }),
    ]);

    return Object.fromEntries(keys.map((key, i) => [key, results[i].count || 0]));
  },

  getPendingProviders: async ({ page = 1, limit = 20 } = {}) => {
    const from = (page - 1) * limit;
    const { data, count, error } = await getSupabase()
      .from('provider_profiles')
      .select(`
        *,
        users(full_name, email, phone, city, district, address, profile_image_path),
        provider_services(
          id,
          title,
          description,
          starting_price,
          category_id,
          service_categories(id, name, slug, icon_name)
        ),
        provider_documents(id, document_type, file_path, verification_status, created_at)
      `, { count: 'exact' })
      .eq('verification_status', 'pending')
      .order('created_at', { ascending: true })
      .range(from, from + limit - 1);

    if (error) {
      console.error('Error fetching pending providers from Supabase:', error);
      return { providers: [], total: 0, page, limit, totalPages: 0 };
    }

    return paginated(data, count, page, limit, (p) =>
      mapProvider(p, { pricing: true, labelDocuments: true })
    );
  },

  getAllProviders: async ({ status = '', search = '', page = 1, limit = 20 } = {}) => {
    let query = getSupabase()
      .from('provider_profiles')
      .select(`
        *,
        users(full_name, email, phone, city, district, address, profile_image_path),
        provider_services(
          id,
          title,
          category_id,
          service_categories(name)
        ),
        provider_documents(id, document_type, file_path, verification_status)
      `, { count: 'exact' });

    if (status) query = query.eq('verification_status', status);
    if (search) query = query.or(`users.full_name.ilike.%${search}%,users.email.ilike.%${search}%`);

    const from = (page - 1) * limit;
    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, from + limit - 1);

    if (error) {
      console.error('Error fetching all providers from Supabase:', error);
      return { providers: [], total: 0, page, limit, totalPages: 0 };
    }

    return paginated(data, count, page, limit, mapProvider);
  },
};
