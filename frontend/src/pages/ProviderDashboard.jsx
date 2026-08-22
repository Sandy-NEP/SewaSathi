import React from 'react';
import { Link } from 'react-router-dom';
import { useGetMyProviderProfileQuery } from '../redux/api/providerApi.js';
import { useGetProviderBookingsQuery, useUpdateBookingStatusMutation } from '../redux/api/bookingApi.js';
import { ProviderBookingCard } from '../components/provider/ProviderBookingCard.jsx';
import { Button } from '../components/common/Button.jsx';
import { Rating } from '../components/common/Rating.jsx';
import { Badge } from '../components/common/Badge.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { formatCurrency } from '../utils/formatters.js';
import {
  Briefcase,
  Star,
  CheckCircle,
  Clock,
  Calendar,
  Layers,
  MapPin,
  ArrowRight,
  TrendingUp,
  Settings,
} from 'lucide-react';

export const ProviderDashboard = () => {
  const { data: profileData, isLoading: isProfileLoading } = useGetMyProviderProfileQuery();
  const { data: bookingsData, isLoading: isBookingsLoading, refetch } = useGetProviderBookingsQuery({ limit: 5 });
  const [updateStatus, { isLoading: isUpdating }] = useUpdateBookingStatusMutation();

  const provider = profileData?.data;
  const recentBookings = bookingsData?.data?.bookings || [];

  const handleStatusChange = async (id, status, extraData = {}) => {
    try {
      await updateStatus({ id, status, ...extraData }).unwrap();
      if (refetch) refetch();
    } catch (err) {
      alert(err?.data?.message || 'Failed to update booking status.');
    }
  };

  if (isProfileLoading) {
    return (
      <div className="py-24 text-center">
        <Loader size="lg" message="Loading your provider dashboard..." />
      </div>
    );
  }

  const {
    full_name,
    average_rating,
    total_reviews,
    completed_jobs,
    services = [],
    verification_status,
  } = provider || {};

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Welcome Banner */}
      <div className="bg-gradient-to-r from-slate-900 via-indigo-950 to-slate-900 rounded-3xl p-6 sm:p-10 text-white shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest">
              Provider Portal
            </span>
            <Badge status={verification_status} />
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white">
            Welcome back, {full_name}!
          </h1>
          <p className="text-xs text-slate-300">
            Manage your service catalog, respond to customer requests, and track your performance.
          </p>
        </div>

        <div className="flex items-center gap-3 w-full md:w-auto">
          <Link to="/manage-services">
            <Button variant="primary" size="md" icon={Layers}>
              Manage Services
            </Button>
          </Link>
          <Link to="/provider-bookings">
            <Button variant="secondary" size="md" icon={Calendar}>
              All Bookings
            </Button>
          </Link>
        </div>
      </div>

      {/* 4 Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Completed Jobs */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <CheckCircle className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-900">{completed_jobs || 0}</div>
          <p className="text-xs text-slate-400 font-medium">Completed Jobs</p>
        </div>

        {/* Rating */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <Star className="w-5 h-5" />
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-black text-slate-900">{average_rating || '5.0'}</span>
            <Rating value={average_rating || 5} size="sm" />
          </div>
          <p className="text-xs text-slate-400 font-medium">({total_reviews || 0} Total Reviews)</p>
        </div>

        {/* Active Services */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Layers className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-900">{services.length}</div>
          <p className="text-xs text-slate-400 font-medium">Listed Services</p>
        </div>

        {/* Status */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-slate-50 text-slate-700 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="text-base font-extrabold text-slate-900 capitalize">
            {verification_status}
          </div>
          <p className="text-xs text-slate-400 font-medium">Account Status</p>
        </div>
      </div>

      {/* Quick Setup Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/manage-services"
          className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-card transition-all flex items-center justify-between group"
        >
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
              Services & Pricing
            </h3>
            <p className="text-xs text-slate-500">Configure your specific job rates and pricing models.</p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/manage-availability"
          className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-card transition-all flex items-center justify-between group"
        >
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
              Working Availability
            </h3>
            <p className="text-xs text-slate-500">Set weekly active hours and days you can accept jobs.</p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/manage-service-area"
          className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-card transition-all flex items-center justify-between group"
        >
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600 transition-colors">
              Coverage Areas
            </h3>
            <p className="text-xs text-slate-500">Define the cities and neighborhood radius you serve.</p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </Link>
      </div>

      {/* Recent Booking Requests */}
      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-100 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Recent Service Bookings</h2>
            <p className="text-xs text-slate-500 mt-0.5">Latest customer requests and ongoing jobs</p>
          </div>
          <Link to="/provider-bookings">
            <Button variant="outline" size="sm" icon={ArrowRight} iconPosition="right">
              View All
            </Button>
          </Link>
        </div>

        {isBookingsLoading ? (
          <div className="py-12 text-center">
            <Loader size="md" message="Loading bookings..." />
          </div>
        ) : recentBookings.length === 0 ? (
          <p className="text-xs text-slate-400 py-6 text-center">
            No booking requests yet. They will appear here as customers hire you.
          </p>
        ) : (
          <div className="space-y-4">
            {recentBookings.map((b) => (
              <ProviderBookingCard
                key={b.id}
                booking={b}
                onAccept={(id) => handleStatusChange(id, 'accepted')}
                onReject={(id) => handleStatusChange(id, 'rejected')}
                onStartJob={(id) => handleStatusChange(id, 'in_progress')}
                onCompleteJob={(id) => handleStatusChange(id, 'completed')}
                isLoading={isUpdating}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
