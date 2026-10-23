# SewaSathi — Bug Audit Report

**Date:** 2026-10-23  
**Scope:** Public site, customer booking flow, provider portal, admin portal, mobile layout, live API (Supabase), seed data.  
**Method:** Browser walkthrough with Playwright + direct API/database checks against the configured Supabase project.  
**Result:** 17 bugs found and fixed, 2 security/data recommendations left open, 1 documented residual behavior.

---

## Fixed — High severity

### 1. Provider search crashed with `PGRST100`
- **Where:** `backend/src/models/providerModel.js` → `search()`
- **Repro:** Open `/find-service` and search `plumber`, or call `GET /api/providers?search=plumber`.
- **Symptom:** Empty result set and server log: `"failed to parse logic tree ((users.full_name.ilike...))"`.
- **Cause:** PostgREST cannot use `.or()` across an embedded relation (`users.full_name`).
- **Fix:** Resolve matching user IDs, provider-service IDs, and category IDs first, then filter `provider_profiles` by IDs. Search now matches provider name, bio, service title, and category name.
- **Status:** Fixed. `search=plumber` now returns Ram Sharma.

### 2. Category, pricing, and availability filters were applied after pagination
- **Where:** `backend/src/models/providerModel.js` → `search()`
- **Repro:** Filter by `category_slug`, `pricing_type`, or `day_of_week` on `/find-service`.
- **Symptom:** Wrong page contents, empty pages, and `total` counts that ignored the filter.
- **Fix:** Pre-resolve provider IDs for each filter, intersect them, and apply the restriction before the database range query. `total` is now exact.
- **Status:** Fixed.

### 3. Booking success did not open the created booking
- **Where:** `frontend/src/pages/ServiceDetails.jsx`, `frontend/src/components/customer/BookingForm.jsx`
- **Repro:** Log in as a customer, open a provider, submit a booking.
- **Symptom:** The form stayed on the profile instead of navigating to `/bookings/:id`.
- **Cause:** `ServiceDetails` passed an `onSuccess` handler that only closed the modal, overriding the default navigation.
- **Fix:** Removed the override so `BookingForm` navigates to the new booking.
- **Status:** Fixed and verified (`POST /api/bookings` → 201 → `/bookings/640deb78-...`).

### 4. Admin category edit returned HTTP 500
- **Where:** `backend/src/models/serviceCategoryModel.js`, `backend/src/services/adminService.js`, `frontend/src/pages/admin/AdminServices.jsx`
- **Repro:** Admin → Service Categories → Edit → Save.
- **Symptom:** `Could not find the 'icon' column of 'service_categories' in the schema cache`.
- **Cause:** Frontend sent `icon`; the table column is `icon_name`. The model passed arbitrary fields to Supabase.
- **Fix:** Whitelist updatable columns, map `icon` → `icon_name`, and read/send `icon_name` in the admin UI.
- **Status:** Fixed. `PATCH /api/admin/categories/:id` returns 200.

### 5. Bookings were accepted for past dates and outside provider availability
- **Where:** `backend/src/services/bookingService.js` → `createBooking()`
- **Repro:** `POST /api/bookings` with a past date, a day the provider is closed, or a time outside working hours.
- **Symptom:** Booking created successfully (201) for an unavailable slot.
- **Fix:** Require a valid future date/time. When the provider has a configured schedule, reject closed days and times outside `start_time`–`end_time`.
- **Status:** Fixed. Verified 400 responses:
  - Sunday → `This provider is not available on the selected day.`
  - Past date → `Please select a future service date and time.`
  - 19:00 with 09:00–18:00 hours → `This provider accepts bookings between 09:00 and 18:00.`

---

## Fixed — Medium severity

### 6. Category cards always showed `0 Providers`
- **Where:** `backend/src/models/serviceCategoryModel.js` → `findAll()`
- **Repro:** Open Home or Admin → Service Categories.
- **Symptom:** Provider counts were zero or absent for every category.
- **Fix:** Count distinct approved providers per category from active provider services.
- **Status:** Fixed. Plumber = 1, Electrician = 1, Computer Technician = 1.

