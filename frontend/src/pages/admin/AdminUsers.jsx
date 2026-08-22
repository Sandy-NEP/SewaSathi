import React, { useState } from 'react';
import {
  useGetAdminUsersQuery,
  useUpdateUserRoleMutation,
} from '../../redux/api/adminApi.js';
import { Badge } from '../../components/common/Badge.jsx';
import { Button } from '../../components/common/Button.jsx';
import { Loader } from '../../components/common/Loader.jsx';
import { Pagination } from '../../components/common/Pagination.jsx';
import { formatDate } from '../../utils/formatters.js';
import { Users, Search, ShieldCheck, UserCheck } from 'lucide-react';

export const AdminUsers = () => {
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const { data, isLoading, refetch } = useGetAdminUsersQuery({
    search: search || undefined,
    page,
    limit: 10,
  });

  const [updateUserRole] = useUpdateUserRoleMutation();

  const users = data?.data?.users || [];
  const totalPages = data?.data?.totalPages || 1;

  const handleRoleChange = async (u, nextRole) => {
    if (u.role === nextRole) return;
    const confirm = window.confirm(`Change ${u.full_name}'s role from ${u.role} to ${nextRole}?`);
    if (confirm) {
      try {
        await updateUserRole({ id: u.id, role: nextRole }).unwrap();
        refetch();
      } catch (err) {
        alert(err?.data?.message || 'Failed to update user role');
      }
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl sm:text-3xl font-black text-slate-900">User Account Directory</h1>
        <p className="text-xs sm:text-sm text-slate-500 mt-1">
          View registered customer and provider accounts, contact details, and role privileges.
        </p>
      </div>

      <div className="bg-white p-4 rounded-2xl border border-slate-100 shadow-sm flex items-center justify-between">
        <div className="relative w-full sm:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            placeholder="Search by name or email..."
            className="w-full pl-9 pr-3 py-2 text-xs rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>
      </div>

      {isLoading ? (
        <div className="py-20 text-center">
          <Loader size="md" message="Loading user directory..." />
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-600">
              <thead className="bg-slate-50 border-b border-slate-100 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                <tr>
                  <th className="px-6 py-4">User</th>
                  <th className="px-6 py-4">Phone</th>
                  <th className="px-6 py-4">Location</th>
                  <th className="px-6 py-4">Role</th>
                  <th className="px-6 py-4">Joined Date</th>
                  <th className="px-6 py-4 text-right">Access Role</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50/50">
                    <td className="px-6 py-4 font-bold text-slate-900">
                      <div className="flex items-center gap-2.5">
                        <div className="w-8 h-8 rounded-xl bg-slate-900 text-white flex items-center justify-center font-bold">
                          {u.full_name?.charAt(0)}
                        </div>
                        <div>
                          <div>{u.full_name}</div>
                          <div className="text-[10px] text-slate-400 font-normal">{u.email}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4">{u.phone || '—'}</td>
                    <td className="px-6 py-4">{u.city || 'Kathmandu'}</td>
                    <td className="px-6 py-4">
                      <Badge
                        variant={
                          u.role === 'admin'
                            ? 'danger'
                            : u.role === 'provider'
                            ? 'primary'
                            : 'default'
                        }
                      >
                        {u.role === 'provider' ? 'Provider' : u.role === 'admin' ? 'Admin' : 'User'}
                      </Badge>
                    </td>
                    <td className="px-6 py-4 text-slate-400">{formatDate(u.created_at)}</td>
                    <td className="px-6 py-4 text-right">
                      <select
                        value={u.role || 'user'}
                        onChange={(e) => handleRoleChange(u, e.target.value)}
                        className="text-xs font-semibold px-2.5 py-1.5 rounded-xl border border-slate-200 bg-white text-slate-700 hover:border-slate-300 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 cursor-pointer shadow-2xs"
                      >
                        <option value="user">User</option>
                        <option value="provider">Provider</option>
                        <option value="admin">Admin</option>
                      </select>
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
