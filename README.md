<p align="center">
  <img src="docs/banner.svg" alt="SewaSathi — Local Service Marketplace" width="100%" />
</p>

<h1 align="center">SewaSathi</h1>

<p align="center">
  <b>Book trusted local experts for any job.</b><br />
  <sub>A full-stack local service marketplace where one account can hire and be hired.</sub>
</p>

<p align="center">
  <img alt="React 18" src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=white" />
  <img alt="Vite 6" src="https://img.shields.io/badge/Vite-6-646CFF?logo=vite&logoColor=white" />
  <img alt="Node.js 20+" src="https://img.shields.io/badge/Node.js-20%2B-339933?logo=node.js&logoColor=white" />
  <img alt="Supabase" src="https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white" />
  <img alt="Tailwind CSS 4" src="https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white" />
</p>

## 📸 Demo

<table>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/home.png" alt="SewaSathi home page" /><br />
      <sub><b>Home</b> — discover categories and verified providers</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/find-service.png" alt="Provider search and filters" /><br />
      <sub><b>Find Services</b> — search, filter, and sort providers</sub>
    </td>
  </tr>
  <tr>
    <td width="50%" align="center">
      <img src="docs/screenshots/provider-profile.png" alt="Provider profile and booking" /><br />
      <sub><b>Provider Profile</b> — reviews, services, and booking</sub>
    </td>
    <td width="50%" align="center">
      <img src="docs/screenshots/admin-dashboard.png" alt="Admin dashboard" /><br />
      <sub><b>Admin Portal</b> — approvals, bookings, and platform insights</sub>
    </td>
  </tr>
</table>

---

# Local Service Platform — Complete Project Specification

## 1. Project Overview

Build a full-stack local service marketplace where people can discover, hire, and review local service providers.

The important design decision is:

> **A user is not permanently a customer OR a provider. A single account can be both.**

For example, a plumber can use the same account to:
- provide plumbing services to other people;
- hire an electrician when the plumber needs electrical work at home;
- later review that electrician after the job is completed.

The system therefore separates the **User** from the **Provider Profile**.

Initial service categories:

1. Plumber
2. Electrician
3. Carpenter
4. Computer Technician
5. AC Repairer
6. Mobile Repairer
7. Painter
8. Photographer
9. Tutor
10. Cleaner
11. Mechanic

The architecture must allow new service categories to be added later without changing the users table or creating new application pages.

---

# 2. Technology Stack

## Frontend

- React.js
- Vite
- React Router
- Redux Toolkit
- RTK Query
- Tailwind CSS

## Backend

- Node.js
- Express.js
- REST API
- JWT authentication

## Database

- Supabase PostgreSQL

## File Storage

- Supabase Storage

## Important Security Rule

Never expose the Supabase `service_role` key to the frontend.

Frontend may only receive public/client-safe configuration.

The backend is responsible for privileged Supabase operations.

---

# 3. Core Architecture

```text
React
  ↓
React Router
  ↓
Pages
  ↓
Reusable Components
  ↓
Redux Toolkit / RTK Query
  ↓
Node.js + Express REST API
  ↓
Controllers
  ↓
Business Services
  ↓
Supabase PostgreSQL
  +
Supabase Storage
```

---

# 4. Universal Page Architecture

Do NOT create separate copies of pages for every profession.

Use universal pages such as:

```text
Home.jsx
FindService.jsx
ServiceDetails.jsx
BookingDetails.jsx
MyBookings.jsx
Profile.jsx
ProviderDashboard.jsx
ManageServices.jsx
```

Then render profession-specific components only where genuinely necessary.

Example:

```text
FindService
   ↓
ServiceProviderCard
   ↓
Provider details
   ↓
Profession-specific information
```

Do NOT create:

```text
PlumberFindService.jsx
ElectricianFindService.jsx
MechanicFindService.jsx
```

Instead:

```text
FindService.jsx
```

can dynamically render the appropriate service/category data.

---

# 5. User and Provider Model

## User

Every registered account is a user.

A user can:

- register;
- login;
- edit profile;
- search for services;
- hire providers;
- create bookings;
- upload issue pictures;
- receive bookings if they become a provider;
- provide multiple services if approved;
- review providers after completed bookings.

## Provider

Provider is an extension/profile associated with a user.

Conceptually:

```text
users
  │
  └── provider_profile
          │
          ├── provider services
          ├── availability
          ├── service areas
          ├── verification documents
          ├── bookings
          └── reputation
```

Do NOT put `provider_id` as the permanent identity of the user.

The relationship is:

```text
users.id
    ↓
providers.user_id
```

Example:

```text
users
id = 101
name = Ram

providers
id = 50
user_id = 101
status = approved
```

Here:

- `101` identifies the user/account.
- `50` identifies that user's provider profile.

If Ram hires an electrician:

```text
bookings.customer_id = 101
bookings.provider_id = 72
```

`customer_id` refers to the user who requested the job.

`provider_id` refers to the provider profile receiving the job.

---

# 6. Roles and Permissions

Use authorization based on capabilities rather than forcing mutually exclusive roles.

Recommended account roles:

```text
user
admin
```

Provider status is separate:

```text
not_provider
pending
approved
rejected
suspended
```

Therefore a normal user can become a provider without creating a second account.

Admin has access to:

- users;
- providers;
- verification;
- services;
- bookings;
- reviews;
- reports;
- moderation.

