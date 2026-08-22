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

export const ServiceCategoryModel = {
  findAll: async ({ activeOnly = true } = {}) => {
    try {
      const supabase = getSupabase();
      let query = supabase.from('service_categories').select('*').order('name', { ascending: true });

      if (activeOnly) {
        query = query.eq('is_active', true);
      }

      const { data, error } = await query;
      if (!error && data && data.length > 0) {
        return data;
      }

      // If database is empty or seeding is needed, try to seed
      if (!error && data && data.length === 0) {
        try {
          await supabase.from('service_categories').insert(DEFAULT_CATEGORIES);
        } catch (e) {}
      }
    } catch (err) {
      console.warn('Supabase service_categories query fallback to standard categories:', err.message);
    }

    return activeOnly ? DEFAULT_CATEGORIES.filter((c) => c.is_active) : DEFAULT_CATEGORIES;
  },

  findById: async (id) => {
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('service_categories')
        .select('*')
        .eq('id', id)
        .single();

      if (!error && data) return data;
    } catch (err) {}

    return DEFAULT_CATEGORIES.find((c) => c.id === id) || null;
  },

  findBySlug: async (slug) => {
    try {
      const supabase = getSupabase();
      const { data, error } = await supabase
        .from('service_categories')
        .select('*')
        .eq('slug', slug)
        .single();

      if (!error && data) return data;
    } catch (err) {}

    return DEFAULT_CATEGORIES.find((c) => c.slug === slug) || null;
  },

  create: async (categoryData) => {
    const supabase = getSupabase();
    const id = uuidv4();
    const now = new Date().toISOString();
    const { name, slug, description = null, icon_name = 'Wrench', icon_path = null, is_active = true } = categoryData;

    const payload = {
      id,
      name,
      slug,
      description,
      icon_name,
      icon_path,
      is_active,
      created_at: now,
    };

    const { data, error } = await supabase
      .from('service_categories')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to create category: ${error.message}`);
    }
    return data;
  },

  update: async (id, updateFields) => {
    const supabase = getSupabase();
    const { data, error } = await supabase
      .from('service_categories')
      .update(updateFields)
      .eq('id', id)
      .select()
      .single();

    if (error) {
      throw new Error(`Failed to update category: ${error.message}`);
    }
    return data;
  },
};
