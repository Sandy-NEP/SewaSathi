import React from 'react';
import { Link, useLocation, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  Briefcase,
  ShieldCheck,
  FileText,
  Layers,
  Calendar,
  Star,
  ArrowLeft,
} from 'lucide-react';
import { Logo } from '../../components/common/Logo.jsx';

export const AdminLayout = () => {
  const location = useLocation();

  const navItems = [
    { label: 'Overview', path: '/admin', icon: LayoutDashboard, exact: true },
    { label: 'Provider Approvals', path: '/admin/verification', icon: ShieldCheck },
    { label: 'All Providers', path: '/admin/providers', icon: Briefcase },
    { label: 'User Directory', path: '/admin/users', icon: Users },
    { label: 'Service Categories', path: '/admin/services', icon: Layers },
    { label: 'Platform Bookings', path: '/admin/bookings', icon: Calendar },
    { label: 'Reviews & Feedback', path: '/admin/reviews', icon: Star },
    { label: 'Document Vault', path: '/admin/documents', icon: FileText },
  ];

  const isActive = (item) => {
    if (item.exact) return location.pathname === item.path;
    return location.pathname.startsWith(item.path);
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col lg:flex-row">
      {/* Admin Sidebar - Fixed/Sticky on viewport */}
      <aside className="w-full lg:w-64 bg-slate-900 text-white flex-shrink-0 lg:sticky lg:top-0 lg:h-screen lg:overflow-y-auto p-4 sm:p-6 flex flex-col justify-between z-30 scrollbar-thin scrollbar-thumb-slate-800">
        <div className="space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-800">
            <Logo theme="dark" size="sm" subtext="Admin Portal" to="/admin" />
          </div>

          {/* Navigation Links */}
          <nav className="space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active = isActive(item);

              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-2xl text-xs font-bold transition-all ${
                    active
                      ? 'bg-indigo-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Back to Client App */}
        <div className="pt-6 border-t border-slate-800 mt-6 lg:mt-0">
          <Link
            to="/"
            className="flex items-center gap-2 text-xs font-bold text-slate-400 hover:text-white transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Platform
          </Link>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 sm:p-8 lg:p-10 max-w-7xl overflow-x-hidden">
        <Outlet />
      </main>
    </div>
  );
};