Only approved providers can receive new bookings.

A pending/rejected/suspended provider cannot accept new bookings.

---

# 7. Frontend Project Structure

```text
local-service-platform/
│
├── frontend/
│   ├── public/
│   │   └── images/
│   │
│   ├── src/
│   │   ├── assets/
│   │   │   ├── images/
│   │   │   ├── icons/
│   │   │   └── fonts/
│   │   │
│   │   ├── components/
│   │   │   ├── common/
│   │   │   │   ├── Navbar.jsx
│   │   │   │   ├── Footer.jsx
│   │   │   │   ├── Button.jsx
│   │   │   │   ├── Modal.jsx
│   │   │   │   ├── Loader.jsx
│   │   │   │   ├── ErrorMessage.jsx
│   │   │   │   ├── SearchBar.jsx
│   │   │   │   ├── Pagination.jsx
│   │   │   │   ├── ConfirmDialog.jsx
│   │   │   │   ├── Rating.jsx
│   │   │   │   ├── ImageUploader.jsx
│   │   │   │   ├── FileUploader.jsx
│   │   │   │   └── EmptyState.jsx
│   │   │
│   │   │   ├── auth/
│   │   │   │   ├── LoginForm.jsx
│   │   │   │   ├── RegisterForm.jsx
│   │   │   │   ├── ForgotPasswordForm.jsx
│   │   │   │   ├── ResetPasswordForm.jsx
│   │   │   │   └── ProtectedRoute.jsx
│   │   │
│   │   │   ├── user/
│   │   │   │   ├── UserProfile.jsx
│   │   │   │   ├── EditProfile.jsx
│   │   │   │   ├── ProfileImage.jsx
│   │   │   │   └── UserMenu.jsx
│   │   │
│   │   │   ├── customer/
│   │   │   │   ├── ServiceSearch.jsx
│   │   │   │   ├── ServiceFilter.jsx
│   │   │   │   ├── ServiceProviderCard.jsx
│   │   │   │   ├── ProviderDetails.jsx
│   │   │   │   ├── BookingForm.jsx
│   │   │   │   ├── BookingCard.jsx
│   │   │   │   ├── BookingStatus.jsx
│   │   │   │   ├── IssueDescription.jsx
│   │   │   │   ├── IssueImageUploader.jsx
│   │   │   │   └── ReviewForm.jsx
│   │   │
│   │   │   ├── provider/
│   │   │   │   ├── ProviderProfile.jsx
│   │   │   │   ├── ProviderRegistration.jsx
│   │   │   │   ├── ProviderVerification.jsx
│   │   │   │   ├── DocumentUpload.jsx
│   │   │   │   ├── AvailabilityForm.jsx
│   │   │   │   ├── ServiceAreaForm.jsx
│   │   │   │   ├── ProviderBookingCard.jsx
│   │   │   │   ├── BookingRequest.jsx
│   │   │   │   ├── BookingStatusUpdater.jsx
│   │   │   │   ├── ServiceEditor.jsx
│   │   │   │   └── ProviderStats.jsx
│   │   │
│   │   │   ├── admin/
│   │   │   │   ├── AdminSidebar.jsx
│   │   │   │   ├── AdminHeader.jsx
│   │   │   │   ├── UserManagement.jsx
│   │   │   │   ├── ProviderManagement.jsx
│   │   │   │   ├── VerificationManagement.jsx
│   │   │   │   ├── DocumentVerification.jsx
│   │   │   │   ├── ServiceManagement.jsx
│   │   │   │   ├── BookingManagement.jsx
│   │   │   │   ├── ReviewManagement.jsx
│   │   │   │   └── DashboardStats.jsx
│   │   │
│   │   │   ├── plumber_components/
│   │   │   ├── electrician_components/
│   │   │   ├── carpenter_components/
│   │   │   ├── computer_technician_components/
│   │   │   ├── ac_repairer_components/
│   │   │   ├── mobile_repairer_components/
│   │   │   ├── painter_components/
│   │   │   ├── photographer_components/
│   │   │   ├── tutor_components/
│   │   │   ├── cleaner_components/
│   │   │   └── mechanic_components/
│   │   │
│   │   ├── pages/
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   ├── Dashboard.jsx
│   │   │   ├── FindService.jsx
│   │   │   ├── ServiceDetails.jsx
│   │   │   ├── BookingDetails.jsx
│   │   │   ├── MyBookings.jsx
│   │   │   ├── MyReviews.jsx
│   │   │   ├── Profile.jsx
│   │   │   ├── ProviderDashboard.jsx
│   │   │   ├── BecomeProvider.jsx
│   │   │   ├── ManageServices.jsx
│   │   │   ├── ManageAvailability.jsx
│   │   │   ├── ManageServiceArea.jsx
│   │   │   ├── ProviderBookings.jsx
│   │   │   └── VerificationStatus.jsx
│   │   │
│   │   ├── admin/
│   │   │   └── pages/
│   │   │       ├── AdminDashboard.jsx
│   │   │       ├── Users.jsx
│   │   │       ├── Providers.jsx
│   │   │       ├── ProviderVerification.jsx
│   │   │       ├── Documents.jsx
│   │   │       ├── Services.jsx
│   │   │       ├── Bookings.jsx
│   │   │       ├── Reviews.jsx
│   │   │       └── Reports.jsx
│   │   │
│   │   ├── redux/
│   │   │   ├── store.js
│   │   │   ├── slices/
│   │   │   │   ├── authSlice.js
│   │   │   │   ├── userSlice.js
│   │   │   │   ├── serviceSlice.js
│   │   │   │   ├── providerSlice.js
│   │   │   │   ├── bookingSlice.js
│   │   │   │   ├── reviewSlice.js
│   │   │   │   ├── notificationSlice.js
│   │   │   │   ├── verificationSlice.js
│   │   │   │   └── adminSlice.js
│   │   │   └── api/
│   │   │       ├── authApi.js
│   │   │       ├── userApi.js
│   │   │       ├── serviceApi.js
│   │   │       ├── providerApi.js
│   │   │       ├── bookingApi.js
│   │   │       ├── reviewApi.js
│   │   │       ├── notificationApi.js
│   │   │       └── adminApi.js
│   │   │
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   ├── uploadService.js
│   │   │   └── imageService.js
│   │   │
│   │   ├── hooks/
│   │   │   ├── useAuth.js
│   │   │   ├── useBooking.js
│   │   │   ├── useProvider.js
│   │   │   ├── useServices.js
│   │   │   ├── useReviews.js
│   │   │   └── useUpload.js
│   │   │
│   │   ├── utils/
│   │   │   ├── constants.js
│   │   │   ├── validators.js
│   │   │   ├── formatters.js
│   │   │   └── helpers.js
│   │   │
│   │   ├── routes/
│   │   │   └── AppRoutes.jsx
│   │   ├── App.jsx
│   │   └── main.jsx
│   │
│   ├── package.json
│   ├── vite.config.js
│   └── .env.example
```

