import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useGetCustomerBookingsQuery } from '../redux/api/bookingApi.js';
import { Badge } from '../components/common/Badge.jsx';
import { Button } from '../components/common/Button.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Pagination } from '../components/common/Pagination.jsx';
import { formatCurrency, formatDate, formatTime, formatDateTime } from '../utils/formatters.js';
import { Calendar, Clock, MapPin, Eye, Star, Wrench, Search, CheckCircle2 } from 'lucide-react';

export const MyBookings = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);

  const statusParam = activeTab === 'all' ? undefined : activeTab;
  const { data, isLoading } = useGetCustomerBookingsQuery({ status: statusParam, page, limit: 10 });

  const bookings = data?.data?.bookings || [];
  const totalPages = data?.data?.totalPages || 1;

  const tabs = [
    { key: 'all', label: 'All Bookings' },
    { key: 'pending', label: 'Pending' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled' },
  ];

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">My Service Bookings</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Track your appointments, view status updates, and manage completed services.
          </p>
        </div>

        <Link to="/find-service">
          <Button variant="primary" size="md" icon={Search}>
            Book New Service
          </Button>
        </Link>
      </div>

      {/* Filter Tabs */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-2 border-b border-slate-200">
        {tabs.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => {
              setActiveTab(tab.key);
              setPage(1);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap ${
              activeTab === tab.key
                ? 'bg-indigo-600 text-white shadow-sm'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bookings List */}
      {isLoading ? (
        <div className="py-20 text-center">
          <Loader size="md" message="Loading your bookings..." />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          title={`No ${activeTab !== 'all' ? activeTab : ''} bookings found`}
          description="You haven't placed any bookings in this category yet."
          actionLabel="Find a Service"
          onAction={() => window.location.href = '/find-service'}
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
            <div
              key={b.id}
              className="bg-white rounded-3xl p-6 border border-slate-100 shadow-sm hover:shadow-card transition-all flex flex-col md:flex-row items-start md:items-center justify-between gap-6"
            >
              <div className="flex items-start gap-4 flex-1">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold text-sm flex-shrink-0">
                  {b.provider_name ? b.provider_name.charAt(0).toUpperCase() : 'P'}
                </div>

                <div className="space-y-1.5 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-bold text-slate-900 truncate">
                      {b.service_title || b.category_name || 'Service Job'}
                    </h3>
                    <Badge status={b.status} />
                  </div>

                  <p className="text-xs text-slate-600 font-medium">
                    Provider: <span className="font-bold text-slate-800">{b.provider_name}</span>
                  </p>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                    {b.status === 'completed' && (b.completed_at || b.updated_at) ? (
                      <span className="flex items-center gap-1 font-bold text-emerald-600">
                        <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
                        Completed on {formatDateTime(b.completed_at || b.updated_at)}
                      </span>
                    ) : (
                      <>
                        <span className="flex items-center gap-1">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {formatDate(b.scheduled_date)}
                        </span>
                        <span className="flex items-center gap-1">
                          <Clock className="w-3.5 h-3.5 text-slate-400" />
                          {formatTime(b.scheduled_start)}
                        </span>
                      </>
                    )}
                    {b.service_address && (
                      <span className="flex items-center gap-1 truncate max-w-xs">
                        <MapPin className="w-3.5 h-3.5 text-slate-400" />
                        {b.service_address}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Price & Actions */}
              <div className="flex items-center justify-between md:justify-end gap-6 w-full md:w-auto border-t md:border-t-0 pt-4 md:pt-0 border-slate-100">
                <div className="text-left md:text-right">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">
                    {b.final_price ? 'Final Price' : 'Estimated Price'}
                  </span>
                  <span className="text-base font-black text-indigo-600">
                    {formatCurrency(b.final_price || b.estimated_price || 500)}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <Link to={`/bookings/${b.id}`}>
                    <Button variant="outline" size="sm" icon={Eye}>
                      View Details
                    </Button>
                  </Link>

                  {b.status === 'completed' && !b.review_id && (
                    <Link to={`/bookings/${b.id}`}>
                      <Button variant="success" size="sm" icon={Star}>
                        Review
                      </Button>
                    </Link>
                  )}
                </div>
              </div>
            </div>
          ))}

          {/* Pagination */}
          <Pagination
            currentPage={page}
            totalPages={totalPages}
            onPageChange={setPage}
          />
        </div>
      )}
    </div>
  );
};
