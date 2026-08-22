-- ==============================================================================
-- HandyPro Local Service Marketplace - Complete Database Setup Script
-- Project Supabase URL: https://oqcmfyvvavkhkurrqqqn.supabase.co
-- Run this entire script in Supabase Dashboard -> SQL Editor -> New Query -> Run
-- ==============================================================================

-- 1. Extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- 2. Drop existing tables and types in reverse dependency order
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS reviews CASCADE;
DROP TABLE IF EXISTS provider_documents CASCADE;
DROP TABLE IF EXISTS booking_attachments CASCADE;
DROP TABLE IF EXISTS bookings CASCADE;
DROP TABLE IF EXISTS provider_availability CASCADE;
DROP TABLE IF EXISTS service_areas CASCADE;
DROP TABLE IF EXISTS provider_services CASCADE;
DROP TABLE IF EXISTS service_categories CASCADE;
DROP TABLE IF EXISTS provider_profiles CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TYPE IF EXISTS user_role CASCADE;

-- 3. USERS TABLE
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    auth_user_id UUID UNIQUE,
    role VARCHAR(20) NOT NULL DEFAULT 'user' CHECK (role IN ('user', 'admin', 'provider')),
    full_name VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255),
    phone VARCHAR(50) UNIQUE,
    profile_image_path TEXT,
    address TEXT,
    building_number VARCHAR(100),
    city VARCHAR(100),
    district VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. PROVIDER PROFILES TABLE
CREATE TABLE provider_profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID UNIQUE NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    bio TEXT,
    experience_years INTEGER DEFAULT 0 CHECK (experience_years >= 0),
    service_area VARCHAR(100),
    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected', 'suspended')),
    average_rating NUMERIC(3, 2) DEFAULT 0.00 CHECK (average_rating >= 0 AND average_rating <= 5),
    total_reviews INTEGER DEFAULT 0 CHECK (total_reviews >= 0),
    completed_jobs INTEGER DEFAULT 0 CHECK (completed_jobs >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 5. SERVICE CATEGORIES TABLE
CREATE TABLE service_categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(100) UNIQUE NOT NULL,
    slug VARCHAR(100) UNIQUE NOT NULL,
    description TEXT,
    icon_name VARCHAR(100) DEFAULT 'Wrench',
    icon_path TEXT,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 6. PROVIDER SERVICES TABLE
CREATE TABLE provider_services (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id UUID NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    category_id UUID NOT NULL REFERENCES service_categories(id) ON DELETE RESTRICT,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    starting_price NUMERIC(10, 2) NOT NULL DEFAULT 0.00 CHECK (starting_price >= 0),
    pricing_type VARCHAR(50) NOT NULL DEFAULT 'starting_from' CHECK (pricing_type IN ('fixed', 'hourly', 'starting_from', 'negotiable')),
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 7. SERVICE AREAS TABLE
CREATE TABLE service_areas (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id UUID NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    city VARCHAR(100) NOT NULL,
    district VARCHAR(100),
    area_name VARCHAR(255),
    radius_km NUMERIC(6, 2) DEFAULT 10.00 CHECK (radius_km >= 0),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 8. PROVIDER AVAILABILITY TABLE
CREATE TABLE provider_availability (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id UUID NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    day_of_week SMALLINT NOT NULL CHECK (day_of_week BETWEEN 0 AND 6),
    start_time TIME NOT NULL DEFAULT '08:00:00',
    end_time TIME NOT NULL DEFAULT '18:00:00',
    is_available BOOLEAN DEFAULT TRUE,
    CONSTRAINT unique_provider_day UNIQUE (provider_id, day_of_week)
);

-- 9. BOOKINGS TABLE
CREATE TABLE bookings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    provider_id UUID NOT NULL REFERENCES provider_profiles(id) ON DELETE RESTRICT,
    provider_service_id UUID REFERENCES provider_services(id) ON DELETE SET NULL,
    issue_description TEXT NOT NULL,
    service_address TEXT NOT NULL,
    building_number VARCHAR(100),
    city VARCHAR(100),
    district VARCHAR(100),
    scheduled_date DATE NOT NULL,
    scheduled_start TIME NOT NULL,
    scheduled_end TIME,
    status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'accepted', 'rejected', 'cancelled', 'in_progress', 'completed', 'no_show')),
    estimated_price NUMERIC(10, 2) CHECK (estimated_price >= 0),
    final_price NUMERIC(10, 2) CHECK (final_price >= 0),
    customer_note TEXT,
    provider_note TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    completed_at TIMESTAMP WITH TIME ZONE
);

