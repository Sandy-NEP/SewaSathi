import React from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';

// Universal & Customer Pages
import { Home } from '../pages/Home.jsx';
import { Login } from '../pages/Login.jsx';
import { Register } from '../pages/Register.jsx';
import { FindService } from '../pages/FindService.jsx';
import { ServiceDetails } from '../pages/ServiceDetails.jsx';
import { About } from '../pages/About.jsx';
import { PlatformRules } from '../pages/PlatformRules.jsx';
import { BookingDetails } from '../pages/BookingDetails.jsx';
import { MyBookings } from '../pages/MyBookings.jsx';
import { MyReviews } from '../pages/MyReviews.jsx';
import { Profile } from '../pages/Profile.jsx';
import { BecomeProvider } from '../pages/BecomeProvider.jsx';
import { VerificationStatus } from '../pages/VerificationStatus.jsx';

// Provider Pages
import { ProviderDashboard } from '../pages/ProviderDashboard.jsx';
import { ManageServices } from '../pages/ManageServices.jsx';
import { ManageAvailability } from '../pages/ManageAvailability.jsx';
import { ManageServiceArea } from '../pages/ManageServiceArea.jsx';
import { ProviderBookings } from '../pages/ProviderBookings.jsx';

// Admin Suite
import { AdminLayout } from '../pages/admin/AdminLayout.jsx';
import { AdminDashboard } from '../pages/admin/AdminDashboard.jsx';
import { AdminVerification } from '../pages/admin/AdminVerification.jsx';
import { AdminProviders } from '../pages/admin/AdminProviders.jsx';
import { AdminUsers } from '../pages/admin/AdminUsers.jsx';
import { AdminServices } from '../pages/admin/AdminServices.jsx';
import { AdminBookings } from '../pages/admin/AdminBookings.jsx';
import { AdminReviews } from '../pages/admin/AdminReviews.jsx';
import { AdminDocuments } from '../pages/admin/AdminDocuments.jsx';

// Route Guards
import { ProtectedRoute, AdminRoute, ProviderRoute } from '../components/auth/ProtectedRoute.jsx';

export const AppRoutes = () => {
  return (
    <Routes>
      {/* Universal Public Routes */}
      <Route path="/" element={<Home />} />
      <Route path="/about" element={<About />} />
      <Route path="/privacy-policy" element={<PlatformRules />} />
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/find-service" element={<FindService />} />
      <Route path="/providers/:id" element={<ServiceDetails />} />

      {/* Customer & Protected Routes */}
      <Route
        path="/bookings/:id"
        element={
          <ProtectedRoute>
            <BookingDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-bookings"
        element={
          <ProtectedRoute>
            <MyBookings />
          </ProtectedRoute>
        }
      />
      <Route
        path="/my-reviews"
        element={
          <ProtectedRoute>
            <MyReviews />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/become-provider"
        element={
          <ProtectedRoute>
            <BecomeProvider />
          </ProtectedRoute>
        }
      />
      <Route
        path="/verification-status"
        element={
          <ProtectedRoute>
            <VerificationStatus />
          </ProtectedRoute>
        }
      />

      {/* Provider Pages */}
      <Route
        path="/provider-dashboard"
        element={
          <ProviderRoute>
            <ProviderDashboard />
          </ProviderRoute>
        }
      />
      <Route
        path="/manage-services"
        element={
          <ProviderRoute>
            <ManageServices />
          </ProviderRoute>
        }
      />
      <Route
        path="/manage-availability"
        element={
          <ProviderRoute>
            <ManageAvailability />
          </ProviderRoute>
        }
      />
      <Route
        path="/manage-service-area"
        element={
          <ProviderRoute>
            <ManageServiceArea />
          </ProviderRoute>
        }
      />
      <Route
        path="/provider-bookings"
        element={
          <ProviderRoute>
            <ProviderBookings />
          </ProviderRoute>
        }
      />

      {/* Admin Control Center (Nested Layout) */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminLayout />
          </AdminRoute>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="verification" element={<AdminVerification />} />
        <Route path="providers" element={<AdminProviders />} />
        <Route path="users" element={<AdminUsers />} />
        <Route path="services" element={<AdminServices />} />
        <Route path="bookings" element={<AdminBookings />} />
        <Route path="reviews" element={<AdminReviews />} />
        <Route path="documents" element={<AdminDocuments />} />
      </Route>

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
