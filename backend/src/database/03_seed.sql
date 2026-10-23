-- Initial seed data for the local service platform.
-- All demo accounts use the password: Password123!
-- Passwords below are bcrypt hashes (the backend also accepts legacy plaintext
-- rows, but new seeds should always be hashed).

begin;

-- 1. SERVICE CATEGORIES (11 initial categories)
insert into public.service_categories (id, name, slug, description, icon_name, is_active) values
('c0000000-0000-0000-0000-000000000001', 'Plumber', 'plumber', 'Pipe fixing, leak repairs, drainage, bathroom fitting, and water supply solutions.', 'Wrench', true),
('c0000000-0000-0000-0000-000000000002', 'Electrician', 'electrician', 'Wiring, switchboard repair, appliance installation, MCB troubleshooting, and fixture setup.', 'Zap', true),
('c0000000-0000-0000-0000-000000000003', 'Carpenter', 'carpenter', 'Furniture repair, custom woodwork, door/window fitting, modular kitchen assembly.', 'Hammer', true),
('c0000000-0000-0000-0000-000000000004', 'Computer Technician', 'computer-technician', 'PC/Laptop hardware troubleshooting, OS install, virus removal, networking setup.', 'Laptop', true),
('c0000000-0000-0000-0000-000000000005', 'AC Repairer', 'ac-repairer', 'Air conditioner servicing, gas refilling, cooling repair, installation and uninstallation.', 'Fan', true),
('c0000000-0000-0000-0000-000000000006', 'Mobile Repairer', 'mobile-repairer', 'Smartphone screen replacement, battery fixing, charging port repair, water damage recovery.', 'Smartphone', true),
('c0000000-0000-0000-0000-000000000007', 'Painter', 'painter', 'Interior/exterior wall painting, waterproofing, putty finish, texture painting.', 'Paintbrush', true),
('c0000000-0000-0000-0000-000000000008', 'Photographer', 'photographer', 'Events, weddings, portrait photography, product shoots, and drone videography.', 'Camera', true),
('c0000000-0000-0000-0000-000000000009', 'Tutor', 'tutor', 'Home tutoring for math, science, languages, coding, music, and test prep.', 'GraduationCap', true),
('c0000000-0000-0000-0000-000000000010', 'Cleaner', 'cleaner', 'Deep home cleaning, sofa/carpet shampooing, kitchen degreasing, office sanitation.', 'Sparkles', true),
('c0000000-0000-0000-0000-000000000011', 'Mechanic', 'mechanic', 'Two-wheeler and four-wheeler breakdown service, engine tuning, oil change, tyre puncture.', 'Car', true)
on conflict (slug) do nothing;

-- 2. ADMIN USER
insert into public.users (id, role, full_name, email, password, phone, city, district) values
('00000000-0000-0000-0000-000000000001', 'admin', 'System Administrator', 'admin@handypro.com', '$2b$10$cS0Srxov8WdXpErupQIR2uC4SyFDzw7SqtYAjXhFz4aXCnAGmDYwy', '+977-9800000000', 'Kathmandu', 'Kathmandu')
on conflict (email) do nothing;

-- 3. DEMO USERS
insert into public.users (id, role, full_name, email, password, phone, city, district, address) values
('00000000-0000-0000-0000-000000000002', 'user', 'Ram Sharma (Plumber & Customer)', 'ram.plumber@handypro.com', '$2b$10$7VlkS6iUXfAK3x52SeSPEOSea1rAvhWcsvCwYJA3boMEVbZjyWEFK', '+977-9841111111', 'Kathmandu', 'Kathmandu', 'Baneshwor, Ward 10'),
('00000000-0000-0000-0000-000000000003', 'user', 'Sita Verma (Electrician)', 'sita.electrician@handypro.com', '$2b$10$TvHAt0vWZfb7oo3UfxXEPeyiJp1oY.Rm2m0AWKMNgF/YCpaGdxt3q', '+977-9842222222', 'Lalitpur', 'Lalitpur', 'Pulchowk, Ward 3'),
('00000000-0000-0000-0000-000000000004', 'user', 'Bikash Thapa (IT Specialist)', 'bikash.tech@handypro.com', '$2b$10$MHy2xmCiSTVm1bTIddAHs.P/i92LMayncSpbquQYrvkE8f4OAL8ce', '+977-9843333333', 'Kathmandu', 'Kathmandu', 'Putalisadak, Ward 28'),
('00000000-0000-0000-0000-000000000005', 'user', 'Hari Prasad (Customer)', 'customer@handypro.com', '$2b$10$vIeAvze9164goUEYsIG.tuSPaQzqGsbjcXyxbrqbVlqblqnIrBxxu', '+977-9844444444', 'Bhaktapur', 'Bhaktapur', 'Suryabinayak, Ward 5'),
('00000000-0000-0000-0000-000000000006', 'user', 'Ramesh KC (AC Specialist - Pending)', 'ramesh.pending@handypro.com', '$2b$10$xRbvwxTZzd.E57K33xvmJOBEpcTgatV.18q8QRfXx9uZNGzrAHSQ2', '+977-9845555555', 'Kathmandu', 'Kathmandu', 'Koteshwor, Ward 32')
on conflict (email) do nothing;

