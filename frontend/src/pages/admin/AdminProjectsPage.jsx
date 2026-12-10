import { useState, useEffect, useCallback } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Badge from '../../components/common/Badge';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import EmptyState from '../../components/common/EmptyState';
import ProjectModerationModal from '../../components/admin/ProjectModerationModal';
import useToast from '../../hooks/useToast';
import { formatBudgetRange } from '../../utils';
import {
  getAdminProjects,
  approveProject,
  rejectProject,
  removeProject,
  restoreProject,
} from '../../services/admin.service';

export default function AdminProjectsPage() {
  const { showToast } = useToast();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [moderationFilter, setModerationFilter] = useState('all');

  // Modal
  const [selectedProject, setSelectedProject] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const fetchProjects = useCallback(async () => {
    try {
      setLoading(true);
      const data = await getAdminProjects({
        search,
        category: categoryFilter,
        moderationStatus: moderationFilter,
        page: currentPage,
        limit: 10,
      });
      setProjects(data.projects || []);
      setTotalCount(data.totalCount || 0);
      setTotalPages(data.totalPages || 1);
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to load project listings.',
      });
    } finally {
      setLoading(false);
    }
  }, [search, categoryFilter, moderationFilter, currentPage, showToast]);

  useEffect(() => {
    fetchProjects();
  }, [fetchProjects]);

  const handleOpenModeration = (project) => {
    setSelectedProject(project);
    setIsModalOpen(true);
  };

  const handleApprove = async (id, reason) => {
    try {
      setActionLoading(true);
      await approveProject(id, reason);
      showToast({
        type: 'success',
        message: 'Project listing approved for marketplace distribution.',
      });
      setIsModalOpen(false);
      fetchProjects();
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to approve project listing.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleReject = async (id, reason) => {
    try {
      setActionLoading(true);
      await rejectProject(id, reason);
      showToast({
        type: 'success',
        message: 'Project listing rejected with note.',
      });
      setIsModalOpen(false);
      fetchProjects();
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to reject project listing.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRemove = async (id, reason) => {
    try {
      setActionLoading(true);
      await removeProject(id, reason);
      showToast({
        type: 'success',
        message: 'Project listing removed from platform distribution.',
      });
      setIsModalOpen(false);
      fetchProjects();
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to remove project listing.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const handleRestore = async (id, reason) => {
    try {
      setActionLoading(true);
      await restoreProject(id, reason);
      showToast({
        type: 'success',
        message: 'Project listing restored to Approved status.',
      });
      setIsModalOpen(false);
      fetchProjects();
    } catch (err) {
      showToast({
        type: 'danger',
        message: err.message || 'Failed to restore project listing.',
      });
    } finally {
      setActionLoading(false);
    }
  };

  const getModerationBadgeVariant = (status) => {
    switch (status) {
      case 'Approved':
        return 'success';
      case 'Pending Review':
        return 'warning';
      case 'Rejected':
        return 'danger';
      case 'Removed':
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
                Project Listing Moderation
              </h1>
              <Badge variant="primary" size="sm">
                {totalCount} Total Listings
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Audit employer project descriptions, ensure marketplace quality, and reject or remove policy-violating listings.
            </p>
          </div>
        </div>

        {/* Filter Toolbar */}
        <Card className="p-4 bg-slate-50 border-slate-200">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Search Listings
              </label>
              <Input
                placeholder="Search title, organization, skills..."
                value={search}
                onChange={(e) => {
                  setSearch(e.target.value);
                  setCurrentPage(1);
                }}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Moderation Status
              </label>
              <Select
                value={moderationFilter}
                onChange={(e) => {
                  setModerationFilter(e.target.value);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 'all', label: 'All Moderation Statuses' },
                  { value: 'Approved', label: 'Approved (Live in Marketplace)' },
                  { value: 'Pending Review', label: 'Pending Review Queue' },
                  { value: 'Rejected', label: 'Rejected Listings' },
                  { value: 'Removed', label: 'Removed Listings' },
                ]}
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Category
              </label>
              <Select
                value={categoryFilter}
                onChange={(e) => {
                  setCategoryFilter(e.target.value);
                  setCurrentPage(1);
                }}
                options={[
                  { value: 'all', label: 'All Categories' },
                  { value: 'Web Development', label: 'Web Development' },
                  { value: 'Mobile Development', label: 'Mobile Development' },
                  { value: 'AI & Machine Learning', label: 'AI & Machine Learning' },
                  { value: 'Data Science & Analytics', label: 'Data Science & Analytics' },
                  { value: 'UI/UX Design', label: 'UI/UX Design' },
                  { value: 'Cloud & DevOps', label: 'Cloud & DevOps' },
                  { value: 'Cybersecurity', label: 'Cybersecurity' },
                ]}
              />
            </div>
          </div>
        </Card>

        {/* Projects Table */}
        <Card className="overflow-hidden p-0 border-slate-200">
          {loading ? (
            <div className="py-16 flex justify-center">
              <LoadingSpinner size="lg" />
            </div>
          ) : projects.length === 0 ? (
            <div className="py-12">
              <EmptyState
                icon="💼"
                title="No Projects Found"
                description="No project listings match your selected search criteria."
                actionLabel="Clear Filters"
                onAction={() => {
                  setSearch('');
                  setCategoryFilter('all');
                  setModerationFilter('all');
                  setCurrentPage(1);
                }}
              />
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 uppercase tracking-wider font-semibold">
                    <th className="py-3 px-4">Project Title</th>
                    <th className="py-3 px-4">Employer</th>
                    <th className="py-3 px-4">Category</th>
                    <th className="py-3 px-4">Budget</th>
                    <th className="py-3 px-4">Moderation</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {projects.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900 line-clamp-1">{p.title}</div>
                        <div className="text-slate-500 text-[11px] line-clamp-1">{p.summary}</div>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-slate-800 font-medium">
                        {p.companyName || p.owner?.name || 'N/A'}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap text-slate-600">{p.category}</td>
                      <td className="py-3 px-4 whitespace-nowrap font-medium text-slate-800">
                        {formatBudgetRange(p.minBudget, p.maxBudget)}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <Badge variant={getModerationBadgeVariant(p.moderationStatus)} size="sm">
                          {p.moderationStatus || 'Approved'}
                        </Badge>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="text-slate-600">{p.status}</span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap space-x-2">
                        <Button
                          variant="primary"
                          size="sm"
                          className="text-xs py-1 px-2.5 bg-blue-600 hover:bg-blue-700"
                          onClick={() => handleOpenModeration(p)}
                          disabled={actionLoading}
                        >
                          Moderate
                        </Button>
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
                Page {currentPage} of {totalPages} ({totalCount} total listings)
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

        {/* Moderation Modal */}
        <ProjectModerationModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          project={selectedProject}
          onApprove={handleApprove}
          onReject={handleReject}
          onRemove={handleRemove}
          onRestore={handleRestore}
          loading={actionLoading}
        />
      </div>
    </DashboardLayout>
  );
}
