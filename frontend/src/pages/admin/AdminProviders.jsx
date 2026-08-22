import React, { useState } from 'react';
import {
  useGetAdminProvidersQuery,
  useSuspendProviderMutation,
  useApproveProviderMutation,
} from '../../redux/api/adminApi.js';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Rating } from '../../components/common/Rating.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { formatDate } from '../../utils/formatters.js';
import { Briefcase, ShieldAlert, CheckCircle, Search } from 'lucide-react';

export const AdminProviders = () => {
  const [statusFilter, setStatusFilter] = useState('');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useGetAdminProvidersQuery({
    status: statusFilter || undefined,
    search: search || undefined,
    page,
    limit: 10,
  });

  const [suspendProvider] = useSuspendProviderMutation();
  const [approveProvider] = useApproveProviderMutation();

  const providers = data?.data?.providers || [];
  const totalPages = data?.data?.totalPages || 1;

  const handleToggleStatus = async (provider) => {
    try {
      if (provider.verification_status === 'approved') {
        const reason = prompt('Reason for suspension:');
        if (reason) {
          await suspendProvider({ id: provider.id, admin_note: reason }).unwrap();
          if (refetch) refetch();
        }
      } else {
        await approveProvider({ id: provider.id, admin_note: 'Re-activated by admin' }).unwrap();
        if (refetch) refetch();
      }
    } catch (err) {
      console.warn('Status update warning:', err);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">
          Provider Management Directory
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          Inspect provider accounts, rating metrics, completed jobs, and account statuses.
        </p>
      </div>

      {/* Filters Bar */}
      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search provider by name..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <span className="text-xs text-slate-500 font-medium">Status:</span>
          <select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="px-3 py-2 text-xs rounded-xl border border-slate-200 bg-white focus:outline-none"
          >
            <option value="">All Statuses</option>
            <option value="approved">Approved</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
            <option value="suspended">Suspended</option>
          </select>
        </div>
      </div>

      {/* Table */}
      {isLoading ? (
        <div className="py-20 text-center">
          <Loader size="md" message="Loading providers..." />
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4">Provider</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Rating</th>
                  <th className="px-6 py-4">Jobs Done</th>
                  <th className="px-6 py-4">Status</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {providers.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center font-bold">
                          {p.full_name?.charAt(0)}
                        </div>
                        <div>
                          <div>{p.full_name}</div>
                          <div className="text-[10px] text-slate-400 font-normal">{p.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 font-medium">{p.category_name}</td>
                    <td className="px-6 py-4">
                      <Rating value={p.average_rating} showValue size="sm" />
                    </td>
                    <td className="px-6 py-4 font-bold text-slate-800">{p.completed_jobs}</td>
                    <td className="px-6 py-4">
                      <Badge status={p.verification_status} />
                    </td>
                    <td className="px-6 py-4 text-right">
                      <Button
                        variant={p.verification_status === 'approved' ? 'danger' : 'success'}
                        size="sm"
                        onClick={() => handleToggleStatus(p)}
                      >
                        {p.verification_status === 'approved' ? 'Suspend' : 'Activate'}
                      </Button>
                    </td>
                  </tr>
                ))}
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
