import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import { getEngagements } from '../../services/engagement.service';
import { formatCurrency } from '../../utils';

export default function MyEngagementsPage() {
  const { user } = useAuth();
  const { showToast } = useToast();
  const [engagements, setEngagements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');

  const fetchEngagements = useCallback(async () => {
    setLoading(true);
    try {
      const filters = statusFilter !== 'All' ? { status: statusFilter } : {};
      const res = await getEngagements(filters);
      const list = Array.isArray(res.data) ? res.data : (res.data?.engagements || []);
      setEngagements(list);
    } catch (err) {
      showToast({
        type: 'error',
        message: err.message || 'Failed to load engagements.',
      });
    } finally {
      setLoading(false);
    }
  }, [statusFilter, showToast]);

  useEffect(() => {
    fetchEngagements();
  }, [fetchEngagements]);

  const activeCount = engagements.filter((e) => e.status === 'Active').length;
  const completedCount = engagements.filter((e) => e.status === 'Completed').length;
  const onHoldCount = engagements.filter((e) => e.status === 'On Hold').length;

  const statusVariant = {
    Active: 'primary',
    Completed: 'success',
    'On Hold': 'warning',
    Cancelled: 'danger',
  };

  return (
    <DashboardLayout role={user?.role} userName={user?.name}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
              Project Engagements & Workspaces
            </h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Track project milestones, active sprint tasks, and verified deliverables.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={fetchEngagements}
              loading={loading}
            >
              ↻ Refresh
            </Button>
          </div>
        </div>

        {/* Metrics Overview Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              Total Engagements
            </span>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {engagements.length}
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-blue-600 uppercase tracking-wider">
              Active Sprints
            </span>
            <div className="text-2xl font-extrabold text-blue-600 mt-1">
              {activeCount}
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-emerald-600 uppercase tracking-wider">
              Completed
            </span>
            <div className="text-2xl font-extrabold text-emerald-600 mt-1">
              {completedCount}
            </div>
          </div>

          <div className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm">
            <span className="text-xs font-semibold text-amber-600 uppercase tracking-wider">
              On Hold
            </span>
            <div className="text-2xl font-extrabold text-amber-600 mt-1">
              {onHoldCount}
            </div>
          </div>
        </div>

        {/* Status Filter Tabs */}
        <div className="flex items-center gap-2 border-b border-slate-200 pb-2">
          {['All', 'Active', 'Completed', 'On Hold', 'Cancelled'].map((tab) => (
            <button
              key={tab}
              type="button"
              onClick={() => setStatusFilter(tab)}
              className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors ${
                statusFilter === tab
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>

        {/* Engagements List */}
        {loading ? (
          <div className="py-16 flex justify-center">
            <LoadingSpinner size="lg" />
          </div>
        ) : engagements.length === 0 ? (
          <EmptyState
            title="No project engagements found"
            description={
              user?.role === 'student'
                ? 'When a business accepts your project proposal, an engagement workspace will automatically be created here.'
                : 'Accept an applicant’s proposal from your Received Proposals to initialize an engagement workspace.'
            }
            action={
              user?.role === 'student' ? (
                <Link to="/projects">
                  <Button variant="primary" size="sm">
                    Browse Marketplace
                  </Button>
                </Link>
              ) : (
                <Link to="/business/applications">
                  <Button variant="primary" size="sm">
                    View Proposals
                  </Button>
                </Link>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {engagements.map((eng) => {
              const otherParty =
                user?.role === 'student'
                  ? eng.business?.businessProfile?.companyName || eng.business?.name || 'Client'
                  : eng.student?.name || 'Student';

              const progress = eng.completionPercentage || 0;

              return (
                <div
                  key={eng._id}
                  className="bg-white rounded-lg border border-slate-200 shadow-sm p-5 hover:border-blue-300 hover:shadow-md transition-all flex flex-col justify-between space-y-4"
                >
                  <div className="space-y-2.5">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-slate-800 line-clamp-1">
                        {eng.title}
                      </h3>
                      <Badge variant={statusVariant[eng.status] || 'secondary'} size="sm">
                        {eng.status}
                      </Badge>
                    </div>

                    <p className="text-xs text-slate-600 line-clamp-2">
                      {eng.description || 'Project collaboration engagement.'}
                    </p>

                    <div className="text-xs text-slate-500 pt-1 border-t border-slate-100 flex items-center justify-between">
                      <span>{user?.role === 'student' ? 'Client:' : 'Contractor:'}</span>
                      <strong className="text-slate-800 font-semibold">{otherParty}</strong>
                    </div>

                    <div className="text-xs text-slate-500 flex items-center justify-between">
                      <span>Budget:</span>
                      <strong className="text-slate-800 font-semibold">
                        {formatCurrency(eng.agreedBudget || 0)}
                      </strong>
                    </div>

                    {/* Progress */}
                    <div className="space-y-1 pt-1">
                      <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                        <span>Progress</span>
                        <span>{progress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-blue-600 rounded-full transition-all"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="pt-3 border-t border-slate-100">
                    <Link to={`/workspace/${eng._id}`} className="block w-full">
                      <Button variant="primary" size="sm" className="w-full">
                        Enter Workspace →
                      </Button>
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </DashboardLayout>
  );
}
