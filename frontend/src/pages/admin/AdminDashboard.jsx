import { Link } from 'react-router-dom';
import { useGetAdminStatsQuery } from '../../redux/api/adminApi.js';
import { Loader } from '../../components/common/Loader.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Users, Briefcase, ShieldCheck, Calendar, ArrowRight, AlertTriangle } from 'lucide-react';

export const AdminDashboard = () => {
  const { data, isLoading } = useGetAdminStatsQuery();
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
  } = stats || {};

  const kpis = [
    { icon: Users, value: totalUsers, label: 'Registered Accounts', color: 'bg-indigo-50 text-indigo-600' },
    { icon: Briefcase, value: totalProviders, label: 'Approved Providers', color: 'bg-emerald-50 text-emerald-600' },
    { icon: ShieldCheck, value: pendingProviders, label: 'Pending Approvals', color: 'bg-amber-50 text-amber-600' },
    { icon: Calendar, value: totalBookings, label: `Total Bookings (${completedBookings} completed)`, color: 'bg-blue-50 text-blue-600' },
  ];

  const shortcuts = [
    { to: '/admin/verification', title: 'Provider Approvals', description: 'Inspect submitted IDs and approve or decline requests.', badge: pendingProviders > 0 ? `${pendingProviders} new` : null },
    { to: '/admin/bookings', title: 'Audit Service Bookings', description: 'View real-time status across all ongoing local jobs.' },
    { to: '/admin/reviews', title: 'Review Moderation', description: 'Audit ratings and maintain platform integrity.' },
  ];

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
        {kpis.map(({ icon: Icon, value, label, color }) => (
          <div key={label} className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs space-y-2">
            <div className={`w-10 h-10 rounded-2xl ${color} flex items-center justify-center`}>
              <Icon className="w-5 h-5" />
            </div>
            <div className="text-2xl font-black text-slate-900">{value}</div>
            <p className="text-xs text-slate-400 font-medium">{label}</p>
          </div>
        ))}
      </div>

      {/* Moderation Shortcuts */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {shortcuts.map(({ to, title, description, badge }) => (
          <Link
            key={to}
            to={to}
            className="bg-white rounded-3xl p-6 border border-slate-100 shadow-xs hover:shadow-card transition-all flex items-center justify-between group"
          >
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base font-bold text-slate-900 group-hover:text-indigo-600">
                  {title}
                </h3>
                {badge && (
                  <span className="text-[10px] bg-rose-50 text-rose-600 font-black px-2 py-0.5 rounded-full">
                    {badge}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">{description}</p>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-400 group-hover:text-indigo-600 group-hover:translate-x-1 transition-all" />
          </Link>
        ))}
      </div>
    </div>
  );
};
