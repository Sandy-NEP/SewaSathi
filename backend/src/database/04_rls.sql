-- ==============================================================================
-- Supabase Row Level Security (RLS) & Role Permission Configuration
-- Project: oqcmfyvvavkhkurrqqqn
-- Enables RLS on all 11 tables and grants full access to `anon`, `authenticated`, and `service_role`
-- ==============================================================================

-- 1. Grant schema permissions to anon and authenticated roles
GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO anon, authenticated, service_role;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON ROUTINES TO anon, authenticated, service_role;

-- 2. Enable RLS on all 11 tables
ALTER TABLE IF EXISTS users ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS provider_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS provider_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS provider_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS booking_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS provider_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE IF EXISTS notifications ENABLE ROW LEVEL SECURITY;

-- 3. Drop existing policies if already created
DROP POLICY IF EXISTS "Allow anon full access on users" ON users;
DROP POLICY IF EXISTS "Allow anon full access on provider_profiles" ON provider_profiles;
DROP POLICY IF EXISTS "Allow anon full access on service_categories" ON service_categories;
DROP POLICY IF EXISTS "Allow anon full access on provider_services" ON provider_services;
DROP POLICY IF EXISTS "Allow anon full access on service_areas" ON service_areas;
DROP POLICY IF EXISTS "Allow anon full access on provider_availability" ON provider_availability;
DROP POLICY IF EXISTS "Allow anon full access on bookings" ON bookings;
DROP POLICY IF EXISTS "Allow anon full access on booking_attachments" ON booking_attachments;
DROP POLICY IF EXISTS "Allow anon full access on provider_documents" ON provider_documents;
DROP POLICY IF EXISTS "Allow anon full access on reviews" ON reviews;
DROP POLICY IF EXISTS "Allow anon full access on notifications" ON notifications;

-- 4. Create RLS Policies allowing anon and authenticated access
CREATE POLICY "Allow anon full access on users" 
ON users FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on provider_profiles" 
ON provider_profiles FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on service_categories" 
ON service_categories FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on provider_services" 
ON provider_services FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on service_areas" 
ON service_areas FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on provider_availability" 
ON provider_availability FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on bookings" 
ON bookings FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on booking_attachments" 
ON booking_attachments FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on provider_documents" 
ON provider_documents FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on reviews" 
ON reviews FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);

CREATE POLICY "Allow anon full access on notifications" 
ON notifications FOR ALL 
TO anon, authenticated, service_role 
USING (true) 
WITH CHECK (true);
