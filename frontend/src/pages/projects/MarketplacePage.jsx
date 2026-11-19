import { useState, useEffect, useCallback } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Navbar from '../../components/layout/Navbar';
import Footer from '../../components/layout/Footer';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Select from '../../components/common/Select';
import Modal from '../../components/common/Modal';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import ErrorMessage from '../../components/common/ErrorMessage';
import EmptyState from '../../components/common/EmptyState';
import ProjectCard from '../../components/projects/ProjectCard';
import useAuth from '../../hooks/useAuth';
import useToast from '../../hooks/useToast';
import {
  getMarketplaceProjects,
  getProjectCategories,
} from '../../services/project.service';

const SORT_OPTIONS = [
  { value: 'newest', label: 'Newest First' },
  { value: 'deadline', label: 'Deadline Approaching' },
  { value: 'budget_high', label: 'Budget: High to Low' },
  { value: 'budget_low', label: 'Budget: Low to High' },
];

const WORK_MODE_OPTIONS = [
  { value: 'All', label: 'All Work Modes' },
  { value: 'Remote', label: 'Remote' },
  { value: 'On-site', label: 'On-site' },
  { value: 'Hybrid', label: 'Hybrid' },
];

const EXPERIENCE_OPTIONS = [
  { value: 'All', label: 'All Experience Levels' },
  { value: 'Beginner', label: 'Beginner' },
  { value: 'Intermediate', label: 'Intermediate' },
  { value: 'Expert', label: 'Expert' },
];

