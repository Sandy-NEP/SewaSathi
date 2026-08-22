import React, { useState } from 'react';
import { useGetAdminBookingsQuery } from '../../redux/api/adminApi.js';
import { Badge } from '../../components/common/Badge.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { formatCurrency, formatDate, formatTime, formatDateTime } from '../../utils/formatters.js';
import { Calendar } from 'lucide-react';

export const AdminBookings = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading } = useGetAdminBookingsQuery({
    status: statusFilter || undefined,
    page,
    limit: 10,
  });

  const bookings = data?.data?.bookings || [];
  const totalPages = data?.data?.totalPages || 1;

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-black text-slate-900">Platform Bookings Audit</h1>
          <p className="text-xs sm:text-sm text-slate-500 mt-1">
            Global service bookings timeline and status monitoring across the marketplace.
          </p>
        </div>

        <select
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setPage(1);
          }}
          className="px-3.5 py-2 text-xs rounded-xl border border-slate-200 bg-white font-semibold"
        >
          <option value="">All Statuses</option>
          <option value="pending">Pending</option>
          <option value="accepted">Accepted</option>
          <option value="in_progress">In Progress</option>
          <option value="completed">Completed</option>
          <option value="cancelled">Cancelled</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <Loader size="md" message="Loading booking records..." />
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4">Ref #</th>
                  <th className="px-6 py-4">Customer</th>
                  <th className="px-6 py-4">Provider</th>
                  <th className="px-6 py-4">Service</th>
                  <th className="px-6 py-4">Date / Time</th>
                  <th className="px-6 py-4">Price</th>
                  <th className="px-6 py-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {bookings.map((b) => {
                  const isCompleted = b.status === 'completed';
                  const completionTimestamp = b.completed_at || b.updated_at;

                  return (
                    <tr key={b.id} className="hover:bg-slate-50/50">
                      <td className="px-6 py-4 font-mono font-bold text-slate-900">
                        #{b.id.slice(0, 8)}
                      </td>
                      <td className="px-6 py-4 font-bold text-slate-800">{b.customer_name}</td>
                      <td className="px-6 py-4 font-bold text-indigo-600">{b.provider_name}</td>
                      <td className="px-6 py-4">{b.service_title || b.category_name}</td>
                      <td className="px-6 py-4">
                        {isCompleted && completionTimestamp ? (
                          <div>
                            <div className="font-bold text-slate-900 flex items-center gap-1.5">
                              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block"></span>
                              {formatDateTime(completionTimestamp)}
                            </div>
                            <span className="text-[10px] text-emerald-600 font-medium">Completed on platform</span>
                          </div>
                        ) : (
                          <div>
                            <div className="font-semibold text-slate-700">
                              {formatDate(b.scheduled_date)} {formatTime(b.scheduled_start)}
                            </div>
                            <span className="text-[10px] text-slate-400">Scheduled time</span>
                          </div>
                        )}
                      </td>
                    <td className="px-6 py-4 font-black text-slate-900">
                      {formatCurrency(b.final_price || b.estimated_price)}
                    </td>
                    <td className="px-6 py-4">
                      <Badge status={b.status} />
                    </td>
                  </tr>
                );
              })}
            </tbody>
            </table>
          </div>

          <div className="px-6">
            <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
          </div>
        </div>
      )}
    </div>
  );
};
