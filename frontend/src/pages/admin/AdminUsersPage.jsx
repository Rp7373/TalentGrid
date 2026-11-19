import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import SuspendUserModal from '../../components/admin/SuspendUserModal';
import UserDetailsModal from '../../components/admin/UserDetailsModal';
import useToast from '../../hooks/useToast';
import {
  getAdminUsers,
  getAdminUserById,
  suspendUser,
  reactivateUser,
} from '../../services/admin.service';

export default function AdminUsersPage() {
  const { showToast } = useToast();

  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');

  // Modals state
  const [selectedUser, setSelectedUser] = useState(null);
  const [isSuspendModalOpen, setIsSuspendModalOpen] = useState(false);
  const [userDetailsData, setUserDetailsData] = useState(null);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminUsers({
        search,
        role: roleFilter,
        status: statusFilter,
        page: currentPage,
        limit: 10,
      });
      setUsers(data.users || []);
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to load user records.',
      });
    } finally {
      setLoading(false);
    }
  }, [search, roleFilter, statusFilter, currentPage, showToast]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleOpenSuspend = (user) => {
    setSelectedUser(user);
    setIsSuspendModalOpen(true);
  };

  const handleConfirmSuspend = async (userId, reason) => {
    try {
      setActionLoading(true);
      await suspendUser(userId, reason);
      showToast({
        type: 'success',
        message: 'User account suspended successfully.',
      });
      setIsSuspendModalOpen(false);
      setSelectedUser(null);
      fetchUsers();
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to suspend user account.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReactivate = async (user) => {
    if (!window.confirm(`Are you sure you want to reactivate the account for ${user.name}?`)) {
      return;
    }
    try {
      setActionLoading(true);
      await reactivateUser(user._id, 'Account reactivated via User Management console');
      showToast({
        type: 'success',
        message: `Account for ${user.name} has been reactivated.`,
      });
      fetchUsers();
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to reactivate user account.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleViewDetails = async (userId) => {
    try {
      setActionLoading(true);
      const data = await getAdminUserById(userId);
      setUserDetailsData(data);
      setIsDetailsModalOpen(true);
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to fetch user details.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getRoleBadgeVariant = (role) => {
    switch (role) {
      case 'student':
        return 'primary';
      case 'business':
        return 'secondary';
      case 'university':
        return 'success';
      case 'admin':
        return 'danger';
      default:
        return 'secondary';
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
                User Account Management
              </h1>
              <Badge variant="primary" size="sm">
                {totalCount} Total Accounts
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Search, inspect, suspend, and reactivate student, business, university, and administrator accounts.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <Card className="p-4 bg-slate-50 border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Search Users
              </label>
              <Input
                placeholder="Search name, email, institution..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Filter by Role
              </label>
              <Select
                value={roleFilter}
                onChange={(e) => {
                  setRoleFilter(e.target.value);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 'all', label: 'All Roles' },
                  { value: 'student', label: 'Students / Professionals' },
                  { value: 'business', label: 'Businesses / Organizations' },
                  { value: 'university', label: 'Universities / Verifiers' },
                  { value: 'admin', label: 'Platform Administrators' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Account Status
              </label>
              <Select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 'all', label: 'All Statuses' },
                  { value: 'active', label: 'Active Accounts' },
                  { value: 'suspended', label: 'Suspended Accounts' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Users Table */}
        <Card className="overflow-hidden p-0 border-slate-200">
          {loading ? (
            <div className="py-16 flex justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : users.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon="👥"
                title="No Users Found"
                description="No user accounts matched the given search and filter parameters."
                actionLabel="Clear Filters"
                onAction={() => {
                  setSearch('');
                  setRoleFilter('all');
                  setStatusFilter('all');
                  setCurrentPage(1);
                }}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">User</th>
                    <th className="py-3 px-4">Role</th>
                    <th className="py-3 px-4">Organization / Academic</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Registered</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {users.map((u) => {
                    const orgInfo =
                      u.role === 'student'
                        ? u.studentProfile?.university || 'University not specified'
                        : u.role === 'business'
                        ? u.businessProfile?.companyName || 'Business not specified'
                        : u.role === 'university'
                        ? u.universityProfile?.institutionName || 'Institution not specified'
                        : 'System Administration';

                    return (
                      <tr key={u._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3 px-4">
                          <div className="font-semibold text-slate-900">{u.name}</div>
                          <div className="text-slate-500 text-[11px]">{u.email}</div>
                        </td>
                        <td className="py-3 px-4">
                          <Badge variant={getRoleBadgeVariant(u.role)} size="sm">
                            {u.role}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-slate-600 truncate max-w-xs">{orgInfo}</td>
                        <td className="py-3 px-4">
                          <Badge variant={u.status === 'active' ? 'success' : 'danger'} size="sm">
                            {u.status}
                          </Badge>
                        </td>
                        <td className="py-3 px-4 text-slate-500 whitespace-nowrap">
                          {u.createdAt ? new Date(u.createdAt).toLocaleDateString() : 'N/A'}
                        </td>
                        <td className="py-3 px-4 text-right space-x-2 whitespace-nowrap">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs py-1 px-2.5"
                            onClick={() => handleViewDetails(u._id)}
                            disabled={actionLoading}
                          >
                            Details
                          </Button>
                          {u.status === 'active' ? (
                            <Button
                              variant="danger"
                              size="sm"
                              className="text-xs py-1 px-2.5"
                              onClick={() => handleOpenSuspend(u)}
                              disabled={actionLoading}
                            >
                              Suspend
                            </Button>
                          ) : (
                            <Button
                              variant="success"
                              size="sm"
                              className="text-xs py-1 px-2.5 bg-emerald-600 hover:bg-emerald-700 text-white"
                              onClick={() => handleReactivate(u)}
                              disabled={actionLoading}
                            >
                              Reactivate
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
                Page {currentPage} of {totalPages} ({totalCount} total users)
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

        {/* Modals */}
        <SuspendUserModal
          isOpen={isSuspendModalOpen}
          onClose={() => setIsSuspendModalOpen(false)}
          user={selectedUser}
          onConfirm={handleConfirmSuspend}
          loading={actionLoading}
        />

        <UserDetailsModal
          isOpen={isDetailsModalOpen}
          onClose={() => setIsDetailsModalOpen(false)}
          data={userDetailsData}
          onSuspendClick={(u) => handleOpenSuspend(u)}
          onReactivateClick={(u) => handleReactivate(u)}
        />
      </div>
    </DashboardLayout>
  );
}
