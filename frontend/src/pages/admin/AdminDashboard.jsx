import React from 'react';
import { Link } from 'react-router-dom';
import { useGetAdminStatsQuery } from '../../redux/api/adminApi.js';
import { Loader } from '../../components/common/Loader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { formatCurrency } from '../../utils/formatters.js';
import {
  Users,
  Briefcase,
  ShieldCheck,
  Calendar,
  Star,
  Layers,
  ArrowRight,
  TrendingUp,
  AlertTriangle,
} from 'lucide-react';

export const AdminDashboard = () => {
  const { data, isLoading, refetch } = useGetAdminStatsQuery();
  const stats = data?.data;

  if (isLoading) {
    return (
      <div className="py-24 text-center">
        <Loader size="lg" message="Loading admin platform metrics..." />
      </div>
    );
  }

  const {
    totalUsers = 0,
    totalProviders = 0,
    pendingProviders = 0,
    totalBookings = 0,
    completedBookings = 0,
    totalReviews = 0,
    totalCategories = 0,
  } = stats || {};

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
            System Administration Overview
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Real-time analytics and platform performance metrics.
          </p>
        </div>

        {pendingProviders > 0 && (
          <Link to="/admin/verification">
            <Button variant="danger" size="md" icon={AlertTriangle}>
              {pendingProviders} Applications Pending Review
            </Button>
          </Link>
        )}
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Users */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <Users className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalUsers}</div>
          <p className="text-xs text-slate-400 font-medium">Registered Accounts</p>
        </div>

        {/* Total Providers */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center">
            <Briefcase className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalProviders}</div>
          <p className="text-xs text-slate-400 font-medium">Approved Providers</p>
        </div>

        {/* Pending Approvals */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-900">{pendingProviders}</div>
          <p className="text-xs text-slate-400 font-medium">Pending Approvals</p>
        </div>

        {/* Total Bookings */}
        <div className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm space-y-2">
          <div className="w-10 h-10 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center">
            <Calendar className="w-5 h-5" />
          </div>
          <div className="text-2xl font-black text-slate-900">{totalBookings}</div>
          <p className="text-xs text-slate-400 font-medium">
            {completedBookings} Completed Jobs
          </p>
        </div>
      </div>

      {/* Moderation Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/admin/verification"
          className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-card transition-all flex items-center justify-between group"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
                Provider Approvals
              </h3>
              {pendingProviders > 0 && (
                <span className="text-[10px] bg-rose-50 text-rose-600 font-black px-2 py-0.5 rounded-full">
                  {pendingProviders} new
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500">Inspect submitted IDs and approve or decline requests.</p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/admin/bookings"
          className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-card transition-all flex items-center justify-between group"
        >
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
              Audit Service Bookings
            </h3>
            <p className="text-xs text-slate-500">View real-time status across all ongoing local jobs.</p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </Link>

        <Link
          to="/admin/reviews"
          className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-card transition-all flex items-center justify-between group"
        >
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
              Review Moderation
            </h3>
            <p className="text-xs text-slate-500">Audit ratings and maintain platform integrity.</p>
          </div>
          <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
        </Link>
      </div>
    </div>
  );
};
