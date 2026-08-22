-- Triggers and Functions for Database Integrity and Automation

-- 1. Function to auto-update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at trigger to relevant tables
DROP TRIGGER IF EXISTS trg_users_updated_at ON users;
CREATE TRIGGER trg_users_updated_at
BEFORE UPDATE ON users
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_provider_profiles_updated_at ON provider_profiles;
CREATE TRIGGER trg_provider_profiles_updated_at
BEFORE UPDATE ON provider_profiles
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_provider_services_updated_at ON provider_services;
CREATE TRIGGER trg_provider_services_updated_at
BEFORE UPDATE ON provider_services
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_bookings_updated_at ON bookings;
CREATE TRIGGER trg_bookings_updated_at
BEFORE UPDATE ON bookings
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS trg_reviews_updated_at ON reviews;
CREATE TRIGGER trg_reviews_updated_at
BEFORE UPDATE ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_updated_at_column();

-- 2. Function to auto-update provider average_rating and total_reviews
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
FOR EACH ROW
EXECUTE FUNCTION recalculate_provider_rating();

-- 3. Function to auto-update completed_jobs count on provider profile
CREATE OR REPLACE FUNCTION update_provider_completed_jobs()
RETURNS TRIGGER AS $$
DECLARE
    target_provider_id UUID;
    new_completed_count INTEGER;
BEGIN
    IF (NEW.status = 'completed' AND (OLD.status IS DISTINCT FROM 'completed')) THEN
        target_provider_id := NEW.provider_id;
        
        -- Set completed_at timestamp if not set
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
FOR EACH ROW
EXECUTE FUNCTION update_provider_completed_jobs();

-- 4. Function to auto-sync user role when provider profile is approved or removed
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
FOR EACH ROW
EXECUTE FUNCTION sync_provider_user_role();