---

# 8. Profession-Specific Components

Each profession folder may contain UI components that genuinely differ by profession.

Example:

```text
plumber_components/
├── PlumbingServiceSelector.jsx
├── PlumbingProfileForm.jsx
├── PlumbingServiceList.jsx
└── PlumbingBookingInfo.jsx
```

Electrician:

```text
electrician_components/
├── ElectricalServiceSelector.jsx
├── ElectricalProfileForm.jsx
├── ElectricalServiceList.jsx
└── ElectricalBookingInfo.jsx
```

The same pattern applies to all 11 categories.

These components must NOT duplicate universal booking, profile, rating, upload, or navigation logic unless there is a real profession-specific difference.

---

# 9. Backend Project Structure

```text
backend/
│
├── src/
│   ├── config/
│   │   ├── env.js
│   │   ├── database.js
│   │   └── supabase.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── userController.js
│   │   ├── providerController.js
│   │   ├── serviceController.js
│   │   ├── bookingController.js
│   │   ├── reviewController.js
│   │   ├── availabilityController.js
│   │   ├── serviceAreaController.js
│   │   ├── verificationController.js
│   │   ├── uploadController.js
│   │   ├── notificationController.js
│   │   └── adminController.js
│   │
│   ├── services/
│   │   ├── authService.js
│   │   ├── userService.js
│   │   ├── providerService.js
│   │   ├── serviceService.js
│   │   ├── bookingService.js
│   │   ├── reviewService.js
│   │   ├── verificationService.js
│   │   ├── uploadService.js
│   │   ├── notificationService.js
│   │   └── adminService.js
│   │
│   ├── models/
│   │   ├── userModel.js
│   │   ├── providerModel.js
│   │   ├── serviceCategoryModel.js
│   │   ├── providerServiceModel.js
│   │   ├── bookingModel.js
│   │   ├── bookingAttachmentModel.js
│   │   ├── reviewModel.js
│   │   ├── availabilityModel.js
│   │   ├── serviceAreaModel.js
│   │   ├── verificationModel.js
│   │   └── notificationModel.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── userRoutes.js
│   │   ├── providerRoutes.js
│   │   ├── serviceRoutes.js
│   │   ├── bookingRoutes.js
│   │   ├── reviewRoutes.js
│   │   ├── availabilityRoutes.js
│   │   ├── serviceAreaRoutes.js
│   │   ├── verificationRoutes.js
│   │   ├── uploadRoutes.js
│   │   ├── notificationRoutes.js
│   │   └── adminRoutes.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   ├── adminMiddleware.js
│   │   ├── providerMiddleware.js
│   │   ├── validationMiddleware.js
│   │   ├── errorMiddleware.js
│   │   └── rateLimitMiddleware.js
│   │
│   ├── validators/
│   │   ├── authValidator.js
│   │   ├── userValidator.js
│   │   ├── providerValidator.js
│   │   ├── bookingValidator.js
│   │   ├── reviewValidator.js
│   │   └── verificationValidator.js
│   │
│   ├── utils/
│   │   ├── jwt.js
│   │   ├── password.js
│   │   ├── response.js
│   │   ├── logger.js
│   │   └── constants.js
│   │
│   ├── app.js
│   └── server.js
│
├── package.json
└── .env.example
```

---

# 10. Database Design

Use normalized relational tables.

## 10.1 users

```text
users
--------------------------------
id                  UUID PK
auth_user_id        UUID UNIQUE
full_name           TEXT
email               TEXT UNIQUE
phone               TEXT UNIQUE
profile_image_path  TEXT
address             TEXT
city                TEXT
district            TEXT
created_at          TIMESTAMP
updated_at          TIMESTAMP
```

If using a custom JWT authentication system, `auth_user_id` can be replaced with the application's user identity.