export default function MarketplacePage() {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [projects, setProjects] = useState([]);
  const [categories, setCategories] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [currentPage, setCurrentPage] = useState(1);

  // Filters State
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedWorkMode, setSelectedWorkMode] = useState('All');
  const [selectedExpLevel, setSelectedExpLevel] = useState('All');
  const [selectedSort, setSelectedSort] = useState('newest');
  const [skillQuery, setSkillQuery] = useState('');
  const [minBudget, setMinBudget] = useState('');
  const [maxBudget, setMaxBudget] = useState('');

  // Selected project for Apply placeholder modal
  const [applyModalProject, setApplyModalProject] = useState(null);

  // Fetch Categories
  useEffect(() => {
    async function loadCategories() {
      try {
        const catRes = await getProjectCategories();
        setCategories(catRes.categories || []);
      } catch {
        // Fallback gracefully
      }
    }
    loadCategories();
  }, []);

  // Fetch Projects with Filters
  const fetchProjects = useCallback(
    async (pageToLoad = 1) => {
      try {
        setIsLoading(true);
        setError(null);

        const params = {
          page: pageToLoad,
          limit: 9,
          sort: selectedSort,
          search: search.trim() || undefined,
          category: selectedCategory !== 'All' ? selectedCategory : undefined,
          workMode: selectedWorkMode !== 'All' ? selectedWorkMode : undefined,
          experienceLevel: selectedExpLevel !== 'All' ? selectedExpLevel : undefined,
          skill: skillQuery.trim() || undefined,
          minBudget: minBudget ? Number(minBudget) : undefined,
          maxBudget: maxBudget ? Number(maxBudget) : undefined,
        };

        const res = await getMarketplaceProjects(params);
        setProjects(res.projects || []);
        setTotalCount(res.totalCount || 0);
        setTotalPages(res.totalPages || 1);
        setCurrentPage(res.currentPage || 1);
      } catch (err) {
        setError(err.message || 'Failed to load project opportunities.');
      } finally {
        setIsLoading(false);
      }
    },
    [
      search,
      selectedCategory,
      selectedWorkMode,
      selectedExpLevel,
      selectedSort,
      skillQuery,
      minBudget,
      maxBudget,
    ]
  );

  useEffect(() => {
    fetchProjects(1);
  }, [fetchProjects]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchProjects(1);
  };

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategory('All');
    setSelectedWorkMode('All');
    setSelectedExpLevel('All');
    setSelectedSort('newest');
    setSkillQuery('');
    setMinBudget('');
    setMaxBudget('');
  };

  const handleApplyClick = (project) => {
    if (!user) {
      showToast({
        type: 'info',
        message: 'Please sign in with a Student account to apply for project opportunities.',
      });
      return;
    }
    if (user.role !== 'student') {
      showToast({
        type: 'warning',
        message: 'Only registered students and early-career talent can submit proposals.',
      });
      return;
    }
    setApplyModalProject(project);
  };

  const categoryOptions = [
    { value: 'All', label: 'All Categories' },
    ...categories.map((c) => ({
      value: c.name,
      label: `${c.name} (${c.count})`,
    })),
  ];

  const content = (
    <div className="space-y-6">
      {/* 1. Header Banner */}
      <div className="bg-gradient-to-r from-blue-700 to-indigo-800 rounded-xl p-6 sm:p-8 text-white shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-blue-500/20 border border-blue-400/30 text-xs font-semibold tracking-wide uppercase text-blue-100">
            <span>🌐</span> Verified Talent Marketplace
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Explore Project Opportunities
          </h1>
          <p className="text-sm text-blue-100 leading-relaxed">
            Discover real-world projects published by verified companies and startups. Apply your academic skills, build your verifiable track record, and earn competitive milestone stipends.
          </p>
        </div>

        {user?.role === 'business' && (
          <div className="flex flex-col sm:flex-row items-start md:items-end gap-2">
            <Link to="/business/projects/create">
              <Button variant="primary" className="bg-white text-blue-700 hover:bg-blue-50 shadow-sm border-0 font-bold">
                + Post a Project
              </Button>
            </Link>
            <Link to="/business/projects">
              <Button variant="outline" className="border-white/30 text-white hover:bg-white/10">
                Manage My Projects
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* 2. Search & Filter Bar */}
      <Card padding="md">
        <form onSubmit={handleSearchSubmit} className="space-y-4">
          {/* Main search row */}
          <div className="flex flex-col sm:flex-row gap-3">
            <div className="flex-1 relative">
              <Input
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search projects by title, summary, skills or company..."
                className="w-full"
              />
            </div>
            <div className="w-full sm:w-48">
              <Select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                options={categoryOptions}
              />
            </div>
            <Button type="submit" variant="primary" className="whitespace-nowrap">
              Search
            </Button>
          </div>

          {/* Secondary filter controls */}
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3 pt-2 border-t border-slate-100">
            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                Work Mode
              </label>
              <Select
                value={selectedWorkMode}
                onChange={(e) => setSelectedWorkMode(e.target.value)}
                options={WORK_MODE_OPTIONS}
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                Experience
              </label>
              <Select
                value={selectedExpLevel}
                onChange={(e) => setSelectedExpLevel(e.target.value)}
                options={EXPERIENCE_OPTIONS}
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                Filter Skill
              </label>
              <Input
                value={skillQuery}
                onChange={(e) => setSkillQuery(e.target.value)}
                placeholder="e.g. React, Python"
                className="text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                Min Budget (₹)
              </label>
              <Input
                type="number"
                min="0"
                value={minBudget}
                onChange={(e) => setMinBudget(e.target.value)}
                placeholder="Min ₹"
                className="text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                Max Budget (₹)
              </label>
              <Input
                type="number"
                min="0"
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                placeholder="Max ₹"
                className="text-xs"
              />
            </div>

            <div>
              <label className="text-[11px] font-semibold text-slate-500 uppercase block mb-1">
                Sort By
              </label>
              <Select
                value={selectedSort}
                onChange={(e) => setSelectedSort(e.target.value)}
                options={SORT_OPTIONS}
              />
            </div>
          </div>

          {/* Active Filter Indicators & Reset */}
          <div className="flex items-center justify-between pt-1 text-xs text-slate-500">
            <span>
              Showing <strong className="text-slate-800">{projects.length}</strong> of{' '}
              <strong className="text-slate-800">{totalCount}</strong> open opportunities
            </span>
            {(search ||
              selectedCategory !== 'All' ||
              selectedWorkMode !== 'All' ||
              selectedExpLevel !== 'All' ||
              skillQuery ||
              minBudget ||
              maxBudget ||
              selectedSort !== 'newest') && (
              <button
                type="button"
                onClick={handleClearFilters}
                className="text-blue-600 hover:text-blue-800 font-semibold"
              >
                Clear all filters
              </button>
            )}
          </div>
        </form>
      </Card>

      {/* 3. Projects Grid or Loading / Empty States */}
      {error && <ErrorMessage message={error} />}

      {isLoading ? (
        <div className="flex justify-center py-20">
          <LoadingSpinner size="lg" />
        </div>
      ) : projects.length === 0 ? (
        <Card>
          <EmptyState
            title="No project listings found"
            description="No active marketplace projects match your specified keywords and filter parameters. Try adjusting or clearing your filters."
            actionText="Reset Filters"
            onAction={handleClearFilters}
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {projects.map((proj) => (
            <ProjectCard
              key={proj._id}
              project={proj}
              onApply={handleApplyClick}
            />
          ))}
        </div>
      )}

      {/* 4. Pagination */}
      {!isLoading && totalPages > 1 && (
        <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-4 shadow-sm">
          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchProjects(currentPage - 1)}
            disabled={currentPage <= 1}
          >
            ← Previous
          </Button>

          <span className="text-xs text-slate-600 font-medium">
            Page <strong className="text-slate-900">{currentPage}</strong> of{' '}
            <strong className="text-slate-900">{totalPages}</strong>
          </span>

          <Button
            variant="outline"
            size="sm"
            onClick={() => fetchProjects(currentPage + 1)}
            disabled={currentPage >= totalPages}
          >
            Next →
          </Button>
        </div>
      )}

      {/* Apply Placeholder Modal (Phase 5 Transition Notice) */}
      <Modal
        isOpen={!!applyModalProject}
        onClose={() => setApplyModalProject(null)}
        title="Project Application Notice"
      >
        {applyModalProject && (
          <div className="space-y-4 text-sm text-slate-700">
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
              <span className="text-xs text-blue-800 font-semibold uppercase block">
                Target Opportunity
              </span>
              <h4 className="text-base font-bold text-slate-900 mt-0.5">
                {applyModalProject.title}
              </h4>
              <p className="text-xs text-slate-600 mt-1">
                Employer: <strong>{applyModalProject.companyName}</strong> • Budget:{' '}
                <strong>
                  ₹{applyModalProject.minBudget?.toLocaleString('en-IN')} – ₹
                  {applyModalProject.maxBudget?.toLocaleString('en-IN')}
                </strong>
              </p>
            </div>

            <div className="space-y-2">
              <h5 className="font-semibold text-slate-800">Application Submission Gateway</h5>
              <p className="text-xs text-slate-600 leading-relaxed">
                Proposal submission, milestone scheduling, and client review workflows are scheduled for full activation in <strong>Phase 5: Application Management</strong>.
              </p>
              <p className="text-xs text-slate-500">
                Ensure your academic credentials and verified enrollment badge are complete to maximize your proposal ranking when hiring opens!
              </p>
            </div>

            <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
              <Link to="/student/profile">
                <Button variant="outline" size="sm" onClick={() => setApplyModalProject(null)}>
                  View My Profile
                </Button>
              </Link>
              <Button
                variant="primary"
                size="sm"
                onClick={() => setApplyModalProject(null)}
              >
                Understood
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );

  if (user) {
    return (
      <DashboardLayout role={user.role} title="Marketplace">
        {content}
      </DashboardLayout>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col font-sans">
      <Navbar />
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {content}
      </main>
      <Footer />
    </div>
  );
}
