-- Triggers and functions for database integrity and automation.
-- Keep in sync with the trigger section of full_setup.sql.

-- 1. Auto-update updated_at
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

-- 2. Recalculate provider average_rating and total_reviews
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

-- 3. Stamp completed_at and refresh completed_jobs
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

-- 4. Keep users.role in sync with provider verification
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
