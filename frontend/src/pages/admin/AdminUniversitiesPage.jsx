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
import {
  getAdminUniversities,
  authorizeUniversity,
  revokeUniversityAuthorization,
} from '../../services/admin.service';

export default function AdminUniversitiesPage() {
  const { showToast } = useToast();

  const [universities, setUniversities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [authFilter, setAuthFilter] = useState('all');
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUniversities = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminUniversities({
        search,
        isAuthorized: authFilter,
        page: currentPage,
        limit: 10,
      });
      setUniversities(data.universities || []);
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to load university accounts.',
      });
    } finally {
      setLoading(false);
    }
  }, [search, authFilter, currentPage, showToast]);

  useEffect(() => {
    fetchUniversities();
  }, [fetchUniversities]);

  const handleAuthorize = async (u) => {
    if (
      !window.confirm(
        `Authorize student verification rights for "${u.name}" (${
          u.universityProfile?.institutionName || u.email
        })?`
      )
    ) {
      return;
    }

    try {
      setActionLoading(true);
      await authorizeUniversity(
        u._id,
        'Institutional accreditation verified via University Governance console'
      );
      showToast({
        type: 'success',
        message: `Verification authority granted to ${u.name}.`,
      });
      fetchUniversities();
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to authorize university account.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRevoke = async (u) => {
    const reason = window.prompt(
      `Specify mandatory reason to revoke verification authority for "${u.name}":`,
      'Institutional credentials periodic audit'
    );
    if (!reason || !reason.trim()) {
      return;
    }

    try {
      setActionLoading(true);
      await revokeUniversityAuthorization(u._id, reason.trim());
      showToast({
        type: 'success',
        message: `Verification authority revoked for ${u.name}.`,
      });
      fetchUniversities();
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to revoke university authority.',
      });
    } finally {
      setActionLoading(false);
    }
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
                University Verifier Governance
              </h1>
              <Badge variant="success" size="sm">
                {totalCount} Institutional Accounts
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Authorize accredited academic institutions to verify student enrollment credentials and revoke verification privileges.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <Card className="p-4 bg-slate-50 border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Search Institutions
              </label>
              <Input
                placeholder="Search institution name, department, faculty email..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Authorization Status
              </label>
              <Select
                value={authFilter}
                onChange={(e) => {
                  setAuthFilter(e.target.value);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 'all', label: 'All Institutions' },
                  { value: 'true', label: 'Authorized Verifiers' },
                  { value: 'false', label: 'Unauthorized / Pending Accounts' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Universities Table */}
        <Card className="overflow-hidden p-0 border-slate-200">
          {loading ? (
            <div className="py-16 flex justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : universities.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon="🏛️"
                title="No University Accounts Found"
                description="No university institutions match the selected filter criteria."
                actionLabel="Clear Filters"
                onAction={() => {
                  setSearch('');
                  setAuthFilter('all');
                  setCurrentPage(1);
                }}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Institution Name</th>
                    <th className="py-3 px-4">Faculty Representative</th>
                    <th className="py-3 px-4">Department</th>
                    <th className="py-3 px-4">Verification Authority</th>
                    <th className="py-3 px-4">Authorized By / At</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {universities.map((u) => {
                    const isAuth = !!u.universityProfile?.isAuthorized;
                    return (
                      <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">
                            {u.universityProfile?.institutionName || 'Name not provided'}
                          </div>
                          <div className="text-slate-500 text-[11px] font-mono">
                            Code: {u.universityProfile?.institutionCode || 'N/A'}
                          </div>
                        </td>
                        <td className="py-3 px-4">
                          <div className="font-medium text-slate-800">{u.name}</div>
                          <div className="text-slate-500 text-[11px]">{u.email}</div>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-slate-600">
                          {u.universityProfile?.department || 'Department N/A'}
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap">
                          <Badge variant={isAuth ? 'success' : 'danger'} size="sm">
                            {isAuth ? 'Authorized' : 'Unauthorized'}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 whitespace-nowrap text-slate-500">
                          {isAuth ? (
                            <div>
                              <span>
                                {u.universityProfile.authorizedAt
                                  ? new Date(u.universityProfile.authorizedAt).toLocaleDateString()
                                  : 'System Seed'}
                              </span>
                              {u.universityProfile.authorizedBy?.name && (
                                <span className="block text-[10px] text-slate-400">
                                  by {u.universityProfile.authorizedBy.name}
                                </span>
                              )}
                            </div>
                          ) : (
                            <span className="text-slate-400 italic">Not Authorized</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                          {!isAuth ? (
                            <Button
                              variant="success"
                              size="sm"
                              className="text-xs py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                              onClick={() => handleAuthorize(u)}
                              disabled={actionLoading}
                            >
                              Authorize
                            </Button>
                          ) : (
                            <Button
                              variant="danger"
                              size="sm"
                              className="text-xs py-1 px-2.5"
                              onClick={() => handleRevoke(u)}
                              disabled={actionLoading}
                            >
                              Revoke
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="p-4 border-t border-slate-200 flex items-center justify-between bg-slate-50 text-xs text-slate-600">
              <span>
                Page {currentPage} of {totalPages} ({totalCount} total universities)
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
