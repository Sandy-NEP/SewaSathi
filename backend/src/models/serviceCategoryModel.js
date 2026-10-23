import { getSupabase } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export const DEFAULT_CATEGORIES = [
  { id: 'c0000000-0000-0000-0000-000000000001', name: 'Plumber', slug: 'plumber', description: 'Pipe fixing, leak repairs, drainage, bathroom fitting, and water supply solutions.', icon_name: 'Wrench', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000002', name: 'Electrician', slug: 'electrician', description: 'Wiring, switchboard repair, appliance installation, MCB troubleshooting, and fixture setup.', icon_name: 'Zap', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000003', name: 'Carpenter', slug: 'carpenter', description: 'Furniture repair, custom woodwork, door/window fitting, modular kitchen assembly.', icon_name: 'Hammer', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000004', name: 'Computer Technician', slug: 'computer-technician', description: 'PC/Laptop hardware troubleshooting, OS install, virus removal, networking setup.', icon_name: 'Laptop', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000005', name: 'AC Repairer', slug: 'ac-repairer', description: 'Air conditioner servicing, gas refilling, cooling repair, installation and uninstallation.', icon_name: 'Fan', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000006', name: 'Mobile Repairer', slug: 'mobile-repairer', description: 'Smartphone screen replacement, battery fixing, charging port repair, water damage recovery.', icon_name: 'Smartphone', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000007', name: 'Painter', slug: 'painter', description: 'Interior/exterior wall painting, waterproofing, putty finish, texture painting.', icon_name: 'Paintbrush', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000008', name: 'Photographer', slug: 'photographer', description: 'Events, weddings, portrait photography, product shoots, and drone videography.', icon_name: 'Camera', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000009', name: 'Tutor', slug: 'tutor', description: 'Home tutoring for math, science, languages, coding, music, and test prep.', icon_name: 'GraduationCap', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000010', name: 'Cleaner', slug: 'cleaner', description: 'Deep home cleaning, sofa/carpet shampooing, kitchen degreasing, office sanitation.', icon_name: 'Sparkles', is_active: true },
  { id: 'c0000000-0000-0000-0000-000000000011', name: 'Mechanic', slug: 'mechanic', description: 'Two-wheeler and four-wheeler breakdown service, engine tuning, oil change, tyre puncture.', icon_name: 'Car', is_active: true },
];

const findOne = async (column, value) => {
  try {
    const { data, error } = await getSupabase()
      .from('service_categories')
      .select('*')
      .eq(column, value)
      .single();

    if (!error && data) return data;
  } catch {
    // Fall back to the bundled category list.
  }
  return DEFAULT_CATEGORIES.find((c) => c[column] === value) || null;
};

const withProviderCounts = async (categories) => {
  try {
    const { data, error } = await getSupabase()
      .from('provider_services')
      .select('provider_id, category_id, provider_profiles!inner(verification_status)')
      .eq('is_active', true);
    if (error) return categories;

    const counts = new Map();
    (data || []).forEach((row) => {
      if (row.provider_profiles?.verification_status !== 'approved') return;
      if (!counts.has(row.category_id)) counts.set(row.category_id, new Set());
      counts.get(row.category_id).add(row.provider_id);
    });
    return categories.map((category) => ({
      ...category,
      provider_count: counts.get(category.id)?.size || 0,
    }));
  } catch {
    return categories;
  }
};

export const ServiceCategoryModel = {
  findAll: async ({ activeOnly = true } = {}) => {
    try {
      const supabase = getSupabase();
      let query = supabase.from('service_categories').select('*').order('name', { ascending: true });

      if (activeOnly) query = query.eq('is_active', true);

      const { data, error } = await query;
      if (!error && data?.length > 0) return withProviderCounts(data);
      if (!error && data?.length === 0) {
        try {
          await supabase.from('service_categories').insert(DEFAULT_CATEGORIES);
        } catch {
          // Seeding is best-effort.
        }
      }
    } catch (err) {
      console.warn('Supabase service_categories query fallback to standard categories:', err.message);
    }

    return activeOnly ? DEFAULT_CATEGORIES.filter((c) => c.is_active) : DEFAULT_CATEGORIES;
  },

  findById: (id) => findOne('id', id),
  findBySlug: (slug) => findOne('slug', slug),

  create: async (categoryData) => {
    const { name, slug, description = null, icon_name = 'Wrench', icon_path = null, is_active = true } = categoryData;

    const { data, error } = await getSupabase()
      .from('service_categories')
      .insert({
        id: uuidv4(),
        name,
        slug,
        description,
        icon_name,
        icon_path,
        is_active,
        created_at: new Date().toISOString(),
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create category: ${error.message}`);
    }
    return data;
  },

  update: async (id, updateFields) => {
    const { name, slug, description, icon_name, icon_path, is_active } = updateFields;
    const fields = Object.fromEntries(
      Object.entries({ name, slug, description, icon_name, icon_path, is_active })
        .filter(([, value]) => value !== undefined)
    );

    const { data, error } = await getSupabase()
      .from('service_categories')
      .update(fields)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update category: ${error.message}`);
    }
    return data;
  },
};