-- 10. BOOKING ATTACHMENTS TABLE
CREATE TABLE booking_attachments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    file_path TEXT NOT NULL,
    file_type VARCHAR(100),
    file_size INTEGER,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 11. PROVIDER DOCUMENTS TABLE
CREATE TABLE provider_documents (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    provider_id UUID NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    document_type VARCHAR(50) NOT NULL CHECK (document_type IN ('nid_front', 'nid_back', 'service_certificate', 'experience_certificate', 'other')),
    file_path TEXT NOT NULL,
    verification_status VARCHAR(20) NOT NULL DEFAULT 'pending' CHECK (verification_status IN ('pending', 'approved', 'rejected')),
    admin_note TEXT,
    reviewed_by UUID REFERENCES users(id) ON DELETE SET NULL,
    reviewed_at TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 12. REVIEWS TABLE
CREATE TABLE reviews (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    booking_id UUID UNIQUE NOT NULL REFERENCES bookings(id) ON DELETE CASCADE,
    customer_id UUID NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    provider_id UUID NOT NULL REFERENCES provider_profiles(id) ON DELETE CASCADE,
    rating INTEGER NOT NULL CHECK (rating BETWEEN 1 AND 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 13. NOTIFICATIONS TABLE
CREATE TABLE notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    type VARCHAR(100) NOT NULL,
    title VARCHAR(255) NOT NULL,
    message TEXT NOT NULL,
    reference_type VARCHAR(50),
    reference_id UUID,
    is_read BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- INDEXES
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_provider_profiles_verification_status ON provider_profiles(verification_status);
CREATE INDEX idx_provider_services_category_id ON provider_services(category_id);
CREATE INDEX idx_provider_services_provider_id ON provider_services(provider_id);
CREATE INDEX idx_service_areas_city ON service_areas(city);
CREATE INDEX idx_bookings_customer_id ON bookings(customer_id);
CREATE INDEX idx_bookings_provider_id ON bookings(provider_id);
CREATE INDEX idx_bookings_status ON bookings(status);
CREATE INDEX idx_reviews_provider_id ON reviews(provider_id);
CREATE INDEX idx_notifications_user_unread ON notifications(user_id, is_read);

-- TRIGGERS & FUNCTIONS
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at BEFORE UPDATE ON users FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_provider_profiles_updated_at ON provider_profiles;
CREATE TRIGGER trg_provider_profiles_updated_at BEFORE UPDATE ON provider_profiles FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_provider_services_updated_at ON provider_services;
CREATE TRIGGER trg_provider_services_updated_at BEFORE UPDATE ON provider_services FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON bookings;
CREATE TRIGGER trg_bookings_updated_at BEFORE UPDATE ON bookings FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON reviews;
CREATE TRIGGER trg_reviews_updated_at BEFORE UPDATE ON reviews FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Rating auto-recalculation
CREATE OR REPLACE FUNCTION recalculate_provider_rating()
RETURNS TRIGGER AS $$
DECLARE
    target_provider_id UUID;
    new_avg NUMERIC(3, 2);
    new_count INTEGER;
BEGIN
    IF (TG_OP = 'DELETE') THEN
        target_provider_id := OLD.provider_id;
    ELSE
        target_provider_id := NEW.provider_id;
    END IF;

    SELECT 
        COALESCE(ROUND(AVG(rating)::numeric, 2), 0.00),
        COUNT(id)
    INTO 
        new_avg, 
        new_count
    FROM reviews
    WHERE provider_id = target_provider_id;

    UPDATE provider_profiles
    SET 
        average_rating = new_avg,
        total_reviews = new_count,
        updated_at = NOW()
    WHERE id = target_provider_id;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_recalculate_provider_rating ON reviews;
CREATE TRIGGER trg_recalculate_provider_rating
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW EXECUTE FUNCTION recalculate_provider_rating();

-- Completed jobs auto-update
CREATE OR REPLACE FUNCTION update_provider_completed_jobs()
RETURNS TRIGGER AS $$
DECLARE
    target_provider_id UUID;
    new_completed_count INTEGER;
BEGIN
    IF (NEW.status = 'completed' AND (OLD.status IS DISTINCT FROM 'completed')) THEN
        target_provider_id := NEW.provider_id;
        IF NEW.completed_at IS NULL THEN
            NEW.completed_at := NOW();
        END IF;

        SELECT COUNT(id)
        INTO new_completed_count
        FROM bookings
        WHERE provider_id = target_provider_id AND status = 'completed';

        UPDATE provider_profiles
        SET 
            completed_jobs = new_completed_count,
            updated_at = NOW()
        WHERE id = target_provider_id;
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_update_provider_completed_jobs ON bookings;
CREATE TRIGGER trg_update_provider_completed_jobs
BEFORE UPDATE ON bookings
FOR EACH ROW EXECUTE FUNCTION update_provider_completed_jobs();

-- Sync user role when provider profile is approved or removed
CREATE OR REPLACE FUNCTION sync_provider_user_role()
RETURNS TRIGGER AS $$
BEGIN
    IF (TG_OP = 'DELETE') THEN
        UPDATE users
        SET role = 'user', updated_at = NOW()
        WHERE id = OLD.user_id AND role = 'provider';
        RETURN OLD;
    ELSIF (TG_OP = 'INSERT' OR TG_OP = 'UPDATE') THEN
        IF (NEW.verification_status = 'approved') THEN
            UPDATE users
            SET role = 'provider', updated_at = NOW()
            WHERE id = NEW.user_id AND role != 'admin';
        ELSIF (NEW.verification_status IN ('rejected') AND (TG_OP = 'UPDATE' AND OLD.verification_status IS DISTINCT FROM NEW.verification_status)) THEN
            UPDATE users
            SET role = 'user', updated_at = NOW()
            WHERE id = NEW.user_id AND role = 'provider';
        END IF;
        RETURN NEW;
    END IF;
    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trg_sync_provider_user_role ON provider_profiles;
CREATE TRIGGER trg_sync_provider_user_role
AFTER INSERT OR UPDATE OR DELETE ON provider_profiles
FOR EACH ROW EXECUTE FUNCTION sync_provider_user_role();

-- ROW LEVEL SECURITY (RLS) POLICIES
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_services ENABLE ROW LEVEL SECURITY;
ALTER TABLE service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_availability ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE booking_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE provider_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

GRANT USAGE ON SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated, service_role;
GRANT ALL ON ALL ROUTINES IN SCHEMA public TO anon, authenticated, service_role;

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

CREATE POLICY "Allow anon full access on users" ON users FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on provider_profiles" ON provider_profiles FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on service_categories" ON service_categories FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on provider_services" ON provider_services FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on service_areas" ON service_areas FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on provider_availability" ON provider_availability FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on bookings" ON bookings FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on booking_attachments" ON booking_attachments FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on provider_documents" ON provider_documents FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on reviews" ON reviews FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);
CREATE POLICY "Allow anon full access on notifications" ON notifications FOR ALL TO anon, authenticated, service_role USING (true) WITH CHECK (true);

-- SEED DATA
INSERT INTO service_categories (id, name, slug, description, icon_name, is_active) VALUES
('c0000000-0000-0000-0000-000000000001', 'Plumber', 'plumber', 'Pipe fixing, leak repairs, drainage, bathroom fitting, and water supply solutions.', 'Wrench', TRUE),
('c0000000-0000-0000-0000-000000000002', 'Electrician', 'electrician', 'Wiring, switchboard repair, appliance installation, MCB troubleshooting, and fixture setup.', 'Zap', TRUE),
('c0000000-0000-0000-0000-000000000003', 'Carpenter', 'carpenter', 'Furniture repair, custom woodwork, door/window fitting, modular kitchen assembly.', 'Hammer', TRUE),
('c0000000-0000-0000-0000-000000000004', 'Computer Technician', 'computer-technician', 'PC/Laptop hardware troubleshooting, OS install, virus removal, networking setup.', 'Laptop', TRUE),
('c0000000-0000-0000-0000-000000000005', 'AC Repairer', 'ac-repairer', 'Air conditioner servicing, gas refilling, cooling repair, installation and uninstallation.', 'Fan', TRUE),
('c0000000-0000-0000-0000-000000000006', 'Mobile Repairer', 'mobile-repairer', 'Smartphone screen replacement, battery fixing, charging port repair, water damage recovery.', 'Smartphone', TRUE),
('c0000000-0000-0000-0000-000000000007', 'Painter', 'painter', 'Interior/exterior wall painting, waterproofing, putty finish, texture painting.', 'Paintbrush', TRUE),
('c0000000-0000-0000-0000-000000000008', 'Photographer', 'photographer', 'Events, weddings, portrait photography, product shoots, and drone videography.', 'Camera', TRUE),
('c0000000-0000-0000-0000-000000000009', 'Tutor', 'tutor', 'Home tutoring for math, science, languages, coding, music, and test prep.', 'GraduationCap', TRUE),
('c0000000-0000-0000-0000-000000000010', 'Cleaner', 'cleaner', 'Deep home cleaning, sofa/carpet shampooing, kitchen degreasing, office sanitation.', 'Sparkles', TRUE),
('c0000000-0000-0000-0000-000000000011', 'Mechanic', 'mechanic', 'Two-wheeler and four-wheeler breakdown service, engine tuning, oil change, tyre puncture.', 'Car', TRUE)
ON CONFLICT (slug) DO NOTHING;

-- Seed Admin User (Email: admin@handypro.com, Password: Password123!)
INSERT INTO users (id, role, full_name, email, password, phone, city, district) VALUES
('u0000000-0000-0000-0000-000000000001', 'admin', 'System Administrator', 'admin@handypro.com', 'Password123!', '+977-9800000000', 'Kathmandu', 'Kathmandu')
ON CONFLICT (email) DO NOTHING;

-- Seed Demo Users (Password: Password123!)
INSERT INTO users (id, role, full_name, email, password, phone, city, district, address) VALUES
('u0000000-0000-0000-0000-000000000002', 'user', 'Ram Sharma (Plumber & Customer)', 'ram.plumber@handypro.com', 'Password123!', '+977-9841111111', 'Kathmandu', 'Kathmandu', 'Baneshwor, Ward 10'),
('u0000000-0000-0000-0000-000000000003', 'user', 'Sita Verma (Electrician)', 'sita.electrician@handypro.com', 'Password123!', '+977-9842222222', 'Lalitpur', 'Lalitpur', 'Pulchowk, Ward 3'),
('u0000000-0000-0000-0000-000000000004', 'user', 'Bikash Thapa (IT Specialist)', 'bikash.tech@handypro.com', 'Password123!', '+977-9843333333', 'Kathmandu', 'Kathmandu', 'Putalisadak, Ward 28'),
('u0000000-0000-0000-0000-000000000005', 'user', 'Hari Prasad (Customer)', 'customer@handypro.com', 'Password123!', '+977-9844444444', 'Bhaktapur', 'Bhaktapur', 'Suryabinayak, Ward 5'),
('u0000000-0000-0000-0000-000000000006', 'user', 'Ramesh KC (AC Specialist - Pending)', 'ramesh.pending@handypro.com', 'Password123!', '+977-9845555555', 'Kathmandu', 'Kathmandu', 'Koteshwor, Ward 32')
ON CONFLICT (email) DO NOTHING;

-- Seed Provider Profiles
INSERT INTO provider_profiles (id, user_id, bio, experience_years, verification_status, average_rating, total_reviews, completed_jobs) VALUES
('p0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000002', 'Certified master plumber with over 8 years experience in residential and commercial pipefitting, sanitary repairs, and leak diagnostics.', 8, 'approved', 4.90, 48, 52),
('p0000000-0000-0000-0000-000000000002', 'u0000000-0000-0000-0000-000000000003', 'Licensed electrical engineer & technician specializing in modern home wiring, circuit breaker diagnosis, and emergency electrical fixes.', 6, 'approved', 4.85, 34, 39),
('p0000000-0000-0000-0000-000000000003', 'u0000000-0000-0000-0000-000000000004', 'Hardware engineer offering fast on-site laptop repair, motherboard diagnostic, SSD upgrades, and home Wi-Fi setup.', 5, 'approved', 4.95, 29, 31),
('p0000000-0000-0000-0000-000000000004', 'u0000000-0000-0000-0000-000000000006', 'HVAC certified technician for residential split AC installation, gas refilling, and seasonal service.', 4, 'pending', 0.00, 0, 0)
ON CONFLICT (user_id) DO NOTHING;

-- Seed Provider Services
INSERT INTO provider_services (id, provider_id, category_id, title, description, starting_price, pricing_type, is_active) VALUES
('s0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Bathroom Leakage & Pipe Repair', 'Comprehensive detection and repair of leaking water pipes, faucets, flush tanks, and drainage blocks.', 500.00, 'starting_from', TRUE),
('s0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Water Motor & Overhead Tank Installation', 'Installation, wiring coordination, and pressure testing for residential water pump motors and tanks.', 1200.00, 'fixed', TRUE),
('s0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Emergency Short Circuit & MCB Tripping Fix', 'Rapid troubleshooting of burnt sockets, short circuits, tripped main breakers, and power loss.', 600.00, 'starting_from', TRUE),
('s0000000-0000-0000-0000-000000000004', 'p0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Full Room Electrical Wiring & Fixture Setup', 'Complete concealed wiring, ceiling fan, LED panel light, and modular switchboard installations.', 1500.00, 'starting_from', TRUE),
('s0000000-0000-0000-0000-000000000005', 'p0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000004', 'Laptop Screen & Keyboard Replacement', 'Original display replacement and keyboard fixing for Dell, HP, Lenovo, Asus, and Apple MacBooks.', 800.00, 'starting_from', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Seed Service Areas
INSERT INTO service_areas (id, provider_id, city, district, area_name, radius_km) VALUES
('a0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000001', 'Kathmandu', 'Kathmandu', 'Baneshwor, Maitighar, Koteshwor, Chabahil', 15.00),
('a0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000002', 'Lalitpur', 'Lalitpur', 'Pulchowk, Jawalakhel, Kupondole, Sanepa', 12.00),
('a0000000-0000-0000-0000-000000000003', 'p0000000-0000-0000-0000-000000000003', 'Kathmandu', 'Kathmandu', 'Entire Kathmandu Valley & Lalitpur Hubs', 20.00)
ON CONFLICT (id) DO NOTHING;

-- Seed Provider Availability
INSERT INTO provider_availability (provider_id, day_of_week, start_time, end_time, is_available) VALUES
('p0000000-0000-0000-0000-000000000001', 1, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 2, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 3, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 4, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 5, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 6, '09:00:00', '16:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 0, '10:00:00', '14:00:00', FALSE)
ON CONFLICT (provider_id, day_of_week) DO NOTHING;

-- Seed Sample Completed Booking & Review
INSERT INTO bookings (id, customer_id, provider_id, provider_service_id, issue_description, service_address, city, district, scheduled_date, scheduled_start, status, estimated_price, final_price, completed_at) VALUES
('b0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000005', 'p0000000-0000-0000-0000-000000000001', 's0000000-0000-0000-0000-000000000001', 'Kitchen sink drain was leaking heavily under the counter.', 'Suryabinayak, Bhaktapur', 'Bhaktapur', 'Bhaktapur', CURRENT_DATE - INTERVAL '3 days', '10:00:00', 'completed', 500.00, 550.00, NOW() - INTERVAL '3 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews (id, booking_id, customer_id, provider_id, rating, comment, created_at) VALUES
('r0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000005', 'p0000000-0000-0000-0000-000000000001', 5, 'Ram arrived right on time and fixed the sink drain pipe in under 30 minutes. Extremely professional and courteous!', NOW() - INTERVAL '3 days')
ON CONFLICT (booking_id) DO NOTHING;