### 7. Login ignored `?redirect=`
- **Where:** `frontend/src/pages/Login.jsx`
- **Repro:** Visit `/login?redirect=/become-provider`, sign in.
- **Symptom:** Always landed on `/`.
- **Fix:** Honor `redirect` when it is a safe internal path (`/...`, not `//...`).
- **Status:** Fixed and verified.

### 8. “Become a Provider” sent logged-out users in a loop
- **Where:** `frontend/src/pages/BecomeProvider.jsx`, `frontend/src/pages/Register.jsx`
- **Repro:** Log out → Become a Provider → sign in / register.
- **Symptom:** Users were not returned to the provider application; provider registration landed on the customer home page.
- **Fix:** Use `/login?redirect=/become-provider` and send `?role=provider` registrations to `/become-provider`.
- **Status:** Fixed.

### 9. Price sort options did nothing
- **Where:** `backend/src/models/providerModel.js` → `search()`
- **Repro:** Choose “Price: Low to High” / “Price: High to Low”.
- **Symptom:** Results stayed in rating order.
- **Fix:** Fetch matching providers, sort by `min_starting_price`, then slice the page.
- **Status:** Fixed. Low → Rs. 500, 600, 800; High → 800, 600, 500.
- **Note:** Price sorts scan all matches. `ponytail:` comment added; move to an RPC/aggregate column if provider volume grows.

### 10. Verification status showed a blank submission date and raw document type
- **Where:** `frontend/src/pages/VerificationStatus.jsx`
- **Repro:** Provider applies → Verification Status.
- **Symptom:** “Submitted:” was blank; documents showed raw labels such as `nid front`.
- **Cause:** UI read `submitted_at`, which the API does not return; it returns `created_at`.
- **Fix:** Fall back to `created_at`; format `document_type` and use `document_name` when present.
- **Status:** Fixed.

### 11. Seed service belonged to the pending provider
- **Where:** `backend/src/database/03_seed.sql`, `backend/src/database/full_setup.sql`
- **Repro:** Fresh seed → open Bikash Thapa’s profile.
- **Symptom:** “Laptop Screen & Keyboard Replacement” was assigned to the pending AC provider, so the Computer Technician category was empty.
- **Fix:** Reassigned service `20000000-...-0005` to Bikash (`10000000-...-0003`) in both SQL files and the live database.
- **Status:** Fixed. Computer Technician now returns Bikash.

### 12. Sita and Bikash had no availability rows
- **Where:** `backend/src/database/03_seed.sql`, `backend/src/database/full_setup.sql`
- **Repro:** Open their profiles → Weekly Working Hours.
- **Symptom:** Every day showed “Closed”, yet the provider could still be booked.
- **Fix:** Seeded Mon–Sat hours (Sita 09:00–18:00, Bikash 10:00–19:00, Sunday closed) in both SQL files and the live database.
- **Status:** Fixed.

### 13. Seeded review stats contradicted the review list
- **Where:** `backend/src/database/03_seed.sql`, `backend/src/database/full_setup.sql`
- **Repro:** Open Bikash’s profile.
- **Symptom:** Header showed `5.0 (29 client reviews)` while the reviews section said “No reviews yet”.
- **Cause:** Seed set fake `average_rating`/`total_reviews`; the rating trigger only recalculates providers that have review rows.
- **Fix:** Set Sita and Bikash to `0.00` / `0` in seed files and live data. Ram is recalculated by the trigger from the seeded review.
- **Status:** Fixed. Header and review section now agree.

---

## Fixed — Low severity

### 14. Literal quote characters around review comments
- **Where:** `frontend/src/pages/BookingDetails.jsx`, `MyReviews.jsx`, `admin/AdminReviews.jsx`, `ServiceDetails.jsx`
- **Symptom:** Comments rendered as `"Ram arrived right on time..."` including quote characters.
- **Fix:** Removed the literal `"` from JSX.
- **Status:** Fixed.