Do not store plaintext passwords.

---

# 11. provider_profiles

```text
provider_profiles
--------------------------------
id                    UUID PK
user_id               UUID FK → users.id
bio                   TEXT
experience_years      INTEGER
verification_status   ENUM
average_rating        NUMERIC
total_reviews         INTEGER
completed_jobs        INTEGER
created_at            TIMESTAMP
updated_at            TIMESTAMP
```

`user_id` should be UNIQUE so one user has one provider profile.

Possible verification states:

```text
pending
approved
rejected
suspended
```

---

# 12. service_categories

```text
service_categories
--------------------------------
id              UUID PK
name            TEXT UNIQUE
slug            TEXT UNIQUE
description     TEXT
icon_path       TEXT
is_active       BOOLEAN
created_at      TIMESTAMP
```

Seed with:

```text
Plumber
Electrician
Carpenter
Computer Technician
AC Repairer
Mobile Repairer
Painter
Photographer
Tutor
Cleaner
Mechanic
```

---

# 13. provider_services

A provider can provide multiple services.

```text
provider_services
--------------------------------
id                  UUID PK
provider_id         UUID FK → provider_profiles.id
category_id         UUID FK → service_categories.id
title               TEXT
description         TEXT
starting_price      NUMERIC
pricing_type        TEXT
is_active           BOOLEAN
created_at          TIMESTAMP
updated_at          TIMESTAMP
```

Recommended pricing types:

```text
fixed
hourly
starting_from
negotiable
```

Example:

```text
Provider: Ram
Category: Plumbing

title:
Bathroom Pipe Repair

description:
Experienced bathroom pipe and leakage repair.

starting_price:
500

pricing_type:
starting_from
```

A provider may have multiple services under one category.

---

# 14. service_areas

```text
service_areas
--------------------------------
id              UUID PK
provider_id     UUID FK → provider_profiles.id
city            TEXT
district        TEXT
area_name       TEXT
radius_km       NUMERIC
created_at      TIMESTAMP
```

This allows customers to find providers who serve their area.

---

# 15. provider_availability

```text
provider_availability
--------------------------------
id              UUID PK
provider_id     UUID FK → provider_profiles.id
day_of_week     INTEGER
start_time      TIME
end_time        TIME
is_available    BOOLEAN
```

Use:

```text
0 = Sunday
1 = Monday
...
6 = Saturday
```

Allow providers to define weekly availability.

---

# 16. bookings

```text
bookings
--------------------------------
id                  UUID PK
customer_id         UUID FK → users.id
provider_id         UUID FK → provider_profiles.id
provider_service_id UUID FK → provider_services.id
issue_description   TEXT
service_address     TEXT
city                TEXT
district            TEXT
scheduled_date      DATE
scheduled_start     TIME
scheduled_end       TIME
status              ENUM
estimated_price     NUMERIC
final_price         NUMERIC
customer_note       TEXT
provider_note       TEXT
created_at          TIMESTAMP
updated_at          TIMESTAMP
completed_at        TIMESTAMP
```

Booking statuses:

```text
pending
accepted
rejected
cancelled
in_progress
completed
```

Optional future status:

```text
no_show
```

---

# 17. booking_attachments

Customer issue images belong to a booking.

```text
booking_attachments
--------------------------------
id              UUID PK
booking_id      UUID FK → bookings.id
file_path       TEXT
file_type       TEXT
file_size       INTEGER
created_at      TIMESTAMP
```

Example:

```text
booking-issues/
  booking_5001/
    image_1.jpg
    image_2.jpg
```

Only store the storage path in PostgreSQL.

---

# 18. provider_documents

Provider verification documents:

```text
provider_documents
--------------------------------
id                    UUID PK
provider_id           UUID FK → provider_profiles.id
document_type         TEXT
file_path             TEXT
verification_status   ENUM
admin_note             TEXT
reviewed_by            UUID FK → users.id
reviewed_at            TIMESTAMP
created_at             TIMESTAMP
```

Document types may include:

```text
nid_front
nid_back
service_certificate
experience_certificate
other
```

Never display sensitive documents publicly.

---

# 19. reviews

```text
reviews
--------------------------------
id              UUID PK
booking_id      UUID FK → bookings.id UNIQUE
customer_id     UUID FK → users.id
provider_id     UUID FK → provider_profiles.id
rating          INTEGER
comment         TEXT
created_at      TIMESTAMP
updated_at      TIMESTAMP
```

Rules:

- rating must be 1–5;
- booking must belong to the customer;
- booking must belong to the provider;
- booking must be `completed`;
- one booking can have at most one review;
- customer cannot review before completion.

---

# 20. notifications

```text
notifications
--------------------------------
id              UUID PK
user_id         UUID FK → users.id
type            TEXT
title           TEXT
message         TEXT
reference_type  TEXT
reference_id    UUID
is_read         BOOLEAN
created_at      TIMESTAMP
```

Examples:

```text
New booking request
Booking accepted
Booking rejected
Booking cancelled
Job completed
New review
Provider approved
Provider rejected
```

---

# 21. Database Relationships

```text
users
 │
 ├───────────────┐
 │               │
 │               ▼
 │       provider_profiles
 │               │
 │       ┌───────┼──────────────┐
 │       │       │              │
 │       ▼       ▼              ▼
 │   provider_  availability  service_areas
 │   services
 │       │
 │       ▼
 │ service_categories
 │
 │
 ├───────────────┐
 │               │
 ▼               ▼
bookings      notifications
 │
 ├───────────────┐
 │               │
 ▼               ▼
booking_       reviews
attachments
```

