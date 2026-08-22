import React, { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth.js';
import {
  useGetNotificationsQuery,
  useGetUnreadCountQuery,
  useMarkAsReadMutation,
  useMarkAllAsReadMutation,
} from '../../redux/api/notificationApi.js';
import {
  Wrench,
  Bell,
  User,
  LogOut,
  ShieldCheck,
  Briefcase,
  Calendar,
  Layers,
  Menu,
  X,
  CheckCircle,
  Clock,
  Sparkles,
  ChevronDown,
  Search,
  HardHat,
} from 'lucide-react';
import { Button } from './Button.jsx';
import { Badge } from './Badge.jsx';
import { Logo } from './Logo.jsx';

export const Navbar = () => {
  const { user, isAuthenticated, isAdmin, isApprovedProvider, isProvider, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [isNotifOpen, setIsNotifOpen] = useState(false);

  const notifRef = useRef(null);
  const userMenuRef = useRef(null);

  // Notifications queries
  const { data: unreadData } = useGetUnreadCountQuery(undefined, { skip: !isAuthenticated });
  const { data: notifData } = useGetNotificationsQuery({ limit: 10 }, { skip: !isAuthenticated });
  const [markAsRead] = useMarkAsReadMutation();
  const [markAllAsRead] = useMarkAllAsReadMutation();

  const unreadCount = unreadData?.data?.count ?? 0;
  const notifications = Array.isArray(notifData?.data)
    ? notifData.data
    : notifData?.data?.notifications || [];

  // Close dropdowns when clicking outside and auto-mark as read if viewed
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notifRef.current && !notifRef.current.contains(event.target)) {
        if (isNotifOpen && unreadCount > 0) {
          markAllAsRead();
        }
        setIsNotifOpen(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(event.target)) {
        setIsUserMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isNotifOpen, unreadCount, markAllAsRead]);

  // Close mobile menu on route change
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleToggleNotifications = () => {
    const nextState = !isNotifOpen;
    setIsNotifOpen(nextState);
    if (nextState) {
      setIsUserMenuOpen(false);
    }
    // Automatically clear badge count upon opening/viewing the notification drawer
    if (unreadCount > 0) {
      markAllAsRead();
    }
  };

  const handleNotificationClick = async (notif) => {
    if (!notif.is_read) {
      await markAsRead(notif.id);
    }
    setIsNotifOpen(false);
    if (notif.reference_type === 'booking' && notif.reference_id) {
      navigate(`/bookings/${notif.reference_id}`);
    } else if (notif.reference_type === 'provider_application') {
      navigate('/verification-status');
    } else if (notif.reference_type === 'review') {
      navigate(isProvider ? '/provider-dashboard' : '/my-reviews');
    }
  };

  return (
    <nav className="sticky top-0 z-40 bg-white/90 backdrop-blur-md border-b border-slate-100 shadow-sm transition-all">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16 sm:h-20">
          {/* Brand Logo */}
          <Logo size="md" />

          {/* Desktop Navigation Links - Exactly 3 links */}
          <div className="hidden md:flex items-center gap-8">
            <Link
              to="/find-service"
              className={`text-sm font-semibold transition-colors flex items-center gap-1.5 ${
                location.pathname === '/find-service'
                  ? 'text-indigo-600 font-bold'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              <HardHat className="w-4 h-4 text-indigo-500" />
              Find Services
            </Link>

            <Link
              to="/about"
              className={`text-sm font-semibold transition-colors ${
                location.pathname === '/about'
                  ? 'text-indigo-600 font-bold'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              About
            </Link>

            <Link
              to="/privacy-policy"
              className={`text-sm font-semibold transition-colors ${
                location.pathname === '/privacy-policy'
                  ? 'text-indigo-600 font-bold'
                  : 'text-slate-600 hover:text-indigo-600'
              }`}
            >
              Privacy & Policy
            </Link>
          </div>

          {/* Right Action Icons & Auth */}
          <div className="hidden md:flex items-center gap-3">
            {/* Become a Provider CTA if not already a provider */}
            {(!isAuthenticated || !isProvider) && (
              <Link to={isAuthenticated ? '/become-provider' : '/register?role=provider'}>
                <Button variant="ghost" size="sm" className="text-slate-700 hover:text-indigo-600" icon={Sparkles}>
                  Become a Provider
                </Button>
              </Link>
            )}

            {isAuthenticated ? (
              <>
                {/* Notification Bell */}
                <div className="relative" ref={notifRef}>
                  <button
                    type="button"
                    onClick={handleToggleNotifications}
                    className="relative p-2.5 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition-colors focus:outline-none"
                    aria-label="Notifications"
                  >
                    <Bell className="w-5 h-5" />
                    {unreadCount > 0 && (
                      <span className="absolute top-1.5 right-1.5 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                        {unreadCount > 9 ? '9+' : unreadCount}
                      </span>
                    )}
                  </button>

                  {/* Notifications Dropdown Panel */}
                  {isNotifOpen && (
                    <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-2xl bg-white shadow-2xl border border-slate-100 py-3 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="flex items-center justify-between px-4 pb-2 border-b border-slate-100">
                        <div className="flex items-center gap-2">
                          <h4 className="text-sm font-bold text-slate-900">Notifications</h4>
                          {unreadCount > 0 && (
                            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-600">
                              {unreadCount} new
                            </span>
                          )}
                        </div>
                        {unreadCount > 0 && (
                          <button
                            type="button"
                            onClick={() => markAllAsRead()}
                            className="text-xs font-semibold text-indigo-600 hover:text-indigo-700"
                          >
                            Mark all read
                          </button>
                        )}
                      </div>

                      <div className="max-h-80 overflow-y-auto divide-y divide-slate-50">
                        {notifications.length === 0 ? (
                          <div className="p-6 text-center text-xs text-slate-400">
                            No notifications yet
                          </div>
                        ) : (
                          notifications.map((n) => (
                            <div
                              key={n.id}
                              onClick={() => handleNotificationClick(n)}
                              className={`p-3.5 hover:bg-slate-50 cursor-pointer transition-colors flex items-start gap-3 ${
                                !n.is_read ? 'bg-indigo-50/40' : ''
                              }`}
                            >
                              <div className="w-8 h-8 rounded-full bg-indigo-100 text-indigo-600 flex items-center justify-center flex-shrink-0 mt-0.5">
                                <Clock className="w-4 h-4" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-800 line-clamp-1">{n.title}</p>
                                <p className="text-xs text-slate-500 line-clamp-2 mt-0.5">{n.message}</p>
                                <span className="text-[10px] text-slate-400 mt-1 block">
                                  {new Date(n.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                                </span>
                              </div>
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  )}
                </div>

                {/* User Dropdown Menu */}
                <div className="relative" ref={userMenuRef}>
                  <button
                    type="button"
                    onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
                    className="flex items-center gap-2 p-1.5 rounded-full border border-slate-200 hover:border-indigo-400 transition-colors focus:outline-none"
                  >
                    <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs">
                      {user?.full_name?.charAt(0)?.toUpperCase() || 'U'}
                    </div>
                    <span className="text-xs font-bold text-slate-700 max-w-[100px] truncate hidden lg:inline">
                      {user?.full_name?.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-slate-400 mr-1 hidden lg:inline" />
                  </button>

                  {/* Dropdown Items */}
                  {isUserMenuOpen && (
                    <div className="absolute right-0 mt-2 w-64 rounded-2xl bg-white shadow-2xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-3 border-b border-slate-100">
                        <p className="text-xs text-slate-400 font-medium">Signed in as</p>
                        <p className="text-sm font-bold text-slate-900 truncate">{user?.full_name}</p>
                        <p className="text-xs text-slate-500 truncate">{user?.email}</p>
                        {isAdmin && <Badge variant="danger" className="mt-1">Administrator</Badge>}
                      </div>

                      {/* Admin Link */}
                      {isAdmin && (
                        <div className="py-1 border-b border-slate-100">
                          <Link
                            to="/admin"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-indigo-600 hover:bg-indigo-50"
                          >
                            <ShieldCheck className="w-4 h-4" />
                            Admin Control Center
                          </Link>
                        </div>
                      )}

                      {/* Provider Links */}
                      {isApprovedProvider ? (
                        <div className="py-1 border-b border-slate-100">
                          <div className="px-4 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                            Provider Tools
                          </div>
                          <Link
                            to="/provider-dashboard"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Briefcase className="w-4 h-4 text-slate-400" />
                            Provider Dashboard
                          </Link>
                          <Link
                            to="/provider-bookings"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Calendar className="w-4 h-4 text-slate-400" />
                            Manage Booking Requests
                          </Link>
                          <Link
                            to="/manage-services"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                          >
                            <Layers className="w-4 h-4 text-slate-400" />
                            My Services & Pricing
                          </Link>
                        </div>
                      ) : isProvider ? (
                        <div className="py-1 border-b border-slate-100">
                          <Link
                            to="/verification-status"
                            onClick={() => setIsUserMenuOpen(false)}
                            className="flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-amber-600 hover:bg-amber-50"
                          >
                            <Clock className="w-4 h-4" />
                            Application Status
                          </Link>
                        </div>
                      ) : null}

                      {/* Customer Links */}
                      <div className="py-1">
                        <div className="px-4 py-1 text-[10px] font-bold text-slate-400 uppercase tracking-wider">
                          Customer
                        </div>
                        <Link
                          to="/my-bookings"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <Calendar className="w-4 h-4 text-slate-400" />
                          My Hired Bookings
                        </Link>
                        <Link
                          to="/my-reviews"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <CheckCircle className="w-4 h-4 text-slate-400" />
                          My Reviews
                        </Link>
                        <Link
                          to="/profile"
                          onClick={() => setIsUserMenuOpen(false)}
                          className="flex items-center gap-2.5 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
                        >
                          <User className="w-4 h-4 text-slate-400" />
                          Account Profile
                        </Link>
                      </div>

                      {/* Logout */}
                      <div className="pt-1 border-t border-slate-100">
                        <button
                          type="button"
                          onClick={() => {
                            setIsUserMenuOpen(false);
                            logout();
                          }}
                          className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 text-left"
                        >
                          <LogOut className="w-4 h-4" />
                          Sign Out
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login">
                  <Button variant="outline" size="sm">
                    Sign In
                  </Button>
                </Link>
                <Link to="/register">
                  <Button variant="primary" size="sm">
                    Get Started
                  </Button>
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Notification & Menu Buttons */}
          <div className="flex md:hidden items-center gap-1.5">
            {isAuthenticated && (
              <button
                type="button"
                onClick={handleToggleNotifications}
                className="relative p-2 rounded-xl text-slate-600 hover:text-indigo-600 hover:bg-slate-50 transition-colors focus:outline-none"
                aria-label="Notifications"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 w-4 h-4 bg-rose-500 text-white text-[10px] font-bold rounded-full flex items-center justify-center ring-2 ring-white">
                    {unreadCount > 9 ? '9+' : unreadCount}
                  </span>
                )}
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="p-2 rounded-xl text-slate-700 hover:bg-slate-100 focus:outline-none"
            >
              {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu */}
      {isMobileMenuOpen && (
        <div className="md:hidden border-t border-slate-100 bg-white px-4 pt-3 pb-6 space-y-3 shadow-xl">
          <Link
            to="/find-service"
            className="block py-2 text-sm font-bold text-indigo-600 flex items-center gap-2"
          >
            <HardHat className="w-4 h-4 text-indigo-500" /> Find Services
          </Link>

          <Link
            to="/about"
            className="block py-2 text-sm font-medium text-slate-700 hover:text-indigo-600"
          >
            About
          </Link>

          <Link
            to="/privacy-policy"
            className="block py-2 text-sm font-medium text-slate-700 hover:text-indigo-600"
          >
            Privacy & Policy
          </Link>

          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link to="/admin" className="block py-2 text-sm font-bold text-rose-600">
                  🛡️ Admin Control Center
                </Link>
              )}
              {isApprovedProvider && (
                <Link to="/provider-dashboard" className="block py-2 text-sm font-bold text-slate-800">
                  💼 Provider Dashboard
                </Link>
              )}
              <Link to="/my-bookings" className="block py-2 text-sm font-medium text-slate-700">
                📅 My Hired Bookings
              </Link>
              <Link to="/profile" className="block py-2 text-sm font-medium text-slate-700">
                👤 My Profile
              </Link>
              <button
                type="button"
                onClick={() => logout()}
                className="w-full text-left py-2 text-sm font-bold text-rose-600"
              >
                🚪 Sign Out
              </button>
            </>
          ) : (
            <div className="pt-2 flex flex-col gap-2">
              <Link to="/login" className="w-full">
                <Button variant="outline" size="md" className="w-full">Sign In</Button>
              </Link>
              <Link to="/register" className="w-full">
                <Button variant="primary" size="md" className="w-full">Get Started</Button>
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};
