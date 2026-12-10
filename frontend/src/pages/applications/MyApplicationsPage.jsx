import { useState, useEffect, useCallback } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { getMyApplications, withdrawApplication } from '../../services/application.service';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import { formatCurrency } from '../../utils';

export default function MyApplicationsPage() {
  const location = useLocation();
  const [applications, setApplications] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    pending: 0,
    shortlisted: 0,
    accepted: 0,
    rejected: 0,
    withdrawn: 0,
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState(location.state?.message || '');
  const [currentTab, setCurrentTab] = useState('All');

  // Withdraw Modal State
  const [withdrawModalOpen, setWithdrawModalOpen] = useState(false);
  const [selectedApp, setSelectedApp] = useState(null);
  const [withdrawing, setWithdrawing] = useState(false);

  const fetchApplications = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      const params = currentTab !== 'All' ? { status: currentTab } : {};
      const res = await getMyApplications(params);
      if (res.success) {
        setApplications(res.data || []);
        if (res.counts) setCounts(res.counts);
      }
    } catch (err) {
      setError(err.message || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [currentTab]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  const handleOpenWithdraw = (app) => {
    setSelectedApp(app);
    setWithdrawModalOpen(true);
  };

  const handleConfirmWithdraw = async () => {
    if (!selectedApp) return;
    try {
      setWithdrawing(true);
      await withdrawApplication(selectedApp._id);
      setSuccessMsg(`Application for "${selectedApp.project?.title || 'Project'}" withdrawn.`);
      setWithdrawModalOpen(false);
      setSelectedApp(null);
      await fetchApplications();
    } catch (err) {
      setError(err.message || 'Failed to withdraw application');
      setWithdrawModalOpen(false);
    } finally {
      setWithdrawing(false);
    }
  };

  const statusVariant = {
    Pending: 'warning',
    Shortlisted: 'primary',
    Accepted: 'success',
    Rejected: 'danger',
    Withdrawn: 'secondary',
  };

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">My Project Applications</h1>
          <p className="text-sm text-slate-500 mt-1">
            Track your submitted proposals, review statuses, and monitor responses from hiring businesses.
          </p>
        </div>
        <div>
          <Link to="/projects">
            <Button variant="primary">Browse Marketplace</Button>
          </Link>
        </div>
      </div>

      {/* Notifications */}
      {successMsg && (
        <div className="mb-6 p-4 rounded-lg bg-green-50 border border-green-200 text-sm text-green-800 flex items-center justify-between">
          <span>{successMsg}</span>
          <button onClick={() => setSuccessMsg('')} className="text-green-600 hover:text-green-900 font-bold ml-4">✕</button>
        </div>
      )}

      {error && <ErrorMessage message={error} onDismiss={() => setError('')} className="mb-6" />}

      {/* Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mb-6">
        <Card padding="sm" className="border-slate-200 text-center">
          <p className="text-xs text-slate-500 font-medium">Total Applied</p>
          <p className="text-xl font-bold text-slate-900 mt-1">{counts.total}</p>
        </Card>
        <Card padding="sm" className="border-amber-200 bg-amber-50/50 text-center">
          <p className="text-xs text-amber-700 font-medium">Pending</p>
          <p className="text-xl font-bold text-amber-900 mt-1">{counts.pending}</p>
        </Card>
        <Card padding="sm" className="border-blue-200 bg-blue-50/50 text-center">
          <p className="text-xs text-blue-700 font-medium">Shortlisted</p>
          <p className="text-xl font-bold text-blue-900 mt-1">{counts.shortlisted}</p>
        </Card>
        <Card padding="sm" className="border-green-200 bg-green-50/50 text-center">
          <p className="text-xs text-green-700 font-medium">Accepted</p>
          <p className="text-xl font-bold text-green-900 mt-1">{counts.accepted}</p>
        </Card>
        <Card padding="sm" className="border-red-200 bg-red-50/50 text-center">
          <p className="text-xs text-red-700 font-medium">Rejected</p>
          <p className="text-xl font-bold text-red-900 mt-1">{counts.rejected}</p>
        </Card>
        <Card padding="sm" className="border-slate-200 bg-slate-50 text-center">
          <p className="text-xs text-slate-500 font-medium">Withdrawn</p>
          <p className="text-xl font-bold text-slate-700 mt-1">{counts.withdrawn}</p>
        </Card>
      </div>

      {/* Status Filter Tabs */}
      <div className="flex border-b border-slate-200 mb-6 overflow-x-auto">
        {['All', 'Pending', 'Shortlisted', 'Accepted', 'Rejected', 'Withdrawn'].map((tab) => (
          <button
            key={tab}
            onClick={() => setCurrentTab(tab)}
            className={`px-4 py-2 text-sm font-medium border-b-2 whitespace-nowrap transition-colors ${
              currentTab === tab
                ? 'border-blue-600 text-blue-600'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            {tab}
            {tab === 'All' && counts.total > 0 && ` (${counts.total})`}
            {tab === 'Pending' && counts.pending > 0 && ` (${counts.pending})`}
            {tab === 'Shortlisted' && counts.shortlisted > 0 && ` (${counts.shortlisted})`}
            {tab === 'Accepted' && counts.accepted > 0 && ` (${counts.accepted})`}
          </button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="py-16 flex justify-center">
          <LoadingSpinner size="lg" message="Loading your applications..." />
        </div>
      ) : applications.length === 0 ? (
        <Card padding="lg" className="text-center py-12">
          <EmptyState
            title={`No ${currentTab !== 'All' ? currentTab.toLowerCase() : ''} applications found`}
            description={
              currentTab === 'All'
                ? "You haven't submitted any project proposals yet. Explore available industry projects and apply to start collaborating."
                : `You currently have no applications with "${currentTab}" status.`
            }
            action={
              currentTab === 'All' ? (
                <Link to="/projects">
                  <Button variant="primary">Browse Marketplace</Button>
                </Link>
              ) : (
                <Button variant="outline" onClick={() => setCurrentTab('All')}>
                  Show All Applications
                </Button>
              )
            }
          />
        </Card>
      ) : (
        <div className="space-y-4">
          {applications.map((app) => {
            const project = app.project || {};
            const business = app.business || {};
            const isWithdrawable = ['Pending', 'Shortlisted'].includes(app.status);

            return (
              <Card key={app._id} padding="md" className="border-slate-200 hover:border-slate-300 transition-shadow">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Left Column: Details */}
                  <div className="flex-1 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 mb-1.5">
                      <Badge variant={statusVariant[app.status] || 'secondary'}>
                        {app.status}
                      </Badge>
                      {project.category && (
                        <span className="text-xs px-2 py-0.5 rounded bg-slate-100 text-slate-600 font-medium">
                          {project.category}
                        </span>
                      )}
                      <span className="text-xs text-slate-400">
                        Applied on {new Date(app.submittedAt).toLocaleDateString()}
                      </span>
                    </div>

                    <h3 className="text-base font-bold text-slate-900 truncate">
                      <Link to={`/applications/${app._id}`} className="hover:text-blue-600">
                        {project.title || 'Untitled Project'}
                      </Link>
                    </h3>

                    <p className="text-xs text-slate-500 mt-0.5">
                      Company:{' '}
                      <strong className="text-slate-700">
                        {project.companyName || business.businessProfile?.companyName || business.name || 'Organization'}
                      </strong>
                    </p>

                    <div className="flex flex-wrap items-center gap-4 mt-3 text-xs text-slate-600">
                      <div>
                        <span className="text-slate-400">Your Bid: </span>
                        <span className="font-mono font-semibold text-blue-600">
                          {formatCurrency(app.proposedBudget)}
                        </span>
                      </div>
                      <div>
                        <span className="text-slate-400">Est. Time: </span>
                        <span className="font-semibold text-slate-800">{app.estimatedDuration}</span>
                      </div>
                      {project.status && (
                        <div>
                          <span className="text-slate-400">Project Status: </span>
                          <span className="font-medium text-slate-700">{project.status}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Right Column: Actions */}
                  <div className="flex items-center gap-2 pt-3 md:pt-0 border-t md:border-t-0 border-slate-100">
                    <Link to={`/applications/${app._id}`}>
                      <Button variant="outline" size="sm">
                        View Proposal
                      </Button>
                    </Link>

                    {isWithdrawable && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-red-600 hover:bg-red-50 border-red-200"
                        onClick={() => handleOpenWithdraw(app)}
                      >
                        Withdraw
                      </Button>
                    )}
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {/* Withdraw Confirmation Modal */}
      <Modal
        isOpen={withdrawModalOpen}
        onClose={() => setWithdrawModalOpen(false)}
        title="Withdraw Project Application"
      >
        <div className="space-y-4">
          <p className="text-sm text-slate-600">
            Are you sure you want to withdraw your application for{' '}
            <strong className="text-slate-900 font-semibold">{selectedApp?.project?.title}</strong>?
          </p>
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-md text-xs text-amber-800">
            <strong>Note:</strong> Withdrawing will notify the employer that you are no longer available for this engagement. You may re-submit only while the project remains open.
          </div>

          <div className="flex justify-end gap-3 pt-3 border-t border-slate-100">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setWithdrawModalOpen(false)}
              disabled={withdrawing}
            >
              Cancel
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={handleConfirmWithdraw}
              loading={withdrawing}
            >
              Confirm Withdrawal
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