Important relationships:

```text
users 1 ─── 0..1 provider_profiles

provider_profiles 1 ─── many provider_services

service_categories 1 ─── many provider_services

provider_profiles 1 ─── many service_areas

provider_profiles 1 ─── many provider_availability

users 1 ─── many bookings as customer

provider_profiles 1 ─── many bookings as provider

provider_services 1 ─── many bookings

bookings 1 ─── many booking_attachments

bookings 1 ─── 0..1 reviews

users 1 ─── many notifications
```

---

# 22. Provider Verification Flow

```text
User
 ↓
Become Provider
 ↓
Select Service Category
 ↓
Create Provider Profile
 ↓
Enter Experience/Bio
 ↓
Upload NID
 ↓
Upload Service Certificate
 ↓
Upload Other Required Documents
 ↓
Submit
 ↓
PENDING
 ↓
Admin Review
 ├── APPROVE → Provider can receive bookings
 └── REJECT → Provider can fix/resubmit
```

Provider profile should not become publicly bookable until approved.

---

# 23. Customer Booking Flow

```text
Customer
 ↓
Find Service
 ↓
Search/filter by:
  - category
  - location
  - rating
  - availability
  - price
 ↓
Open Provider
 ↓
Select Provider Service
 ↓
Describe Problem
 ↓
Attach Issue Pictures (optional)
 ↓
Select Address
 ↓
Select Date/Time
 ↓
Send Booking
 ↓
PENDING
 ↓
Provider
 ├── Accept
 │    ↓
 │  ACCEPTED
 │    ↓
 │  IN_PROGRESS
 │    ↓
 │  COMPLETED
 │    ↓
 │  Customer Review
 │
 └── Reject
      ↓
    REJECTED
```

---

# 24. Booking Security Rules

Backend must enforce:

### Customer

A customer can:

- create their own bookings;
- see their own bookings;
- cancel according to booking rules;
- review only their own completed bookings.

### Provider

A provider can:

- see bookings assigned to their provider profile;
- accept/reject pending bookings;
- update accepted bookings;
- mark jobs completed;
- view customer issue information.

### Admin

Admin can manage and moderate all bookings.

Never trust IDs supplied by the frontend without checking ownership/authorization.

---

# 25. Customer Issue Images

Customer can attach pictures while creating a booking.

Example:

```text
Service:
Electrical Repair

Problem:
The wall socket is damaged.

Pictures:
socket.jpg
switch.jpg
```

Store files in Supabase Storage:

```text
booking-issues/
  {booking_id}/
    image_1.jpg
    image_2.jpg
```

Validate:

- file type;
- file size;
- number of attachments.

Do not allow arbitrary executable files.

---

# 26. Supabase Storage Buckets

Recommended private buckets:

```text
profile-images
booking-issues
provider-documents
service-images
```

Provider verification documents must remain private.

Use backend-generated signed URLs when temporary access is required.

---

# 27. Rating and Reputation

Ratings are based on completed bookings.

```text
COMPLETED BOOKING
       ↓
Customer Review
       ↓
Rating 1–5
       ↓
Provider Reputation
```

Provider profile should show:

```text
Average Rating
Total Reviews
Completed Jobs
```

Example:

```text
Ram Sharma
Plumber

4.8 / 5
126 Reviews
126 Completed Jobs
```

Prevent fake reviews by requiring a completed booking.

The average rating should be calculated from reviews rather than trusted from frontend input.

---

# 28. Provider Service Editing

Providers can edit their own service:

```text
title
description
starting_price
pricing_type
is_active
```

Providers must not be allowed to change ownership or category in a way that bypasses verification rules.

If changing a profession/category requires a different certificate, send the provider through the appropriate verification process.

---

# 29. Admin Dashboard

Admin dashboard should contain:

```text
Overview
Users
Providers
Pending Verification
Documents
Services
Bookings
Reviews
Reports
```

Dashboard statistics:

```text
Total Users
Total Providers
Pending Providers
Approved Providers
Total Bookings
Completed Bookings
Cancelled Bookings
Average Rating
```

Admin can:

- approve/reject provider applications;
- inspect submitted documents;
- suspend providers;
- activate/deactivate services;
- moderate reviews;
- view bookings;
- view users;
- view reports.

Admin must not expose NID documents publicly.

---

# 30. API Structure

Base URL:

```text
/api
```

Suggested routes:

```text
POST   /api/auth/register
POST   /api/auth/login
POST   /api/auth/logout
GET    /api/auth/me

GET    /api/users/me
PATCH  /api/users/me

POST   /api/providers/apply
GET    /api/providers/me
PATCH  /api/providers/me

GET    /api/providers
GET    /api/providers/:id

GET    /api/services/categories
GET    /api/services
POST   /api/services
PATCH  /api/services/:id
DELETE /api/services/:id

GET    /api/providers/me/availability
PUT    /api/providers/me/availability

GET    /api/providers/me/service-areas
PUT    /api/providers/me/service-areas

POST   /api/bookings
GET    /api/bookings
GET    /api/bookings/:id
PATCH  /api/bookings/:id/status
POST   /api/bookings/:id/cancel

POST   /api/bookings/:id/attachments
GET    /api/bookings/:id/attachments

POST   /api/reviews
GET    /api/providers/:id/reviews
PATCH  /api/reviews/:id

POST   /api/providers/me/documents
GET    /api/providers/me/verification
```

