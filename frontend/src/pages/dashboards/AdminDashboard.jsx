import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import useToast from '../../hooks/useToast';
import { getAdminStats, getAdminRecentActivity } from '../../services/admin.service';

export default function AdminDashboard() {
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const [statsRes, activityRes] = await Promise.all([
        getAdminStats(),
        getAdminRecentActivity(),
      ]);
      setStats(statsRes.stats);
      setActivity(activityRes.activity);
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to load administrator dashboard data.',
      });
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  if (loading && !stats) {
    return (
      <DashboardLayout
        role="admin"
        userName="System Administrator"
        userSubtitle="TalentGrid Platform Security & Governance"
      >
        <div className="py-24 flex justify-center">
          <LoadingSpinner size="lg" />
        </div>
      </DashboardLayout>
    );
  }

  const userStats = stats?.users || {};
  const projectStats = stats?.projects || {};
  const appStats = stats?.applications || {};
  const engagementStats = stats?.engagements || {};
  const verificationStats = stats?.verifications || {};

  return (
    <DashboardLayout
      role="admin"
      userName="System Administrator"
      userSubtitle="TalentGrid Platform Security & Governance"
    >
      <div className="space-y-6">
        {/* Header Banner */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                Platform Administration Console
              </h1>
              <Badge variant="danger" size="sm">
                Superuser
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Live database metrics from MongoDB Atlas, tenant governance, project listing moderation, and audit trails.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchDashboardData}
              disabled={loading}
            >
              🔄 Refresh Metrics
            </Button>
            <Link to="/admin/audit-logs">
              <Button variant="primary" size="sm" className="bg-blue-600 hover:bg-blue-700">
                📜 View Full Audit Logs
              </Button>
            </Link>
          </div>
        </div>

        {/* Quick Access Control Pills */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          <Link
            to="/admin/users"
            className="p-3.5 bg-white border border-slate-200 hover:border-blue-400 rounded-lg shadow-sm transition-all flex items-center justify-between group"
          >
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase block">User Accounts</span>
              <span className="text-lg font-bold text-slate-800 group-hover:text-blue-600">
                {userStats.total || 0}
              </span>
            </div>
            <span className="text-2xl">👥</span>
          </Link>

          <Link
            to="/admin/projects"
            className="p-3.5 bg-white border border-slate-200 hover:border-blue-400 rounded-lg shadow-sm transition-all flex items-center justify-between group"
          >
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase block">Project Moderation</span>
              <span className="text-lg font-bold text-slate-800 group-hover:text-blue-600">
                {projectStats.total || 0}
              </span>
            </div>
            <span className="text-2xl">💼</span>
          </Link>

          <Link
            to="/admin/universities"
            className="p-3.5 bg-white border border-slate-200 hover:border-blue-400 rounded-lg shadow-sm transition-all flex items-center justify-between group"
          >
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase block">Universities</span>
              <span className="text-lg font-bold text-slate-800 group-hover:text-blue-600">
                {userStats.universities || 0}
              </span>
            </div>
            <span className="text-2xl">🏛️</span>
          </Link>

          <Link
            to="/admin/audit-logs"
            className="p-3.5 bg-white border border-slate-200 hover:border-blue-400 rounded-lg shadow-sm transition-all flex items-center justify-between group"
          >
            <div>
              <span className="text-xs font-semibold text-slate-500 uppercase block">Security Audits</span>
              <span className="text-lg font-bold text-slate-800 group-hover:text-blue-600">
                {stats?.auditLogs?.total || 0}
              </span>
            </div>
            <span className="text-2xl">🛡️</span>
          </Link>
        </div>

        {/* Real MongoDB Database Metrics Grid */}
        <div>
          <h2 className="text-sm font-bold text-slate-700 uppercase tracking-wider mb-3">
            Real MongoDB Atlas Metrics Overview
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <StatsCard
              title="Registered Users"
              value={userStats.total || 0}
              description={`${userStats.active || 0} active • ${userStats.suspended || 0} suspended`}
              icon="👥"
              variant="primary"
            />
            <StatsCard
              title="Students & Talent"
              value={userStats.students || 0}
              description={`${userStats.verifiedStudents || 0} verified by universities`}
              icon="🎓"
              variant="default"
            />
            <StatsCard
              title="Businesses / Employers"
              value={userStats.businesses || 0}
              description={`${projectStats.open || 0} projects currently open`}
              icon="🏢"
              variant="success"
            />
            <StatsCard
              title="University Verifiers"
              value={userStats.universities || 0}
              description={`${userStats.authorizedUniversities || 0} authorized • ${verificationStats.pending || 0} pending`}
              icon="🏛️"
              variant="warning"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mt-4">
            <StatsCard
              title="Project Listings"
              value={projectStats.total || 0}
              description={`${projectStats.open || 0} Open • ${projectStats.inProgress || 0} In Progress • ${projectStats.completed || 0} Completed`}
              icon="💼"
              variant="default"
            />
            <StatsCard
              title="Applications & Proposals"
              value={appStats.total || 0}
              description={`${appStats.accepted || 0} Accepted • ${appStats.pending || 0} Pending Review`}
              icon="📥"
              variant="primary"
            />
            <StatsCard
              title="Active Engagements"
              value={engagementStats.active || 0}
              description={`${engagementStats.completed || 0} successfully completed collaborations`}
              icon="🤝"
              variant="success"
            />
          </div>
        </div>

        {/* Live Recent Activity Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Recent Registrations */}
          <Card className="p-5 border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Recent User Registrations
              </h3>
              <Link to="/admin/users" className="text-xs text-blue-600 hover:underline font-medium">
                Manage Users →
              </Link>
            </div>
            <div className="divide-y divide-slate-100 text-xs mt-3">
              {activity?.recentUsers?.length > 0 ? (
                activity.recentUsers.map((u) => (
                  <div key={u._id} className="py-2.5 flex items-center justify-between">
                    <div>
                      <span className="font-semibold text-slate-900 block">{u.name}</span>
                      <span className="text-slate-500 text-[11px]">{u.email}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="primary" size="sm">
                        {u.role}
                      </Badge>
                      <Badge variant={u.status === 'active' ? 'success' : 'danger'} size="sm">
                        {u.status}
                      </Badge>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-slate-400 italic">No registrations logged.</p>
              )}
            </div>
          </Card>

          {/* Recent Project Listings */}
          <Card className="p-5 border-slate-200">
            <div className="flex items-center justify-between pb-3 border-b border-slate-200">
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Recent Project Listings
              </h3>
              <Link to="/admin/projects" className="text-xs text-blue-600 hover:underline font-medium">
                Moderate Listings →
              </Link>
            </div>
            <div className="divide-y divide-slate-100 text-xs mt-3">
              {activity?.recentProjects?.length > 0 ? (
                activity.recentProjects.map((p) => (
                  <div key={p._id} className="py-2.5 flex items-center justify-between">
                    <div className="truncate pr-2">
                      <span className="font-semibold text-slate-900 block truncate">{p.title}</span>
                      <span className="text-slate-500 text-[11px] truncate">
                        {p.companyName || p.owner?.name || 'Business'}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 whitespace-nowrap">
                      <Badge
                        variant={
                          p.moderationStatus === 'Approved'
                            ? 'success'
                            : p.moderationStatus === 'Pending Review'
                            ? 'warning'
                            : 'danger'
                        }
                        size="sm"
                      >
                        {p.moderationStatus || 'Approved'}
                      </Badge>
                      <span className="text-slate-500 text-[11px]">{p.status}</span>
                    </div>
                  </div>
                ))
              ) : (
                <p className="py-4 text-center text-slate-400 italic">No project listings found.</p>
              )}
            </div>
          </Card>
        </div>

        {/* Recent Audit Journal */}
        <Card className="p-5 border-slate-200">
          <div className="flex items-center justify-between pb-3 border-b border-slate-200">
            <div>
              <h3 className="text-sm font-bold text-slate-800 uppercase tracking-wider">
                Platform Governance & Audit Trail
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Latest security actions, suspensions, reactivations, and moderation decisions.
              </p>
            </div>
            <Link to="/admin/audit-logs">
              <Button variant="outline" size="sm">
                View All {stats?.auditLogs?.total || 0} Logs
              </Button>
            </Link>
          </div>

          <div className="overflow-x-auto mt-3">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="bg-slate-50 text-slate-500 uppercase tracking-wider font-semibold">
                  <th className="py-2.5 px-3">Action</th>
                  <th className="py-2.5 px-3">Description</th>
                  <th className="py-2.5 px-3">Administrator</th>
                  <th className="py-2.5 px-3 whitespace-nowrap">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {activity?.recentAuditLogs?.length > 0 ? (
                  activity.recentAuditLogs.map((log) => (
                    <tr key={log._id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <Badge
                          variant={
                            log.action.includes('SUSPENDED') ||
                            log.action.includes('REJECTED') ||
                            log.action.includes('REMOVED') ||
                            log.action.includes('REVOKED')
                              ? 'danger'
                              : 'success'
                          }
                          size="sm"
                        >
                          {log.action}
                        </Badge>
                      </td>
                      <td className="py-2.5 px-3">
                        <span className="font-semibold text-slate-900 block">{log.description}</span>
                        {log.reason && (
                          <span className="text-[11px] text-slate-500 italic">
                            Reason: {log.reason}
                          </span>
                        )}
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap">
                        <span className="font-medium text-slate-800">
                          {log.actor?.name || 'Administrator'}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 whitespace-nowrap text-slate-500 font-mono text-[11px]">
                        {new Date(log.createdAt).toLocaleString()}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-slate-400 italic">
                      No security audit logs recorded yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </DashboardLayout>
  );
}