### 15. Admin dashboard KPI label described the wrong metric
- **Where:** `frontend/src/pages/admin/AdminDashboard.jsx`
- **Symptom:** The card value was total bookings but the label read “N Completed Jobs”.
- **Fix:** Label is now `Total Bookings (N completed)`.
- **Status:** Fixed.

### 16. Raw `approved` status badge on public profiles
- **Where:** `frontend/src/pages/ServiceDetails.jsx`
- **Symptom:** A lowercase technical status (`approved`) appeared next to the provider name, duplicating the verified shield.
- **Fix:** Removed the badge from the public profile.
- **Status:** Fixed.

### 17. Singular/plural grammar
- **Where:** `frontend/src/pages/Home.jsx`, `ServiceDetails.jsx`, `components/customer/ServiceProviderCard.jsx`
- **Symptom:** “1 Experts”, “1 client reviews”, “1 completed jobs”.
- **Fix:** Correct pluralization (`1 Expert`, `1 client review`, `1 completed job`).
- **Status:** Fixed.

---

## Found — not changed

### 18. Provider documents are publicly accessible
- **Where:** Storage bucket `profile-images`, document URLs returned by `GET /api/admin/documents`.
- **Risk:** National ID and certificate images are served from public URLs; anyone with a URL can view them.
- **Recommendation:** Move documents to a private bucket and serve short-lived signed URLs. This was left unchanged because the current app and admin lightbox rely on public URLs.

### 19. Service-role key and JWT secret remain in Git history
- **Where:** Previous versions of `.env.example` / `backend/.env.example`.
- **Risk:** The exposed service-role key bypasses RLS. Removing it from the current files does not remove it from history.
- **Recommendation:** Rotate the Supabase service-role key and JWT secret, then update local/production environments.

### 20. Providers without an availability schedule are still bookable
- **Where:** `backend/src/services/bookingService.js`
- **Behavior:** Availability validation only runs when the provider has at least one schedule row. New providers who skip availability setup can still receive bookings.
- **Why left:** Enforcing “no rows = closed” would make every newly approved provider unbookable until they configure hours. Seeded providers now have schedules.
- **Recommendation:** Require a default schedule on application/approval, then treat missing rows as closed.

---

## Verification performed

- Frontend production build: `npm run build` → passed (1686 modules).
- Backend syntax checks: `node --check` on all changed backend files → passed.
- API checks after cleanup:
  - `search=plumber` → 1 (Ram Sharma)
  - `search=plumber&city=Kathmandu` → 1
  - `category_slug=plumber` → 1
  - `category_slug=computer-technician` → 1 (Bikash)
  - `pricing_type=fixed` → 1
  - `day_of_week=1` → 3
  - `sort_by=price_low` → 500, 600, 800
  - `sort_by=price_high` → 800, 600, 500
  - Category counts → Plumber 1, Electrician 1, Computer Technician 1
- Browser checks:
  - Home search `plumber` + `Kathmandu` → 1 result
  - Login `?redirect=/become-provider` → lands on provider application
  - Booking creation → `/bookings/:id`
  - Invalid booking (closed day) → inline error, no booking created
  - Review comments render without literal quotes
  - Admin category edit → 200
  - Admin Document Vault → loads (1 folder / 3 files before cleanup), lightbox opens
  - Notifications “read all” → 200 and unread count clears
  - Logged-out mobile menu → Find Services, About, Privacy, Sign In, Get Started
  - Mobile Home, Find Service, and Provider Detail → no horizontal overflow (`scrollWidth 384 ≤ 390`)

## Audit data cleanup

- Deleted audit user `audit.customer@example.com`, provider `e011ac77-2a72-4bfd-a3c5-192bd6c56582`, and its 3 uploaded files.
- Deleted test bookings `90120531-c2ef-4fd1-94a9-489b343a5948`, `640deb78-33dc-4d1e-89f1-5b3067b6467c`, `a6cfa9c0-f031-4063-a45b-5fdfe44cd69d`.
- Removed `.playwright-mcp/audit-fixtures`.