Admin:

```text
GET    /api/admin/dashboard
GET    /api/admin/users
GET    /api/admin/providers
GET    /api/admin/providers/pending
PATCH  /api/admin/providers/:id/approve
PATCH  /api/admin/providers/:id/reject
PATCH  /api/admin/providers/:id/suspend
GET    /api/admin/documents
GET    /api/admin/bookings
GET    /api/admin/reviews
```

---

# 31. Validation and Security

Implement:

- request validation;
- authentication middleware;
- authorization middleware;
- admin middleware;
- provider middleware;
- ownership checks;
- rate limiting;
- CORS;
- secure HTTP headers;
- environment variables;
- safe error responses;
- file type validation;
- file size limits;
- SQL injection-safe queries;
- XSS-safe rendering;
- no plaintext passwords;
- no service-role key in frontend;
- no sensitive NID data in public responses.

Do not return unnecessary sensitive fields from API responses.

---

# 32. Authentication Decision

Use one consistent authentication architecture.

Preferred option for this project:

```text
Supabase Auth
     ↓
Node/Express verifies Supabase JWT
     ↓
users table stores application profile
```

If implementing custom JWT authentication instead, do not also create a second competing authentication system.

The final implementation must choose one approach and use it consistently.

For a Supabase-based project, prefer Supabase Auth unless there is a strong technical reason not to.

---

# 33. Redux Toolkit Responsibilities

Use Redux Toolkit for application state.

Use RTK Query for server/API state.

Suggested slices:

```text
authSlice
userSlice
serviceSlice
providerSlice
bookingSlice
reviewSlice
notificationSlice
verificationSlice
adminSlice
```

RTK Query APIs:

```text
authApi
userApi
serviceApi
providerApi
bookingApi
reviewApi
notificationApi
adminApi
```

Avoid duplicating the same API data in both local slices and RTK Query cache unless necessary.

---

# 34. UI/UX Requirements

Build a modern, responsive UI.

Must support:

- desktop;
- tablet;
- mobile.

Use:

- clean navigation;
- loading states;
- empty states;
- error states;
- confirmation dialogs;
- form validation;
- responsive cards;
- accessible buttons/forms;
- clear booking status badges;
- provider verification badges;
- ratings;
- image previews;
- document upload progress;
- pagination where appropriate.

Do not make the UI look like a generic CRUD admin template.

The main customer interface should feel like a real service marketplace.

---

# 35. Important UX Flows

## Register

```text
Register
 ↓
Create User
 ↓
Login
 ↓
User Dashboard
```

## Become Provider

```text
Dashboard
 ↓
Become Provider
 ↓
Provider Form
 ↓
Select Category
 ↓
Documents
 ↓
Submit
 ↓
Verification Status
```

## Hire a Provider

```text
Find Service
 ↓
Filter
 ↓
Provider Details
 ↓
Select Service
 ↓
Booking Form
 ↓
Problem Description
 ↓
Issue Pictures
 ↓
Date/Time
 ↓
Submit
```

## Provider Booking

```text
Provider Dashboard
 ↓
Pending Requests
 ↓
Booking Details
 ↓
Accept / Reject
 ↓
Accepted
 ↓
Start Job
 ↓
Complete Job
```

## Review

```text
Completed Booking
 ↓
Write Review
 ↓
1–5 Rating
 ↓
Comment
 ↓
Submit
```

---

# 36. Development Order

Implement in this order:

1. Create project structure.
2. Configure React/Vite.
3. Configure Redux Toolkit and RTK Query.
4. Configure Node.js/Express.
5. Configure environment variables.
6. Configure Supabase.
7. Create database migrations.
8. Create service-category seed data.
9. Create Supabase Storage buckets.
10. Configure authentication.
11. Implement registration/login/logout/current-user.
12. Implement user profile.
13. Implement provider application.
14. Implement provider document upload.
15. Implement admin provider verification.
16. Implement provider services.
17. Implement service editing.
18. Implement availability.
19. Implement service areas.
20. Implement provider search/filtering.
21. Implement booking creation.
22. Implement issue-picture upload.
23. Implement provider accept/reject.
24. Implement booking status transitions.
25. Implement completed jobs.
26. Implement reviews and ratings.
27. Implement notifications.
28. Implement admin dashboard.
29. Implement reports/statistics.
30. Add validation/security.
31. Add responsive UI polish.
32. Test all major workflows.
33. Fix errors.
34. Prepare deployment.

---

# 37. Testing Requirements

Test at minimum:

### Authentication

- registration;
- duplicate email;
- duplicate phone;
- login;
- logout;
- protected routes.

### Provider

- become provider;
- document upload;
- pending status;
- approval;
- rejection;
- resubmission;
- suspension.

### Services

- create service;
- edit service;
- deactivate service;
- provider ownership.

### Booking

- create booking;
- accept;
- reject;
- cancel;
- start;
- complete;
- unauthorized booking access.

### Reviews

- review completed booking;
- reject review for pending booking;
- prevent duplicate review;
- validate 1–5 rating.

### Files

- valid image;
- invalid file type;
- oversized file;
- private document access;
- signed URL access.

