import React, { useCallback, useEffect, useState } from 'react';
import { KeyRound, Plus, Search, ShieldAlert, UserCheck, UserMinus, UserX } from 'lucide-react';
import { superAdminService } from '../../services/superAdminService';
import { useToast } from '../../context/ToastContext';
import { extractErrorMessage, formatDate } from '../../utils/format';
import { Pagination } from '../../components/Pagination';
import { ErrorState } from '../../components/ErrorState';

const STATUS_BADGE = {
  ACTIVE: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  SUSPENDED: 'bg-amber-50 text-amber-800 border-amber-200',
  INACTIVE: 'bg-zinc-100 text-zinc-700 border-zinc-200',
};

export function SuperAdminDashboardPage() {
  const toast = useToast();
  const [data, setData] = useState({ items: [], page: 0, totalPages: 0, totalElements: 0 });
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [createOpen, setCreateOpen] = useState(false);
  const [createForm, setCreateForm] = useState({ fullName: '', email: '', phone: '', password: '' });
  const [creating, setCreating] = useState(false);

  const [resetTarget, setResetTarget] = useState(null);
  const [resetPassword, setResetPassword] = useState('');
  const [resetting, setResetting] = useState(false);

  const loadAdmins = useCallback(async (targetPage = page, targetSearch = search) => {
    setLoading(true);
    setError('');
    try {
      const res = await superAdminService.getAdmins({ page: targetPage, size: 15, search: targetSearch });
      setData(res);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load admin accounts'));
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => {
    loadAdmins(page, search);
  }, [page]);

  const handleSearch = (e) => {
    e.preventDefault();
    setPage(0);
    loadAdmins(0, search);
  };

  const handleCreateAdmin = async (e) => {
    e.preventDefault();
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(createForm.password)) {
      toast.error('Password must be 8+ chars with uppercase, lowercase, and a number');
      return;
    }
    setCreating(true);
    try {
      await superAdminService.createAdmin({
        fullName: createForm.fullName.trim(),
        email: createForm.email.trim(),
        phone: createForm.phone.trim() || null,
        password: createForm.password,
      });
      toast.success('Admin account created');
      setCreateOpen(false);
      setCreateForm({ fullName: '', email: '', phone: '', password: '' });
      loadAdmins(0, search);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to create admin'));
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (admin, nextStatus) => {
    try {
      await superAdminService.updateAdminStatus(admin.id, nextStatus, `Changed to ${nextStatus} by SuperAdmin`);
      toast.success(`${admin.fullName} marked as ${nextStatus}`);
      loadAdmins(page, search);
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to update admin status'));
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d).{8,}$/.test(resetPassword)) {
      toast.error('Password must be 8+ chars with uppercase, lowercase, and a number');
      return;
    }
    setResetting(true);
    try {
      await superAdminService.resetAdminPassword(resetTarget.id, resetPassword);
      toast.success(`Password reset for ${resetTarget.email}`);
      setResetTarget(null);
      setResetPassword('');
    } catch (err) {
      toast.error(extractErrorMessage(err, 'Failed to reset admin password'));
    } finally {
      setResetting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Admin Management</h1>
          <p className="text-sm text-zinc-500">
            Create, activate, suspend, or deactivate store administrator accounts.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setCreateOpen(true)}
          className="inline-flex items-center gap-2 rounded-sm bg-navy px-4 py-2.5 text-sm font-medium text-white hover:bg-navy-800"
        >
          <Plus className="h-4 w-4" />
          Create Admin
        </button>
      </div>

      <form onSubmit={handleSearch} className="flex gap-2 max-w-md">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-zinc-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search admins by name or email..."
            className="w-full rounded-sm border border-zinc-300 bg-white pl-9 pr-3 py-2 text-sm focus:border-navy focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-sm border border-zinc-300 bg-white px-4 py-2 text-sm font-medium text-zinc-700 hover:bg-surface"
        >
          Search
        </button>
      </form>

      {error && <ErrorState message={error} onRetry={() => loadAdmins(page, search)} />}

      {!error && (
        <div className="rounded-sm border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-surface text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Admin</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 font-medium">Created</th>
                <th className="px-4 py-3 font-medium text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                    Loading administrators...
                  </td>
                </tr>
              )}
              {!loading && data.items.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-zinc-500">
                    No administrator accounts found.
                  </td>
                </tr>
              )}
              {!loading &&
                data.items.map((admin) => (
                  <tr key={admin.id} className="hover:bg-surface/60">
                    <td className="px-4 py-3">
                      <p className="font-medium text-zinc-900">{admin.fullName}</p>
                      <p className="text-xs text-zinc-500">{admin.email}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-sm border px-2 py-0.5 text-xs font-medium ${
                          STATUS_BADGE[admin.status] || STATUS_BADGE.INACTIVE
                        }`}
                      >
                        {admin.status}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-500">{formatDate(admin.createdAt)}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1.5 flex-wrap">
                        {admin.status !== 'ACTIVE' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(admin, 'ACTIVE')}
                            className="inline-flex items-center gap-1 rounded-sm border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700 hover:bg-emerald-100"
                          >
                            <UserCheck className="h-3.5 w-3.5" />
                            Activate
                          </button>
                        )}
                        {admin.status !== 'SUSPENDED' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(admin, 'SUSPENDED')}
                            className="inline-flex items-center gap-1 rounded-sm border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 hover:bg-amber-100"
                          >
                            <ShieldAlert className="h-3.5 w-3.5" />
                            Suspend
                          </button>
                        )}
                        {admin.status !== 'INACTIVE' && (
                          <button
                            type="button"
                            onClick={() => handleStatusChange(admin, 'INACTIVE')}
                            className="inline-flex items-center gap-1 rounded-sm border border-zinc-200 bg-zinc-50 px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-zinc-100"
                          >
                            <UserX className="h-3.5 w-3.5" />
                            Deactivate
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => {
                            setResetTarget(admin);
                            setResetPassword('');
                          }}
                          className="inline-flex items-center gap-1 rounded-sm border border-zinc-200 bg-white px-2.5 py-1 text-xs font-medium text-zinc-700 hover:bg-surface"
                        >
                          <KeyRound className="h-3.5 w-3.5" />
                          Reset Password
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />

      {createOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-sm border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-navy">Create Admin Account</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Only SuperAdmin can provision new Admin accounts.
            </p>
            <form onSubmit={handleCreateAdmin} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={createForm.fullName}
                  onChange={(e) => setCreateForm((p) => ({ ...p, fullName: e.target.value }))}
                  className="w-full rounded-sm border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Email</label>
                <input
                  type="email"
                  required
                  value={createForm.email}
                  onChange={(e) => setCreateForm((p) => ({ ...p, email: e.target.value }))}
                  className="w-full rounded-sm border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Phone (optional)</label>
                <input
                  type="tel"
                  value={createForm.phone}
                  onChange={(e) => setCreateForm((p) => ({ ...p, phone: e.target.value }))}
                  className="w-full rounded-sm border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">Initial Password</label>
                <input
                  type="password"
                  required
                  value={createForm.password}
                  onChange={(e) => setCreateForm((p) => ({ ...p, password: e.target.value }))}
                  placeholder="Min 8 chars (A-Z, a-z, 0-9)"
                  className="w-full rounded-sm border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setCreateOpen(false)}
                  className="rounded-sm border border-zinc-300 px-4 py-2 text-sm text-zinc-700 hover:bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={creating}
                  className="rounded-sm bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-800 disabled:opacity-50"
                >
                  {creating ? 'Creating...' : 'Create Admin'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {resetTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
          <div className="w-full max-w-md rounded-sm border border-zinc-200 bg-white p-6">
            <h2 className="text-lg font-semibold text-navy">Reset Admin Password</h2>
            <p className="mt-1 text-xs text-zinc-500">
              Resetting password for <strong>{resetTarget.email}</strong> will invalidate all active sessions.
            </p>
            <form onSubmit={handleResetPassword} className="mt-4 space-y-3">
              <div>
                <label className="block text-xs font-medium text-zinc-700 mb-1">New Password</label>
                <input
                  type="password"
                  required
                  value={resetPassword}
                  onChange={(e) => setResetPassword(e.target.value)}
                  placeholder="Min 8 chars (A-Z, a-z, 0-9)"
                  className="w-full rounded-sm border border-zinc-300 px-3 py-2 text-sm"
                />
              </div>
              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setResetTarget(null)}
                  className="rounded-sm border border-zinc-300 px-4 py-2 text-sm text-zinc-700 hover:bg-surface"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={resetting}
                  className="rounded-sm bg-navy px-4 py-2 text-sm font-medium text-white hover:bg-navy-800 disabled:opacity-50"
                >
                  {resetting ? 'Updating...' : 'Reset Password'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
