-- Initial Seed Data for Local Service Platform

-- 1. SEED SERVICE CATEGORIES (11 Initial Categories)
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

-- 2. SEED ADMIN USER (Password: Password123!)
INSERT INTO users (id, role, full_name, email, password, phone, city, district) VALUES
('u0000000-0000-0000-0000-000000000001', 'admin', 'System Administrator', 'admin@handypro.com', 'Password123!', '+977-9800000000', 'Kathmandu', 'Kathmandu')
ON CONFLICT (email) DO NOTHING;

-- 3. SEED DEMO USERS (Password: Password123!)
INSERT INTO users (id, role, full_name, email, password, phone, city, district, address) VALUES
('u0000000-0000-0000-0000-000000000002', 'user', 'Ram Sharma (Plumber & Customer)', 'ram.plumber@handypro.com', 'Password123!', '+977-9841111111', 'Kathmandu', 'Kathmandu', 'Baneshwor, Ward 10'),
('u0000000-0000-0000-0000-000000000003', 'user', 'Sita Verma (Electrician)', 'sita.electrician@handypro.com', 'Password123!', '+977-9842222222', 'Lalitpur', 'Lalitpur', 'Pulchowk, Ward 3'),
('u0000000-0000-0000-0000-000000000004', 'user', 'Bikash Thapa (IT Specialist)', 'bikash.tech@handypro.com', 'Password123!', '+977-9843333333', 'Kathmandu', 'Kathmandu', 'Putalisadak, Ward 28'),
('u0000000-0000-0000-0000-000000000005', 'user', 'Hari Prasad (Customer)', 'customer@handypro.com', 'Password123!', '+977-9844444444', 'Bhaktapur', 'Bhaktapur', 'Suryabinayak, Ward 5'),
('u0000000-0000-0000-0000-000000000006', 'user', 'Ramesh KC (AC Specialist - Pending)', 'ramesh.pending@handypro.com', 'Password123!', '+977-9845555555', 'Kathmandu', 'Kathmandu', 'Koteshwor, Ward 32')
ON CONFLICT (email) DO NOTHING;

-- 4. SEED PROVIDER PROFILES
INSERT INTO provider_profiles (id, user_id, bio, experience_years, verification_status, average_rating, total_reviews, completed_jobs) VALUES
('p0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000002', 'Certified master plumber with over 8 years experience in residential and commercial pipefitting, sanitary repairs, and leak diagnostics.', 8, 'approved', 4.90, 48, 52),
('p0000000-0000-0000-0000-000000000002', 'u0000000-0000-0000-0000-000000000003', 'Licensed electrical engineer & technician specializing in modern home wiring, circuit breaker diagnosis, and emergency electrical fixes.', 6, 'approved', 4.85, 34, 39),
('p0000000-0000-0000-0000-000000000003', 'u0000000-0000-0000-0000-000000000004', 'Hardware engineer offering fast on-site laptop repair, motherboard diagnostic, SSD upgrades, and home Wi-Fi setup.', 5, 'approved', 4.95, 29, 31),
('p0000000-0000-0000-0000-000000000004', 'u0000000-0000-0000-0000-000000000006', 'HVAC certified technician for residential split AC installation, gas refilling, and seasonal service.', 4, 'pending', 0.00, 0, 0)
ON CONFLICT (user_id) DO NOTHING;

-- 5. SEED PROVIDER SERVICES
INSERT INTO provider_services (id, provider_id, category_id, title, description, starting_price, pricing_type, is_active) VALUES
('s0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Bathroom Leakage & Pipe Repair', 'Comprehensive detection and repair of leaking water pipes, faucets, flush tanks, and drainage blocks.', 500.00, 'starting_from', TRUE),
('s0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Water Motor & Overhead Tank Installation', 'Installation, wiring coordination, and pressure testing for residential water pump motors and tanks.', 1200.00, 'fixed', TRUE),
('s0000000-0000-0000-0000-000000000003', 'p0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Emergency Short Circuit & MCB Tripping Fix', 'Rapid troubleshooting of burnt sockets, short circuits, tripped main breakers, and power loss.', 600.00, 'starting_from', TRUE),
('s0000000-0000-0000-0000-000000000004', 'p0000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Full Room Electrical Wiring & Fixture Setup', 'Complete concealed wiring, ceiling fan, LED panel light, and modular switchboard installations.', 1500.00, 'starting_from', TRUE),
('s0000000-0000-0000-0000-000000000005', 'p0000000-0000-0000-0000-000000000004', 'c0000000-0000-0000-0000-000000000004', 'Laptop Screen & Keyboard Replacement', 'Original display replacement and keyboard fixing for Dell, HP, Lenovo, Asus, and Apple MacBooks.', 800.00, 'starting_from', TRUE)
ON CONFLICT (id) DO NOTHING;

-- 6. SEED SERVICE AREAS
INSERT INTO service_areas (id, provider_id, city, district, area_name, radius_km) VALUES
('a0000000-0000-0000-0000-000000000001', 'p0000000-0000-0000-0000-000000000001', 'Kathmandu', 'Kathmandu', 'Baneshwor, Maitighar, Koteshwor, Chabahil', 15.00),
('a0000000-0000-0000-0000-000000000002', 'p0000000-0000-0000-0000-000000000002', 'Lalitpur', 'Lalitpur', 'Pulchowk, Jawalakhel, Kupondole, Sanepa', 12.00),
('a0000000-0000-0000-0000-000000000003', 'p0000000-0000-0000-0000-000000000003', 'Kathmandu', 'Kathmandu', 'Entire Kathmandu Valley & Lalitpur Hubs', 20.00)
ON CONFLICT (id) DO NOTHING;

-- 7. SEED AVAILABILITY (Ram: Mon-Sat, Sita: All days)
INSERT INTO provider_availability (provider_id, day_of_week, start_time, end_time, is_available) VALUES
('p0000000-0000-0000-0000-000000000001', 1, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 2, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 3, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 4, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 5, '08:00:00', '18:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 6, '09:00:00', '16:00:00', TRUE),
('p0000000-0000-0000-0000-000000000001', 0, '10:00:00', '14:00:00', FALSE)
ON CONFLICT (provider_id, day_of_week) DO NOTHING;

-- 8. SEED SAMPLE COMPLETED BOOKING & REVIEW
INSERT INTO bookings (id, customer_id, provider_id, provider_service_id, issue_description, service_address, city, district, scheduled_date, scheduled_start, status, estimated_price, final_price, completed_at) VALUES
('b0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000005', 'p0000000-0000-0000-0000-000000000001', 's0000000-0000-0000-0000-000000000001', 'Kitchen sink drain was leaking heavily under the counter.', 'Suryabinayak, Bhaktapur', 'Bhaktapur', 'Bhaktapur', CURRENT_DATE - INTERVAL '3 days', '10:00:00', 'completed', 500.00, 550.00, NOW() - INTERVAL '3 days')
ON CONFLICT (id) DO NOTHING;

INSERT INTO reviews (id, booking_id, customer_id, provider_id, rating, comment, created_at) VALUES
('r0000000-0000-0000-0000-000000000001', 'b0000000-0000-0000-0000-000000000001', 'u0000000-0000-0000-0000-000000000005', 'p0000000-0000-0000-0000-000000000001', 5, 'Ram arrived right on time and fixed the sink drain pipe in under 30 minutes. Extremely professional and courteous!', NOW() - INTERVAL '3 days')
ON CONFLICT (booking_id) DO NOTHING;