---

# 38. Important Business Rules

1. One user can be both customer and provider.
2. One user should not need multiple accounts for different professions.
3. One provider profile can offer multiple services.
4. A provider must be approved before receiving bookings.
5. A provider can hire another provider using the same account.
6. Customers can attach issue pictures to bookings.
7. Reviews are allowed only after completed bookings.
8. One booking can have only one customer review.
9. Providers can edit their own services.
10. Provider documents are private.
11. NID information must never be publicly exposed.
12. Service categories are database records, not hard-coded user roles.
13. Backend must enforce all ownership and permission rules.
14. Frontend route protection alone is not security.
15. Storage paths are stored in PostgreSQL; files remain in Supabase Storage.
16. Do not trust prices, provider IDs, customer IDs, status changes, or ownership data supplied by the frontend.
17. Booking status transitions must be validated on the backend.
18. Only the customer who owns a booking can review it.
19. Only the assigned provider can accept/reject/update their booking.
20. Admin actions require admin authorization.

---

# 39. Antigravity Build Instructions

The following instructions are intended to be given to Google Antigravity or another coding agent.

The agent must first read this entire README before generating code.

Do not begin implementation based on only the project tree. Understand the complete data model, workflows, security rules, and business rules first.

## Required Build Behavior

- Scan the complete README.
- Treat the README as the source of truth.
- Inspect the existing repository before creating files.
- Do not overwrite existing working code without understanding it.
- Create the frontend and backend structure described here.
- Implement the database schema using Supabase migrations.
- Create seed data for all initial service categories.
- Configure Supabase Storage.
- Implement authentication consistently.
- Prefer Supabase Auth + backend JWT verification.
- Implement REST APIs.
- Connect React to the APIs through Redux Toolkit/RTK Query.
- Implement responsive UI.
- Implement all major user workflows.
- Implement role/capability authorization on the backend.
- Implement file upload security.
- Implement provider verification.
- Implement booking lifecycle validation.
- Implement rating/reputation.
- Implement admin moderation.
- Add meaningful loading/error/empty states.
- Do not create duplicate profession-specific pages.
- Reuse universal pages and components.
- Use profession-specific components only where needed.

## Do Not Do These Things

Do not:

- store passwords in plaintext;
- expose Supabase service-role credentials;
- store image binaries in PostgreSQL;
- expose NID documents publicly;
- trust IDs from the frontend;
- allow users to review incomplete bookings;
- allow providers to accept bookings while unverified;
- create separate accounts for each profession;
- create 11 duplicate versions of universal pages;
- hard-code provider categories into the users table;
- put all application logic inside React components;
- put all backend logic inside route files;
- skip backend authorization because frontend routes are protected.

---

# 40. Antigravity Implementation Prompt

Copy the following prompt into Antigravity after placing this README.md in the project root.

