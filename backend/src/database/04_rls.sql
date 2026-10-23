-- =============================================================================
-- SewaSathi / HandyPro - Supabase Row Level Security
-- Apply after 01_schema.sql, 02_triggers.sql and 03_seed.sql.
--
-- The Express backend uses the Supabase service-role key, which bypasses RLS.
-- Therefore anon/authenticated access is read-only here: every write goes
-- through the API, where authentication and ownership are enforced.
--
-- Safe to re-run: it drops existing policies on the application tables first.
-- =============================================================================

-- 1. ENABLE RLS (deny by default)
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

-- 2. TABLE PRIVILEGES
-- RLS filters rows; grants decide which operations are possible at all.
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

-- 3. HELPER FUNCTIONS (non-exposed schema)
create schema if not exists app_private;
revoke all on schema app_private from public;
grant usage on schema app_private to authenticated, service_role;

-- Maps the Supabase Auth user (auth.uid()) to the application user id.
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

-- True when the signed-in user owns the given provider profile.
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

-- True when the signed-in user is the customer or the provider of a booking.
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

-- 4. DROP EXISTING POLICIES ON THE APPLICATION TABLES
do $$
declare
    policy_row record;
begin
    for policy_row in
        select policyname, tablename
        from pg_policies
        where schemaname = 'public'
          and tablename = any (array[
              'users',
              'provider_profiles',
              'service_categories',
              'provider_services',
              'service_areas',
              'provider_availability',
              'bookings',
              'booking_attachments',
              'provider_documents',
              'reviews',
              'notifications'
          ])
    loop
        execute format(
            'drop policy if exists %I on public.%I',
            policy_row.policyname,
            policy_row.tablename
        );
    end loop;
end
$$;

-- 5. POLICIES

-- users: only the signed-in user can read their own row.
create policy users_select_own on public.users
    for select to authenticated
    using (id = app_private.current_user_id());

-- provider_profiles: approved profiles are public; owners can read their own.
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

-- provider_services: public for active services of approved providers.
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

-- service_areas: public for approved providers.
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

-- provider_availability: public for approved providers.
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

-- bookings: customer or provider owner only.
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

-- provider_documents: provider owner only (admins go through the API).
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
