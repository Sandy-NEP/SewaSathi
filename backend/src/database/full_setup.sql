-- =============================================================================
-- SewaSathi / HandyPro - Complete Supabase Setup
-- Run this file once in Supabase Dashboard -> SQL Editor -> New query.
--
-- WARNING: this script DROPS and recreates every application table.
-- Back up existing data before running it on a live project.
--
-- Seeded accounts use the password: Password123!
-- (bcrypt hashes are stored in users.password)
-- =============================================================================

-- 1. EXTENSIONS (outside the transaction; Supabase manages these)
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

begin;

-- 2. RESET (reverse dependency order)
drop table if exists public.notifications cascade;
drop table if exists public.reviews cascade;
drop table if exists public.provider_documents cascade;
drop table if exists public.booking_attachments cascade;
drop table if exists public.bookings cascade;
drop table if exists public.provider_availability cascade;
drop table if exists public.service_areas cascade;
drop table if exists public.provider_services cascade;
drop table if exists public.service_categories cascade;
drop table if exists public.provider_profiles cascade;
drop table if exists public.users cascade;
drop type if exists public.user_role cascade;

-- 3. TABLES

-- 3.1 Users (application accounts; password stores a bcrypt hash)
create table public.users (
    id uuid primary key default gen_random_uuid(),
    auth_user_id uuid unique,
    role varchar(20) not null default 'user'
        check (role in ('user', 'admin', 'provider')),
    full_name varchar(255) not null,
    email varchar(255) unique not null,
    password varchar(255),
    phone varchar(50) unique,
    profile_image_path text,
    address text,
    building_number varchar(100),
    city varchar(100),
    district varchar(100),
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- 3.2 Provider profiles
create table public.provider_profiles (
    id uuid primary key default gen_random_uuid(),
    user_id uuid unique not null references public.users(id) on delete cascade,
    bio text,
    experience_years integer default 0 check (experience_years >= 0),
    service_area varchar(100),
    verification_status varchar(20) not null default 'pending'
        check (verification_status in ('pending', 'approved', 'rejected', 'suspended')),
    average_rating numeric(3, 2) default 0.00
        check (average_rating >= 0 and average_rating <= 5),
    total_reviews integer default 0 check (total_reviews >= 0),
    completed_jobs integer default 0 check (completed_jobs >= 0),
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- 3.3 Service categories
create table public.service_categories (
    id uuid primary key default gen_random_uuid(),
    name varchar(100) unique not null,
    slug varchar(100) unique not null,
    description text,
    icon_name varchar(100) default 'Wrench',
    icon_path text,
    is_active boolean default true,
    created_at timestamptz default now()
);

-- 3.4 Provider services
create table public.provider_services (
    id uuid primary key default gen_random_uuid(),
    provider_id uuid not null references public.provider_profiles(id) on delete cascade,
    category_id uuid not null references public.service_categories(id) on delete restrict,
    title varchar(255) not null,
    description text,
    starting_price numeric(10, 2) not null default 0.00 check (starting_price >= 0),
    pricing_type varchar(50) not null default 'starting_from'
        check (pricing_type in ('fixed', 'hourly', 'starting_from', 'negotiable')),
    is_active boolean default true,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- 3.5 Service areas
create table public.service_areas (
    id uuid primary key default gen_random_uuid(),
    provider_id uuid not null references public.provider_profiles(id) on delete cascade,
    city varchar(100) not null,
    district varchar(100),
    area_name varchar(255),
    radius_km numeric(6, 2) default 10.00 check (radius_km >= 0),
    created_at timestamptz default now()
);

-- 3.6 Weekly availability
create table public.provider_availability (
    id uuid primary key default gen_random_uuid(),
    provider_id uuid not null references public.provider_profiles(id) on delete cascade,
    day_of_week smallint not null check (day_of_week between 0 and 6),
    start_time time not null default '08:00:00',
    end_time time not null default '18:00:00',
    is_available boolean default true,
    constraint unique_provider_day unique (provider_id, day_of_week)
);

-- 3.7 Bookings
create table public.bookings (
    id uuid primary key default gen_random_uuid(),
    customer_id uuid not null references public.users(id) on delete restrict,
    provider_id uuid not null references public.provider_profiles(id) on delete restrict,
    provider_service_id uuid references public.provider_services(id) on delete set null,
    issue_description text not null,
    service_address text not null,
    building_number varchar(100),
    city varchar(100),
    district varchar(100),
    scheduled_date date not null,
    scheduled_start time not null,
    scheduled_end time,
    status varchar(30) not null default 'pending'
        check (status in ('pending', 'accepted', 'rejected', 'cancelled', 'in_progress', 'completed', 'no_show')),
    estimated_price numeric(10, 2) check (estimated_price >= 0),
    final_price numeric(10, 2) check (final_price >= 0),
    customer_note text,
    provider_note text,
    created_at timestamptz default now(),
    updated_at timestamptz default now(),
    completed_at timestamptz
);

-- 3.8 Booking attachments
create table public.booking_attachments (
    id uuid primary key default gen_random_uuid(),
    booking_id uuid not null references public.bookings(id) on delete cascade,
    file_path text not null,
    file_type varchar(100),
    file_size integer,
    created_at timestamptz default now()
);

-- 3.9 Provider verification documents
create table public.provider_documents (
    id uuid primary key default gen_random_uuid(),
    provider_id uuid not null references public.provider_profiles(id) on delete cascade,
    document_type varchar(50) not null
        check (document_type in ('nid_front', 'nid_back', 'service_certificate', 'experience_certificate', 'other')),
    file_path text not null,
    verification_status varchar(20) not null default 'pending'
        check (verification_status in ('pending', 'approved', 'rejected')),
    admin_note text,
    reviewed_by uuid references public.users(id) on delete set null,
    reviewed_at timestamptz,
    created_at timestamptz default now()
);

-- 3.10 Reviews (one per completed booking)
create table public.reviews (
    id uuid primary key default gen_random_uuid(),
    booking_id uuid unique not null references public.bookings(id) on delete cascade,
    customer_id uuid not null references public.users(id) on delete restrict,
    provider_id uuid not null references public.provider_profiles(id) on delete cascade,
    rating integer not null check (rating between 1 and 5),
    comment text,
    created_at timestamptz default now(),
    updated_at timestamptz default now()
);

-- 3.11 Notifications
create table public.notifications (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.users(id) on delete cascade,
    type varchar(100) not null,
    title varchar(255) not null,
    message text not null,
    reference_type varchar(50),
    reference_id uuid,
    is_read boolean default false,
    created_at timestamptz default now()
);

-- 4. INDEXES
-- users(email) already has a unique index from the constraint.
create index idx_users_role on public.users(role);
create index idx_provider_profiles_verification_status on public.provider_profiles(verification_status);
create index idx_provider_services_category_id on public.provider_services(category_id);
create index idx_provider_services_provider_id on public.provider_services(provider_id);
create index idx_service_areas_provider_id on public.service_areas(provider_id);
create index idx_service_areas_city on public.service_areas(city);
create index idx_bookings_customer_id on public.bookings(customer_id);
create index idx_bookings_provider_id on public.bookings(provider_id);
create index idx_bookings_status on public.bookings(status);
create index idx_booking_attachments_booking_id on public.booking_attachments(booking_id);
create index idx_provider_documents_provider_id on public.provider_documents(provider_id);
create index idx_reviews_provider_id on public.reviews(provider_id);
create index idx_reviews_customer_id on public.reviews(customer_id);
create index idx_notifications_user_unread on public.notifications(user_id, is_read);

-- 5. TRIGGERS AND FUNCTIONS

create or replace function public.update_updated_at_column()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    new.updated_at = now();
    return new;
end;
$$;

drop trigger if exists trg_users_updated_at on public.users;
create trigger trg_users_updated_at
    before update on public.users
    for each row execute function public.update_updated_at_column();

drop trigger if exists trg_provider_profiles_updated_at on public.provider_profiles;
create trigger trg_provider_profiles_updated_at
    before update on public.provider_profiles
    for each row execute function public.update_updated_at_column();

drop trigger if exists trg_provider_services_updated_at on public.provider_services;
create trigger trg_provider_services_updated_at
    before update on public.provider_services
    for each row execute function public.update_updated_at_column();

drop trigger if exists trg_bookings_updated_at on public.bookings;
create trigger trg_bookings_updated_at
    before update on public.bookings
    for each row execute function public.update_updated_at_column();

drop trigger if exists trg_reviews_updated_at on public.reviews;
create trigger trg_reviews_updated_at
    before update on public.reviews
    for each row execute function public.update_updated_at_column();

-- Recalculate a provider's average rating and review count.
create or replace function public.recalculate_provider_rating()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
    target_provider_id uuid;
    new_avg numeric(3, 2);
    new_count integer;
begin
    if tg_op = 'DELETE' then
        target_provider_id := old.provider_id;
    else
        target_provider_id := new.provider_id;
    end if;

    select coalesce(round(avg(rating)::numeric, 2), 0.00), count(*)
    into new_avg, new_count
    from public.reviews
    where provider_id = target_provider_id;

    update public.provider_profiles
    set average_rating = new_avg,
        total_reviews = new_count,
        updated_at = now()
    where id = target_provider_id;

    return null;
end;
$$;

drop trigger if exists trg_recalculate_provider_rating on public.reviews;
create trigger trg_recalculate_provider_rating
    after insert or update or delete on public.reviews
    for each row execute function public.recalculate_provider_rating();

-- Stamp completed_at and refresh the provider's completed-job counter.
create or replace function public.update_provider_completed_jobs()
returns trigger
language plpgsql
set search_path = ''
as $$
declare
    new_completed_count integer;
begin
    if new.status = 'completed' and old.status is distinct from 'completed' then
        if new.completed_at is null then
            new.completed_at := now();
        end if;

        select count(*)
        into new_completed_count
        from public.bookings
        where provider_id = new.provider_id and status = 'completed';

        update public.provider_profiles
        set completed_jobs = new_completed_count,
            updated_at = now()
        where id = new.provider_id;
    end if;

    return new;
end;
$$;

drop trigger if exists trg_update_provider_completed_jobs on public.bookings;
create trigger trg_update_provider_completed_jobs
    before update on public.bookings
    for each row execute function public.update_provider_completed_jobs();

-- Keep users.role in sync with provider approval/removal.
create or replace function public.sync_provider_user_role()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
    if tg_op = 'DELETE' then
        update public.users
        set role = 'user', updated_at = now()
        where id = old.user_id and role = 'provider';
        return old;
    end if;

    if new.verification_status = 'approved' then
        update public.users
        set role = 'provider', updated_at = now()
        where id = new.user_id and role <> 'admin';
    elsif tg_op = 'UPDATE'
          and new.verification_status = 'rejected'
          and old.verification_status is distinct from new.verification_status then
        update public.users
        set role = 'user', updated_at = now()
        where id = new.user_id and role = 'provider';
    end if;

    return new;
end;
$$;

drop trigger if exists trg_sync_provider_user_role on public.provider_profiles;
create trigger trg_sync_provider_user_role
    after insert or update or delete on public.provider_profiles
    for each row execute function public.sync_provider_user_role();

-- 6. SEED DATA
-- Demo accounts all use the password: Password123!
-- IDs are deterministic and valid UUIDs so the script is re-runnable on a fresh DB.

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

insert into public.users (id, role, full_name, email, password, phone, city, district) values
('00000000-0000-0000-0000-000000000001', 'admin', 'System Administrator', 'admin@handypro.com', '$2b$10$cS0Srxov8WdXpErupQIR2uC4SyFDzw7SqtYAjXhFz4aXCnAGmDYwy', '+977-9800000000', 'Kathmandu', 'Kathmandu')
on conflict (email) do nothing;

insert into public.users (id, role, full_name, email, password, phone, city, district, address) values
('00000000-0000-0000-0000-000000000002', 'user', 'Ram Sharma (Plumber & Customer)', 'ram.plumber@handypro.com', '$2b$10$7VlkS6iUXfAK3x52SeSPEOSea1rAvhWcsvCwYJA3boMEVbZjyWEFK', '+977-9841111111', 'Kathmandu', 'Kathmandu', 'Baneshwor, Ward 10'),
('00000000-0000-0000-0000-000000000003', 'user', 'Sita Verma (Electrician)', 'sita.electrician@handypro.com', '$2b$10$TvHAt0vWZfb7oo3UfxXEPeyiJp1oY.Rm2m0AWKMNgF/YCpaGdxt3q', '+977-9842222222', 'Lalitpur', 'Lalitpur', 'Pulchowk, Ward 3'),
('00000000-0000-0000-0000-000000000004', 'user', 'Bikash Thapa (IT Specialist)', 'bikash.tech@handypro.com', '$2b$10$MHy2xmCiSTVm1bTIddAHs.P/i92LMayncSpbquQYrvkE8f4OAL8ce', '+977-9843333333', 'Kathmandu', 'Kathmandu', 'Putalisadak, Ward 28'),
('00000000-0000-0000-0000-000000000005', 'user', 'Hari Prasad (Customer)', 'customer@handypro.com', '$2b$10$vIeAvze9164goUEYsIG.tuSPaQzqGsbjcXyxbrqbVlqblqnIrBxxu', '+977-9844444444', 'Bhaktapur', 'Bhaktapur', 'Suryabinayak, Ward 5'),
('00000000-0000-0000-0000-000000000006', 'user', 'Ramesh KC (AC Specialist - Pending)', 'ramesh.pending@handypro.com', '$2b$10$xRbvwxTZzd.E57K33xvmJOBEpcTgatV.18q8QRfXx9uZNGzrAHSQ2', '+977-9845555555', 'Kathmandu', 'Kathmandu', 'Koteshwor, Ward 32')
on conflict (email) do nothing;

insert into public.provider_profiles (id, user_id, bio, experience_years, verification_status, average_rating, total_reviews, completed_jobs) values
('10000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000002', 'Certified master plumber with over 8 years experience in residential and commercial pipefitting, sanitary repairs, and leak diagnostics.', 8, 'approved', 4.90, 48, 52),
('10000000-0000-0000-0000-000000000002', '00000000-0000-0000-0000-000000000003', 'Licensed electrical engineer & technician specializing in modern home wiring, circuit breaker diagnosis, and emergency electrical fixes.', 6, 'approved', 0.00, 0, 39),
('10000000-0000-0000-0000-000000000003', '00000000-0000-0000-0000-000000000004', 'Hardware engineer offering fast on-site laptop repair, motherboard diagnostic, SSD upgrades, and home Wi-Fi setup.', 5, 'approved', 0.00, 0, 31),
('10000000-0000-0000-0000-000000000004', '00000000-0000-0000-0000-000000000006', 'HVAC certified technician for residential split AC installation, gas refilling, and seasonal service.', 4, 'pending', 0.00, 0, 0)
on conflict (user_id) do nothing;

insert into public.provider_services (id, provider_id, category_id, title, description, starting_price, pricing_type, is_active) values
('20000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Bathroom Leakage & Pipe Repair', 'Comprehensive detection and repair of leaking water pipes, faucets, flush tanks, and drainage blocks.', 500.00, 'starting_from', true),
('20000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000001', 'c0000000-0000-0000-0000-000000000001', 'Water Motor & Overhead Tank Installation', 'Installation, wiring coordination, and pressure testing for residential water pump motors and tanks.', 1200.00, 'fixed', true),
('20000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Emergency Short Circuit & MCB Tripping Fix', 'Rapid troubleshooting of burnt sockets, short circuits, tripped main breakers, and power loss.', 600.00, 'starting_from', true),
('20000000-0000-0000-0000-000000000004', '10000000-0000-0000-0000-000000000002', 'c0000000-0000-0000-0000-000000000002', 'Full Room Electrical Wiring & Fixture Setup', 'Complete concealed wiring, ceiling fan, LED panel light, and modular switchboard installations.', 1500.00, 'starting_from', true),
('20000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000003', 'c0000000-0000-0000-0000-000000000004', 'Laptop Screen & Keyboard Replacement', 'Original display replacement and keyboard fixing for Dell, HP, Lenovo, Asus, and Apple MacBooks.', 800.00, 'starting_from', true)
on conflict (id) do nothing;

insert into public.service_areas (id, provider_id, city, district, area_name, radius_km) values
('30000000-0000-0000-0000-000000000001', '10000000-0000-0000-0000-000000000001', 'Kathmandu', 'Kathmandu', 'Baneshwor, Maitighar, Koteshwor, Chabahil', 15.00),
('30000000-0000-0000-0000-000000000002', '10000000-0000-0000-0000-000000000002', 'Lalitpur', 'Lalitpur', 'Pulchowk, Jawalakhel, Kupondole, Sanepa', 12.00),
('30000000-0000-0000-0000-000000000003', '10000000-0000-0000-0000-000000000003', 'Kathmandu', 'Kathmandu', 'Entire Kathmandu Valley & Lalitpur Hubs', 20.00)
on conflict (id) do nothing;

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

insert into public.bookings (id, customer_id, provider_id, provider_service_id, issue_description, service_address, city, district, scheduled_date, scheduled_start, status, estimated_price, final_price, completed_at) values
('40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', '20000000-0000-0000-0000-000000000001', 'Kitchen sink drain was leaking heavily under the counter.', 'Suryabinayak, Bhaktapur', 'Bhaktapur', 'Bhaktapur', current_date - interval '3 days', '10:00:00', 'completed', 500.00, 550.00, now() - interval '3 days')
on conflict (id) do nothing;

insert into public.reviews (id, booking_id, customer_id, provider_id, rating, comment, created_at) values
('50000000-0000-0000-0000-000000000001', '40000000-0000-0000-0000-000000000001', '00000000-0000-0000-0000-000000000005', '10000000-0000-0000-0000-000000000001', 5, 'Ram arrived right on time and fixed the sink drain pipe in under 30 minutes. Extremely professional and courteous!', now() - interval '3 days')
on conflict (booking_id) do nothing;

-- 7. ROW LEVEL SECURITY
-- The Express backend talks to Supabase with the service-role key, which
-- bypasses RLS. Direct anon/authenticated access is therefore read-only:
-- all writes must go through the API (which performs authorization checks).

alter table public.users enable row level security;
alter table public.provider_profiles enable row level security;
alter table public.service_categories enable row level security;
alter table public.provider_services enable row level security;
alter table public.service_areas enable row level security;
alter table public.provider_availability enable row level security;
alter table public.bookings enable row level security;
alter table public.booking_attachments enable row level security;
alter table public.provider_documents enable row level security;
alter table public.reviews enable row level security;
alter table public.notifications enable row level security;

-- Helper functions live in a non-exposed schema.
create schema if not exists app_private;
revoke all on schema app_private from public;
grant usage on schema app_private to authenticated, service_role;

create or replace function app_private.current_user_id()
returns uuid
language sql
stable
security definer
set search_path = ''
as $$
    select u.id
    from public.users u
    where u.auth_user_id = auth.uid()
    limit 1;
$$;

create or replace function app_private.is_provider_owner(target_provider_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.provider_profiles p
        where p.id = target_provider_id
          and p.user_id = app_private.current_user_id()
    );
$$;

create or replace function app_private.can_access_booking(target_booking_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
    select exists (
        select 1
        from public.bookings b
        where b.id = target_booking_id
          and (
              b.customer_id = app_private.current_user_id()
              or app_private.is_provider_owner(b.provider_id)
          )
    );
$$;

revoke all on function app_private.current_user_id() from public;
revoke all on function app_private.is_provider_owner(uuid) from public;
revoke all on function app_private.can_access_booking(uuid) from public;
grant execute on function app_private.current_user_id() to authenticated, service_role;
grant execute on function app_private.is_provider_owner(uuid) to authenticated, service_role;
grant execute on function app_private.can_access_booking(uuid) to authenticated, service_role;

-- users: only the signed-in user may read their own row.
create policy users_select_own on public.users
    for select to authenticated
    using (id = app_private.current_user_id());

-- provider_profiles: approved profiles are public; owners can always read theirs.
create policy provider_profiles_select_public on public.provider_profiles
    for select to anon, authenticated
    using (verification_status = 'approved');

create policy provider_profiles_select_own on public.provider_profiles
    for select to authenticated
    using (user_id = app_private.current_user_id());

-- service_categories: active categories are public.
create policy service_categories_select_active on public.service_categories
    for select to anon, authenticated
    using (is_active = true);

-- provider_services: public only for active services of approved providers.
create policy provider_services_select_public on public.provider_services
    for select to anon, authenticated
    using (
        is_active = true
        and exists (
            select 1
            from public.provider_profiles p
            where p.id = provider_id
              and p.verification_status = 'approved'
        )
    );

create policy provider_services_select_own on public.provider_services
    for select to authenticated
    using (app_private.is_provider_owner(provider_id));

-- service_areas: public only for approved providers.
create policy service_areas_select_public on public.service_areas
    for select to anon, authenticated
    using (
        exists (
            select 1
            from public.provider_profiles p
            where p.id = provider_id
              and p.verification_status = 'approved'
        )
    );

create policy service_areas_select_own on public.service_areas
    for select to authenticated
    using (app_private.is_provider_owner(provider_id));

-- provider_availability: public only for approved providers.
create policy provider_availability_select_public on public.provider_availability
    for select to anon, authenticated
    using (
        exists (
            select 1
            from public.provider_profiles p
            where p.id = provider_id
              and p.verification_status = 'approved'
        )
    );

create policy provider_availability_select_own on public.provider_availability
    for select to authenticated
    using (app_private.is_provider_owner(provider_id));

-- bookings: visible to the customer, the provider owner, or service_role.
create policy bookings_select_related on public.bookings
    for select to authenticated
    using (
        customer_id = app_private.current_user_id()
        or app_private.is_provider_owner(provider_id)
    );

-- booking_attachments: follow the parent booking's visibility.
create policy booking_attachments_select_related on public.booking_attachments
    for select to authenticated
    using (app_private.can_access_booking(booking_id));

-- provider_documents: owner and service_role only (admins use the API).
create policy provider_documents_select_own on public.provider_documents
    for select to authenticated
    using (app_private.is_provider_owner(provider_id));

-- reviews: public marketplace content.
create policy reviews_select_public on public.reviews
    for select to anon, authenticated
    using (true);

-- notifications: owner only.
create policy notifications_select_own on public.notifications
    for select to authenticated
    using (user_id = app_private.current_user_id());

-- Table privileges: RLS filters rows, these grants decide which operations
-- are even possible. No INSERT/UPDATE/DELETE grants for anon or authenticated.
revoke all privileges on table
    public.users,
    public.provider_profiles,
    public.service_categories,
    public.provider_services,
    public.service_areas,
    public.provider_availability,
    public.bookings,
    public.booking_attachments,
    public.provider_documents,
    public.reviews,
    public.notifications
from anon, authenticated;

grant usage on schema public to anon, authenticated, service_role;

grant select on table
    public.service_categories,
    public.provider_profiles,
    public.provider_services,
    public.service_areas,
    public.provider_availability
to anon, authenticated;

-- Reviews are public, but customer_id is not exposed to direct clients.
grant select (id, booking_id, provider_id, rating, comment, created_at, updated_at)
on public.reviews to anon, authenticated;

-- users: exclude password and auth_user_id from client reads.
grant select (
    id, role, full_name, email, phone, profile_image_path,
    address, building_number, city, district, created_at, updated_at
) on public.users to authenticated;

grant select on table
    public.bookings,
    public.booking_attachments,
    public.provider_documents,
    public.notifications
to authenticated;

grant all privileges on table
    public.users,
    public.provider_profiles,
    public.service_categories,
    public.provider_services,
    public.service_areas,
    public.provider_availability,
    public.bookings,
    public.booking_attachments,
    public.provider_documents,
    public.reviews,
    public.notifications
to service_role;

-- 8. STORAGE BUCKETS
-- The app stores public object URLs in *_path columns, so these buckets are
-- public by design. Provider documents should be moved behind signed URLs if
-- you need private verification files.
insert into storage.buckets (id, name, public, file_size_limit)
values
    ('profile-images', 'profile-images', true, 10485760),
    ('booking-issues', 'booking-issues', true, 10485760),
    ('provider-documents', 'provider-documents', true, 10485760),
    ('service-images', 'service-images', true, 10485760)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit;

commit;
