import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import Modal from '../../components/common/Modal';
import StatsCard from '../../components/common/StatsCard';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import useToast from '../../hooks/useToast';
import {
  getMyProjects,
  publishProject,
  closeProject,
  cancelProject,
} from '../../services/project.service';

const STATUS_TABS = ['All', 'Open', 'Draft', 'Closed', 'Cancelled'];

export default function MyProjectsPage() {
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [projects, setProjects] = useState([]);
  const [counts, setCounts] = useState({
    total: 0,
    open: 0,
    draft: 0,
    closed: 0,
  });

  const [activeTab, setActiveTab] = useState('All');
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);

  // Modals state
  const [selectedProject, setSelectedProject] = useState(null);
  const [showCloseModal, setShowCloseModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);

  const loadProjects = useCallback(
    async (pageToLoad = 1) => {
      try {
        setIsLoading(true);
        setError(null);

        const params = {
          page: pageToLoad,
          limit: 10,
          status: activeTab !== 'All' ? activeTab : undefined,
          search: search.trim() || undefined,
        };

        const res = await getMyProjects(params);
        setProjects(res.projects || []);
        setCounts(
          res.counts || {
            total: 0,
            open: 0,
            draft: 0,
            closed: 0,
          }
        );
        setTotalPages(res.totalPages || 1);
        setCurrentPage(res.currentPage || 1);
      } catch (err) {
        setError(err.message || 'Failed to load projects.');
      } finally {
        setIsLoading(false);
      }
    },
    [activeTab, search]
  );

  useEffect(() => {
    loadProjects(1);
  }, [loadProjects]);

  const handlePublish = async (projectId, title) => {
    try {
      setIsProcessing(true);
      await publishProject(projectId);
      showToast({ type: 'success', message: `"${title}" has been published to the marketplace!` });
      await loadProjects(currentPage);
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to publish project.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenCloseModal = (project) => {
    setSelectedProject(project);
    setShowCloseModal(true);
  };

  const handleConfirmClose = async () => {
    if (!selectedProject) return;
    try {
      setIsProcessing(true);
      await closeProject(selectedProject._id);
      showToast({ type: 'success', message: `"${selectedProject.title}" has been closed.` });
      setShowCloseModal(false);
      setSelectedProject(null);
      await loadProjects(currentPage);
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to close project.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleOpenCancelModal = (project) => {
    setSelectedProject(project);
    setCancelReason('');
    setShowCancelModal(true);
  };

  const handleConfirmCancel = async () => {
    if (!selectedProject) return;
    try {
      setIsProcessing(true);
      await cancelProject(selectedProject._id, cancelReason);
      showToast({ type: 'warning', message: `"${selectedProject.title}" has been cancelled.` });
      setShowCancelModal(false);
      setSelectedProject(null);
      await loadProjects(currentPage);
    } catch (err) {
      showToast({ type: 'error', message: err.message || 'Failed to cancel project.' });
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'Open':
        return <Badge variant="success">Open</Badge>;
      case 'Draft':
        return <Badge variant="secondary">Draft</Badge>;
      case 'Closed':
        return <Badge variant="warning">Closed</Badge>;
      case 'Cancelled':
        return <Badge variant="danger">Cancelled</Badge>;
      case 'In Progress':
        return <Badge variant="primary">In Progress</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  return (
    <DashboardLayout role="business" title="My Projects">
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-slate-900">
              Project Listings Management
            </h1>
            <p className="text-sm text-slate-500">
              Manage your company’s published, draft, and closed projects.
            </p>
          </div>
          <Link to="/business/projects/create">
            <Button variant="primary" size="md">
              + Post New Project
            </Button>
          </Link>
        </div>

        {/* Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Projects"
            value={counts.total.toString()}
            description="All created listings"
            icon="💼"
          />
          <StatsCard
            title="Open Projects"
            value={counts.open.toString()}
            description="Active in marketplace"
            icon="🌐"
          />
          <StatsCard
            title="Draft Projects"
            value={counts.draft.toString()}
            description="Unpublished drafts"
            icon="📝"
          />
          <StatsCard
            title="Closed Projects"
            value={counts.closed.toString()}
            description="Completed / Closed"
            icon="🔒"
          />
        </div>

        {error && <ErrorMessage message={error} />}

        {/* Tab Filters & Search */}
        <div className="bg-white border border-slate-200 rounded-lg p-4 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            {/* Tabs */}
            <div className="flex border-b border-slate-200 sm:border-b-0 gap-1 overflow-x-auto pb-2 sm:pb-0">
              {STATUS_TABS.map((tab) => (
                <button
                  key={tab}
                  onClick={() => setActiveTab(tab)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-md transition-colors ${
                    activeTab === tab
                      ? 'bg-blue-600 text-white shadow-sm'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {tab}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="w-full sm:w-64">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search my projects..."
                className="text-xs"
              />
            </div>
          </div>
        </div>

        {/* Table / Project List */}
        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner size="lg" />
          </div>
        ) : projects.length === 0 ? (
          <Card>
            <EmptyState
              title={`No ${activeTab !== 'All' ? activeTab : ''} projects found`}
              description="You have no project listings matching the specified criteria. Create your first project listing to recruit verified talent!"
              actionText="+ Create Project"
              onAction={() => {}}
            />
          </Card>
        ) : (
          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Project Title</th>
                    <th className="px-4 py-3">Category</th>
                    <th className="px-4 py-3">Budget (INR)</th>
                    <th className="px-4 py-3">Duration</th>
                    <th className="px-4 py-3">Deadline</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {projects.map((proj) => (
                    <tr key={proj._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3.5">
                        <Link
                          to={`/projects/${proj._id}`}
                          className="font-bold text-slate-900 hover:text-blue-600 line-clamp-1"
                        >
                          {proj.title}
                        </Link>
                        <span className="text-[11px] text-slate-400 block mt-0.5">
                          {proj.workMode} • {proj.location}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-medium text-slate-600">
                        {proj.category}
                      </td>

                      <td className="px-4 py-3.5 font-bold text-blue-600 whitespace-nowrap">
                        ₹{proj.minBudget?.toLocaleString('en-IN')} – ₹
                        {proj.maxBudget?.toLocaleString('en-IN')}
                      </td>

                      <td className="px-4 py-3.5 text-slate-600 whitespace-nowrap">
                        {proj.duration}
                      </td>

                      <td className="px-4 py-3.5 text-slate-500 whitespace-nowrap">
                        {new Date(proj.applicationDeadline).toLocaleDateString()}
                      </td>

                      <td className="px-4 py-3.5 whitespace-nowrap">
                        {getStatusBadge(proj.status)}
                      </td>

                      <td className="px-4 py-3.5 text-right space-x-1.5 whitespace-nowrap">
                        <Link to={`/business/projects/${proj._id}/applicants`}>
                          <Button variant="outline" size="sm" className="text-blue-600 border-blue-200 hover:bg-blue-50">
                            Applicants ({proj.applicantsCount || 0})
                          </Button>
                        </Link>

                        <Link to={`/projects/${proj._id}`}>
                          <Button variant="ghost" size="sm">
                            View
                          </Button>
                        </Link>

                        <Link to={`/business/projects/${proj._id}/edit`}>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </Link>

                        {proj.status === 'Draft' && (
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => handlePublish(proj._id, proj.title)}
                            disabled={isProcessing}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Publish
                          </Button>
                        )}

                        {proj.status === 'Open' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenCloseModal(proj)}
                            disabled={isProcessing}
                            className="text-amber-700 hover:bg-amber-50"
                          >
                            Close
                          </Button>
                        )}

                        {proj.status !== 'Cancelled' && proj.status !== 'Completed' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenCancelModal(proj)}
                            disabled={isProcessing}
                            className="text-red-600 hover:bg-red-50"
                          >
                            Cancel
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        )}

        {/* Pagination */}
        {!isLoading && totalPages > 1 && (
          <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-3 shadow-sm">
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadProjects(currentPage - 1)}
              disabled={currentPage <= 1}
            >
              Previous
            </Button>
            <span className="text-xs text-slate-600">
              Page {currentPage} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              onClick={() => loadProjects(currentPage + 1)}
              disabled={currentPage >= totalPages}
            >
              Next
            </Button>
          </div>
        )}

        {/* Close Project Modal */}
        <Modal
          isOpen={showCloseModal}
          onClose={() => setShowCloseModal(false)}
          title="Confirm Close Project"
        >
          <div className="space-y-4 text-sm text-slate-700">
            <p>
              Are you sure you want to close{' '}
              <strong className="text-slate-900">{selectedProject?.title}</strong>?
            </p>
            <p className="text-xs text-slate-500">
              Closed projects will be removed from marketplace discovery and will no longer accept applications.
            </p>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setShowCloseModal(false)}>
                Back
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmClose}
                isLoading={isProcessing}
                className="bg-amber-600 hover:bg-amber-700 text-white"
              >
                Close Project
              </Button>
            </div>
          </div>
        </Modal>

        {/* Cancel Project Modal */}
        <Modal
          isOpen={showCancelModal}
          onClose={() => setShowCancelModal(false)}
          title="Confirm Cancel Project"
        >
          <div className="space-y-4 text-sm text-slate-700">
            <p>
              Are you sure you want to cancel{' '}
              <strong className="text-slate-900">{selectedProject?.title}</strong>?
            </p>
            <div className="space-y-1">
              <label className="text-xs font-semibold text-slate-700 block">
                Reason for Cancellation (Optional):
              </label>
              <textarea
                rows={3}
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="Brief reason for cancellation..."
                className="w-full text-xs rounded border border-slate-300 p-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Button variant="outline" size="sm" onClick={() => setShowCancelModal(false)}>
                Go Back
              </Button>
              <Button
                variant="primary"
                size="sm"
                onClick={handleConfirmCancel}
                isLoading={isProcessing}
                className="bg-red-600 hover:bg-red-700 text-white"
              >
                Confirm Cancel
              </Button>
            </div>
          </div>
        </Modal>
      </div>
    </DashboardLayout>
  );
}
