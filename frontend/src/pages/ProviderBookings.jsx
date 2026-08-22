import React, { useState } from 'react';
import {
  useGetProviderBookingsQuery,
  useUpdateBookingStatusMutation,
} from '../redux/api/bookingApi.js';
import { ProviderBookingCard } from '../components/provider/ProviderBookingCard.jsx';
import { Loader } from '../components/common/Loader.jsx';
import { EmptyState } from '../components/common/EmptyState.jsx';
import { Pagination } from '../components/common/Pagination.jsx';
import { Calendar } from 'lucide-react';

export const ProviderBookings = () => {
  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);

  const statusParam = activeTab === 'all' ? undefined : activeTab;
  const { data, isLoading, refetch } = useGetProviderBookingsQuery({
    status: statusParam,
    page,
    limit: 10,
  });

  const [updateStatus, { isLoading: isUpdating }] = useUpdateBookingStatusMutation();

  const bookings = data?.data?.bookings || [];
  const totalPages = data?.data?.totalPages || 1;

  const tabs = [
    { key: 'all', label: 'All Requests' },
    { key: 'pending', label: 'Pending Requests' },
    { key: 'accepted', label: 'Accepted' },
    { key: 'in_progress', label: 'In Progress' },
    { key: 'completed', label: 'Completed' },
    { key: 'cancelled', label: 'Cancelled / Rejected' },
  ];

  const handleStatusChange = async (id, status, extraData = {}) => {
    try {
      await updateStatus({ id, status, ...extraData }).unwrap();
      refetch();
    } catch (err) {
      alert(err?.data?.message || 'Failed to update booking status.');
    }
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Manage Customer Bookings
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Review incoming appointment requests, update job milestones, and record completed tasks.
        </p>
      </div>

      {/* Tabs */}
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
          <Loader size="md" message="Loading booking requests..." />
        </div>
      ) : bookings.length === 0 ? (
        <EmptyState
          icon={Calendar}
          title={`No ${activeTab !== 'all' ? activeTab : ''} booking requests found`}
          description="Customer booking requests in this status category will show up here."
        />
      ) : (
        <div className="space-y-4">
          {bookings.map((b) => (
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
