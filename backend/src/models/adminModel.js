import { getSupabase } from '../config/database.js';

export const AdminModel = {
  getDashboardStats: async () => {
    const supabase = getSupabase();

    const [
      { count: totalUsers },
      { count: totalProviders },
      { count: pendingProviders },
      { count: totalBookings },
      { count: completedBookings },
      { count: totalReviews },
      { count: totalCategories },
    ] = await Promise.all([
      supabase.from('users').select('*', { count: 'exact', head: true }),
      supabase.from('provider_profiles').select('*', { count: 'exact', head: true }).eq('verification_status', 'approved'),
      supabase.from('provider_profiles').select('*', { count: 'exact', head: true }).eq('verification_status', 'pending'),
      supabase.from('bookings').select('*', { count: 'exact', head: true }),
      supabase.from('bookings').select('*', { count: 'exact', head: true }).eq('status', 'completed'),
      supabase.from('reviews').select('*', { count: 'exact', head: true }),
      supabase.from('service_categories').select('*', { count: 'exact', head: true }),
    ]);

    return {
      totalUsers: totalUsers || 0,
      totalProviders: totalProviders || 0,
      pendingProviders: pendingProviders || 0,
      totalBookings: totalBookings || 0,
      completedBookings: completedBookings || 0,
      totalReviews: totalReviews || 0,
      totalCategories: totalCategories || 0,
    };
  },

  getPendingProviders: async ({ page = 1, limit = 20 } = {}) => {
    const supabase = getSupabase();
    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await supabase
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
      .range(from, to);

    if (error) {
      console.error('Error fetching pending providers from Supabase:', error);
      return { providers: [], total: 0, page, limit, totalPages: 0 };
    }

    const mapped = (data || []).map((p) => {
      const primaryService = p.provider_services?.[0];
      const categoryName = primaryService?.service_categories?.name || primaryService?.title?.replace(' Services', '') || 'General Service';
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
        starting_price: primaryService?.starting_price || 500,
        documents: (p.provider_documents || []).map((d) => ({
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
        })),
      };
    });

    const total = count || 0;
    return {
      providers: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },

  getAllProviders: async ({ status = '', search = '', page = 1, limit = 20 } = {}) => {
    const supabase = getSupabase();
    let query = supabase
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

    if (status) {
      query = query.eq('verification_status', status);
    }

    if (search) {
      query = query.or(`users.full_name.ilike.%${search}%,users.email.ilike.%${search}%`);
    }

    const from = (page - 1) * limit;
    const to = from + limit - 1;

    const { data, count, error } = await query
      .order('created_at', { ascending: false })
      .range(from, to);

    if (error) {
      console.error('Error fetching all providers from Supabase:', error);
      return { providers: [], total: 0, page, limit, totalPages: 0 };
    }

    const mapped = (data || []).map((p) => {
      const primaryService = p.provider_services?.[0];
      const categoryName = primaryService?.service_categories?.name || primaryService?.title?.replace(' Services', '') || 'General Service';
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
        documents: p.provider_documents || [],
      };
    });

    const total = count || 0;
    return {
      providers: mapped,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit) || 1,
    };
  },
};
