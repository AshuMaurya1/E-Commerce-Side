import React, { useCallback, useEffect, useState } from 'react';
import { superAdminService } from '../../services/superAdminService';
import { extractErrorMessage, formatDate } from '../../utils/format';
import { Pagination } from '../../components/Pagination';
import { ErrorState } from '../../components/ErrorState';

export function SuperAdminAuditLogsPage() {
  const [data, setData] = useState({ items: [], page: 0, totalPages: 0 });
  const [actionType, setActionType] = useState('');
  const [page, setPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadLogs = useCallback(async (targetPage = page, targetAction = actionType) => {
    setLoading(true);
    setError('');
    try {
      const res = await superAdminService.getAuditLogs({
        page: targetPage,
        size: 25,
        actionType: targetAction || undefined,
      });
      setData(res);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load audit logs'));
    } finally {
      setLoading(false);
    }
  }, [page, actionType]);

  useEffect(() => {
    loadLogs(page, actionType);
  }, [page, actionType]);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-navy">Security Audit Logs</h1>
          <p className="text-sm text-zinc-500">
            Immutable trail of SuperAdmin governance and privileged security events.
          </p>
        </div>
        <select
          aria-label="Filter audit logs by event type"
          value={actionType}
          onChange={(e) => {
            setPage(0);
            setActionType(e.target.value);
          }}
          className="rounded-sm border border-zinc-300 bg-white px-3 py-2 text-sm"
        >
          <option value="">All Events</option>
          <option value="SUPERADMIN_BOOTSTRAPPED">SuperAdmin Bootstrapped</option>
          <option value="ADMIN_CREATED">Admin Created</option>
          <option value="ADMIN_ACTIVATED">Admin Activated</option>
          <option value="ADMIN_SUSPENDED">Admin Suspended</option>
          <option value="ADMIN_DEACTIVATED">Admin Deactivated</option>
          <option value="ADMIN_PASSWORD_RESET">Admin Password Reset</option>
        </select>
      </div>

      {error && <ErrorState message={error} onRetry={() => loadLogs(page, actionType)} />}

      {!error && (
        <div className="rounded-sm border border-zinc-200 bg-white overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="border-b border-zinc-200 bg-surface text-xs uppercase text-zinc-500">
              <tr>
                <th className="px-4 py-3 font-medium">Timestamp</th>
                <th className="px-4 py-3 font-medium">Actor</th>
                <th className="px-4 py-3 font-medium">Action</th>
                <th className="px-4 py-3 font-medium">Target</th>
                <th className="px-4 py-3 font-medium">Outcome</th>
                <th className="px-4 py-3 font-medium">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100">
              {loading && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                    Loading audit logs...
                  </td>
                </tr>
              )}
              {!loading && data.items.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-zinc-500">
                    No audit events recorded yet.
                  </td>
                </tr>
              )}
              {!loading &&
                data.items.map((log) => (
                  <tr key={log.id} className="hover:bg-surface/60">
                    <td className="px-4 py-3 text-xs text-zinc-500 whitespace-nowrap">
                      {formatDate(log.createdAt)}
                    </td>
                    <td className="px-4 py-3 text-xs">
                      <span className="font-medium text-zinc-800">{log.actorEmail || 'SYSTEM'}</span>
                      <span className="ml-1 text-zinc-500">({log.actorRole})</span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-navy">{log.actionType}</td>
                    <td className="px-4 py-3 text-xs text-zinc-700">{log.targetEmail || '—'}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex rounded-sm border px-2 py-0.5 text-xs font-medium ${
                          log.outcome === 'SUCCESS'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : 'border-red-200 bg-red-50 text-red-700'
                        }`}
                      >
                        {log.outcome}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-xs text-zinc-600 max-w-xs truncate" title={log.details}>
                      {log.details || '—'}
                    </td>
                  </tr>
                ))}
            </tbody>
          </table>
        </div>
      )}

      <Pagination page={data.page} totalPages={data.totalPages} onPageChange={setPage} />
    </div>
  );
}