```text
You are the lead full-stack engineer responsible for building this project.

FIRST: Read the COMPLETE README.md file in the repository from beginning to end.

Do not start coding until you understand:
1. the architecture;
2. the user/provider relationship;
3. the database relationships;
4. the booking lifecycle;
5. provider verification;
6. Supabase Storage requirements;
7. ratings/reputation;
8. admin permissions;
9. security rules;
10. the universal-page + profession-specific-component architecture.

The README.md is the source of truth.

PROJECT:
Local Service Platform

TECHNOLOGY:
Frontend:
- React.js
- Vite
- React Router
- Redux Toolkit
- RTK Query
- Tailwind CSS

Backend:
- Node.js
- Express.js
- REST API

Database:
- Supabase PostgreSQL

Authentication:
- Prefer Supabase Auth with backend JWT verification.
- Do not create two competing authentication systems.

Storage:
- Supabase Storage.

MAIN CONCEPT:
A single user account can be both:
- customer;
- service provider.

A plumber can hire an electrician using the same account.

Do NOT create separate accounts for each profession.

DATABASE:
Implement the normalized relational schema described in README.md:
- users
- provider_profiles
- service_categories
- provider_services
- service_areas
- provider_availability
- bookings
- booking_attachments
- provider_documents
- reviews
- notifications

Create proper:
- primary keys;
- foreign keys;
- unique constraints;
- indexes where useful;
- check constraints;
- timestamps;
- status constraints.

Create seed data for:
1. Plumber
2. Electrician
3. Carpenter
4. Computer Technician
5. AC Repairer
6. Mobile Repairer
7. Painter
8. Photographer
9. Tutor
10. Cleaner
11. Mechanic

AUTHORIZATION:
Do not treat customer and provider as mutually exclusive roles.

A user may become a provider.

Provider verification status:
- pending
- approved
- rejected
- suspended

Only approved providers can receive new bookings.

ADMIN:
Implement admin-only APIs and pages for:
- users;
- providers;
- verification;
- documents;
- services;
- bookings;
- reviews;
- reports.

PROVIDER VERIFICATION:
Implement:
- become provider;
- service selection;
- provider profile;
- NID upload;
- service certificate upload;
- other document upload;
- pending status;
- admin approval;
- admin rejection;
- resubmission;
- suspension.

Sensitive provider documents must be private.

STORAGE:
Create appropriate Supabase Storage buckets:
- profile-images
- booking-issues
- provider-documents
- service-images

Never expose service-role credentials in the frontend.

CUSTOMER BOOKING:
A customer must be able to:
- search services;
- filter providers;
- see provider details;
- see ratings;
- select a provider service;
- describe the problem;
- optionally attach issue images;
- enter service address;
- choose date/time;
- submit booking.

PROVIDER BOOKING:
Provider must be able to:
- see pending requests;
- view booking details;
- see issue description;
- view authorized issue images;
- accept/reject;
- start job;
- complete job.

Validate booking status transitions on the backend.

REVIEWS:
Only allow reviews when:
- booking belongs to the authenticated customer;
- booking belongs to the provider being reviewed;
- booking status is completed;
- no review already exists.

Rating must be integer 1–5.

SERVICE EDITING:
Providers can edit their own:
- title;
- description;
- starting price;
- pricing type;
- active status.

Do not allow unauthorized provider-service modifications.

FRONTEND ARCHITECTURE:
Use universal pages:
- Home
- FindService
- ServiceDetails
- BookingDetails
- MyBookings
- Profile
- ProviderDashboard
- ManageServices
- ManageAvailability
- ManageServiceArea
- ProviderBookings

Do NOT create:
- PlumberFindService
- ElectricianFindService
- MechanicFindService
etc.

Use profession-specific components only when a profession requires different UI/data.

STATE:
Use Redux Toolkit for application state.
Use RTK Query for API/server state.
Avoid unnecessary duplication between slices and RTK Query cache.

BACKEND:
Use:
- routes;
- controllers;
- services;
- models;
- middleware;
- validators;
- utils.

Do not put all business logic in routes or controllers.

SECURITY:
Implement:
- JWT verification;
- authorization;
- ownership checks;
- admin checks;
- provider checks;
- validation;
- rate limiting;
- CORS;
- secure headers;
- environment variables;
- safe error responses;
- upload validation;
- file-size limits.

Never trust:
- user IDs;
- provider IDs;
- booking IDs;
- prices;
- status values;
- ownership claims
from the frontend without server-side verification.

UI:
Create a modern, professional service marketplace UI rather than a generic CRUD dashboard.

Support:
- mobile;
- tablet;
- desktop.

Include:
- loading states;
- error states;
- empty states;
- confirmation dialogs;
- validation messages;
- image previews;
- upload progress;
- booking status badges;
- provider verification badges;
- ratings.

IMPLEMENTATION PROCESS:

Phase 1:
Inspect repository and README.

Phase 2:
Create/configure frontend and backend.

Phase 3:
Create Supabase database schema and migrations.

Phase 4:
Create service-category seed data.

Phase 5:
Configure Supabase Storage.

Phase 6:
Implement authentication.

Phase 7:
Implement user profile.

Phase 8:
Implement provider application and verification.

Phase 9:
Implement provider services.

Phase 10:
Implement service search and filtering.

Phase 11:
Implement availability and service areas.

Phase 12:
Implement bookings.

Phase 13:
Implement issue image uploads.

Phase 14:
Implement booking status lifecycle.

Phase 15:
Implement reviews and reputation.

Phase 16:
Implement notifications.

Phase 17:
Implement admin dashboard.

Phase 18:
Implement validation/security.

Phase 19:
Test all workflows.

Phase 20:
Fix errors and polish UI.

IMPORTANT:
Do not merely generate placeholder files.

Implement working functionality.

If external credentials are unavailable:
- create .env.example;
- clearly document required variables;
- use safe configuration placeholders;
- do not invent real credentials.

After each major phase:
1. verify the code;
2. check imports;
3. check API routes;
4. check database relationships;
5. check authorization;
6. fix errors before moving forward.

At the end, provide:
1. final project structure;
2. database schema summary;
3. API endpoint summary;
4. required environment variables;
5. setup instructions;
6. test credentials if seed accounts were created;
7. known limitations;
8. commands to run frontend and backend.

Do not stop after creating the folder structure.
Build the actual working application described by README.md.
```

---

# 41. Final Acceptance Checklist

Before considering the project complete, verify:

```text
[ ] React frontend runs
[ ] Express backend runs
[ ] Supabase connection works
[ ] Authentication works
[ ] User profile works
[ ] User can become provider
[ ] Provider documents upload
[ ] Admin can verify provider
[ ] Provider can create services
[ ] Provider can edit services
[ ] Provider can set availability
[ ] Provider can set service area
[ ] Customer can search providers
[ ] Customer can filter providers
[ ] Customer can create booking
[ ] Customer can attach issue pictures
[ ] Provider receives booking request
[ ] Provider can accept/reject
[ ] Provider can update booking status
[ ] Completed booking works
[ ] Customer can review
[ ] Duplicate review prevented
[ ] Provider rating updates
[ ] Notifications work
[ ] Admin dashboard works
[ ] Sensitive documents remain private
[ ] Backend authorization works
[ ] Mobile UI works
[ ] No profession-specific duplicate pages
[ ] Environment variables are protected
[ ] No service-role key in frontend
```

---

# 42. Final Project Goal

The finished application should behave like a real local service marketplace.

Example:

```text
Ram
 │
 ├── User Account
 │
 ├── Approved Provider
 │      └── Plumbing Service
 │
 └── Customer
        │
        └── Hires
              ↓
          Electrician
```

The same account can therefore participate in the platform from both sides without creating duplicate accounts.

The system should be scalable enough to add new professions later by inserting a new service category and, when necessary, adding only the profession-specific components/UI required for that category.