-- 4. PROVIDER PROFILES
insert into public.provider_profiles (id, user_id, bio, experience_years, verification_status, average_rating, total_reviews, completed_jobs) values
('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'Certified master plumber with over 8 years experience in residential and commercial pipefitting, sanitary repairs, and leak diagnostics.', 8, 'approved', 4.90, 48, 52),
('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 'Licensed electrical engineer & technician specializing in modern home wiring, circuit breaker diagnosis, and emergency electrical fixes.', 6, 'approved', 0.00, 0, 39),
('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'Hardware engineer offering fast on-site laptop repair, motherboard diagnostic, SSD upgrades, and home Wi-Fi setup.', 5, 'approved', 0.00, 0, 31),
('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000006', 'HVAC certified technician for residential split AC installation, gas refilling, and seasonal service.', 4, 'pending', 0.00, 0, 0)
on conflict (user_id) do nothing;

-- 5. PROVIDER SERVICES
insert into public.provider_services (id, provider_id, category_id, title, description, starting_price, pricing_type, is_active) values
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Bathroom Leakage & Pipe Repair', 'Comprehensive detection and repair of leaking water pipes, faucets, flush tanks, and drainage blocks.', 500.00, 'starting_from', true),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Water Motor & Overhead Tank Installation', 'Installation, wiring coordination, and pressure testing for residential water pump motors and tanks.', 1200.00, 'fixed', true),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Emergency Short Circuit & MCB Tripping Fix', 'Rapid troubleshooting of burnt sockets, short circuits, tripped main breakers, and power loss.', 600.00, 'starting_from', true),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Full Room Electrical Wiring & Fixture Setup', 'Complete concealed wiring, ceiling fan, LED panel light, and modular switchboard installations.', 1500.00, 'starting_from', true),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000004', 'Laptop Screen & Keyboard Replacement', 'Original display replacement and keyboard fixing for Dell, HP, Lenovo, Asus, and Apple MacBooks.', 800.00, 'starting_from', true)
on conflict (id) do nothing;

-- 6. SERVICE AREAS
insert into public.service_areas (id, provider_id, city, district, area_name, radius_km) values
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Kathmandu', 'Kathmandu', 'Baneshwor, Maitighar, Koteshwor, Chabahil', 15.00),
('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Lalitpur', 'Lalitpur', 'Pulchowk, Jawalakhel, Kupondole, Sanepa', 12.00),
('30000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Kathmandu', 'Kathmandu', 'Entire Kathmandu Valley & Lalitpur Hubs', 20.00)
on conflict (id) do nothing;

-- 7. AVAILABILITY (Ram: Mon-Sat, Sun unavailable)
insert into public.provider_availability (provider_id, day_of_week, start_time, end_time, is_available) values
('10000000-0000-0000-0000-000000000001', 1, '08:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000001', 2, '08:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000001', 3, '08:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000001', 4, '08:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000001', 5, '08:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000001', 6, '09:00:00', '16:00:00', true),
('10000000-0000-0000-0000-000000000001', 0, '10:00:00', '14:00:00', false),
('10000000-0000-0000-0000-000000000002', 1, '09:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000002', 2, '09:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000002', 3, '09:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000002', 4, '09:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000002', 5, '09:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000002', 6, '09:00:00', '18:00:00', true),
('10000000-0000-0000-0000-000000000002', 0, '09:00:00', '18:00:00', false),
('10000000-0000-0000-0000-000000000003', 1, '10:00:00', '19:00:00', true),
('10000000-0000-0000-0000-000000000003', 2, '10:00:00', '19:00:00', true),
('10000000-0000-0000-0000-000000000003', 3, '10:00:00', '19:00:00', true),
('10000000-0000-0000-0000-000000000003', 4, '10:00:00', '19:00:00', true),
('10000000-0000-0000-0000-000000000003', 5, '10:00:00', '19:00:00', true),
('10000000-0000-0000-0000-000000000003', 6, '10:00:00', '19:00:00', true),
('10000000-0000-0000-0000-000000000003', 0, '10:00:00', '19:00:00', false)
on conflict (provider_id, day_of_week) do nothing;

-- 8. SAMPLE COMPLETED BOOKING AND REVIEW
insert into public.bookings (id, customer_id, provider_id, provider_service_id, issue_description, service_address, city, district, scheduled_date, scheduled_start, status, estimated_price, final_price, completed_at) values
('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Kitchen sink drain was leaking heavily under the counter.', 'Suryabinayak, Bhaktapur', 'Bhaktapur', 'Bhaktapur', current_date - interval '3 days', '10:00:00', 'completed', 500.00, 550.00, now() - interval '3 days')
on conflict (id) do nothing;

insert into public.reviews (id, booking_id, customer_id, provider_id, rating, comment, created_at) values
('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 5, 'Ram arrived right on time and fixed the sink drain pipe in under 30 minutes. Extremely professional and courteous!', now() - interval '3 days')
on conflict (booking_id) do nothing;

commit;
