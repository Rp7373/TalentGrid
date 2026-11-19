import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import useToast from '../../hooks/useToast';
import { getAdminAuditLogs } from '../../services/admin.service';

export default function AdminAuditLogsPage() {
  const { showToast } = useToast();

  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [targetTypeFilter, setTargetTypeFilter] = useState('all');

  const fetchAuditLogs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminAuditLogs({
        search,
        action: actionFilter,
        targetType: targetTypeFilter,
        page: currentPage,
        limit: 15,
      });
      setLogs(data.logs || []);
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to load audit logs.',
      });
    } finally {
      setLoading(false);
    }
  }, [search, actionFilter, targetTypeFilter, currentPage, showToast]);

  useEffect(() => {
    fetchAuditLogs();
  }, [fetchAuditLogs]);

  const getActionBadgeVariant = (action) => {
    if (action.includes('SUSPENDED') || action.includes('REJECTED') || action.includes('REMOVED') || action.includes('REVOKED')) {
      return 'danger';
    }
    if (action.includes('AUTHORIZED') || action.includes('APPROVED') || action.includes('RESTORED') || action.includes('REACTIVATED')) {
      return 'success';
    }
    return 'primary';
  };

  return (
    <DashboardLayout
      role="admin"
      userName="System Administrator"
      userSubtitle="TalentGrid Platform Security & Governance"
    >
      <div className="space-y-6">
        {/* Page Header */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                System Audit & Governance Logs
              </h1>
              <Badge variant="primary" size="sm">
                {totalCount} Total Audit Records
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Immutable, append-only security journal recording administrator suspensions, reactivations, project listing moderations, and institutional authorizations.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <Card className="p-4 bg-slate-50 border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Search Descriptions & Notes
              </label>
              <Input
                placeholder="Search audit descriptions, reasons..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Action Type
              </label>
              <Select
                value={actionFilter}
                onChange={(e) => {
                  setActionFilter(e.target.value);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 'all', label: 'All Administrative Actions' },
                  { value: 'USER_SUSPENDED', label: 'User Suspended' },
                  { value: 'USER_REACTIVATED', label: 'User Reactivated' },
                  { value: 'PROJECT_APPROVED', label: 'Project Approved' },
                  { value: 'PROJECT_REJECTED', label: 'Project Rejected' },
                  { value: 'PROJECT_REMOVED', label: 'Project Removed' },
                  { value: 'PROJECT_RESTORED', label: 'Project Restored' },
                  { value: 'UNIVERSITY_AUTHORIZED', label: 'University Authorized' },
                  { value: 'UNIVERSITY_AUTHORIZATION_REVOKED', label: 'University Revoked' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Target Entity
              </label>
              <Select
                value={targetTypeFilter}
                onChange={(e) => {
                  setTargetTypeFilter(e.target.value);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 'all', label: 'All Target Entities' },
                  { value: 'User', label: 'User Accounts' },
                  { value: 'Project', label: 'Project Listings' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Audit Log Table */}
        <Card className="overflow-hidden p-0 border-slate-200">
          {loading ? (
            <div className="py-16 flex justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : logs.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon="📜"
                title="No Audit Logs Found"
                description="No audit logs matched the specified filter parameters."
                actionLabel="Clear Filters"
                onAction={() => {
                  setSearch('');
                  setActionFilter('all');
                  setTargetTypeFilter('all');
                  setCurrentPage(1);
                }}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Action</th>
                    <th className="py-3 px-4">Description & Justification</th>
                    <th className="py-3 px-4">Target</th>
                    <th className="py-3 px-4">Administrator</th>
                    <th className="py-3 px-4 whitespace-nowrap">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {logs.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge variant={getActionBadgeVariant(log.action)} size="sm">
                          {log.action}
                        </Badge>
                      </td>
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{log.description}</div>
                        {log.reason && (
                          <div className="text-slate-500 text-[11px] mt-0.5 italic">
                            Reason: {log.reason}
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-medium text-slate-800">{log.targetType}</span>
                        <span className="block font-mono text-[10px] text-slate-400">
                          {log.targetId}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-medium text-slate-800">
                          {log.actor?.name || 'Administrator'}
                        </span>
                        <span className="block text-[11px] text-slate-500">
                          {log.actor?.email || 'N/A'}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50 text-xs text-slate-600">
              <span>
                Page {currentPage} of {totalPages} ({totalCount} total audit records)
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage <= 1}
                  onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                >
                  Previous
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  disabled={currentPage >= totalPages}
                  onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </Card>
      </div>
    </DashboardLayout>
  );
}
