import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import ApplicationCard from '../../components/applications/ApplicationCard';
import useToast from '../../hooks/useToast';
import useAuth from '../../hooks/useAuth';
import { getBusinessProfile } from '../../services/profile.service';
import { getMyProjects } from '../../services/project.service';

export default function BusinessDashboard() {
  const { user: authUser } = useAuth();
  const { showToast } = useToast();
  const [profileData, setProfileData] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [projectCounts, setProjectCounts] = useState({
    total: 0,
    open: 0,
    draft: 0,
    closed: 0,
  });
  const [liveProjects, setLiveProjects] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [pProfile, pProjects] = await Promise.all([
          getBusinessProfile(),
          getMyProjects({ limit: 5 }).catch(() => ({ counts: {}, projects: [] })),
        ]);

        setProfileData(pProfile.user);
        setCompletion(pProfile.completion);
        if (pProjects.counts) setProjectCounts(pProjects.counts);
        if (pProjects.projects) setLiveProjects(pProjects.projects);
      } catch {
        // Fallback gracefully
      }
    }
    loadData();
  }, []);

  const publishedProjects = [
    {
      id: 'biz-p1',
      title: 'Build University Event Management Web App',
      status: 'open',
      applicants: 25,
      budget: '₹25,000',
      deadline: 'Dec 15, 2026',
    },
    {
      id: 'biz-p2',
      title: 'Customer Analytics Dashboard UI',
      status: 'in_progress',
      applicants: 16,
      budget: '₹35,000',
      deadline: 'Dec 22, 2026',
    },
    {
      id: 'biz-p3',
      title: 'Mobile-Responsive Payment Portal',
      status: 'open',
      applicants: 8,
      budget: '₹18,000',
      deadline: 'Jan 05, 2027',
    },
  ];

  const recentApplicants = [
    {
      id: 'cand-1',
      name: 'Ananya Patel',
      verified: true,
      institution: 'Lovely Professional University',
      project: 'Build University Event Management Web App',
      proposed: '₹25,000',
      appliedAt: '2 hours ago',
      rating: '4.8 ★',
      status: 'pending',
    },
    {
      id: 'cand-2',
      name: 'Rohan Verma',
      verified: true,
      institution: 'Delhi Technological University',
      project: 'Customer Analytics Dashboard UI',
      proposed: '₹32,000',
      appliedAt: 'Yesterday',
      rating: '4.9 ★',
      status: 'pending',
    },
    {
      id: 'cand-3',
      name: 'Pooja Iyer',
      verified: false,
      institution: 'Independent Professional',
      project: 'Mobile-Responsive Payment Portal',
      proposed: '₹18,000',
      appliedAt: '2 days ago',
      rating: '4.6 ★',
      status: 'pending',
    },
  ];

  const handleApplicantDecision = (applicant, action) => {
    showToast({
      type: 'info',
      message: `Applicant "${applicant.name}" marked as ${action}. Applicant lifecycle connects in Phase 5.`,
    });
  };

  const currentUser = profileData || authUser;
  const bp = currentUser?.businessProfile || {};
  const completionPercentage = completion?.percentage ?? 75;

  return (
    <DashboardLayout
      role="business"
      userName={currentUser?.name || 'Business Client'}
      userSubtitle={`${bp.companyName || 'Organization'} • Business Employer`}
    >
      <div className="space-y-6">
        {/* 1. Welcome & Actions Header with Profile Completion */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                {bp.companyName || 'Business Portal'}
              </h1>
              <Badge variant="primary" size="sm">
                {bp.industry || 'Employer'}
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
              Representative: {currentUser?.name || 'Contact Officer'} • Publish project requirements, evaluate university talent proposals, and collaborate with developers.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <Link to="/business/profile">
                <Button variant="outline" size="sm">View Organization Profile</Button>
              </Link>
              <Link to="/business/profile/edit">
                <Button variant="outline" size="sm">Edit Profile</Button>
              </Link>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-4">
            {/* Profile Completion Indicator */}
            <div className="bg-slate-50 rounded-md p-3 border border-slate-200 min-w-[200px] space-y-1.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 font-medium">Profile Score</span>
                <span className="font-bold text-blue-600">{completionPercentage}% Complete</span>
              </div>
              <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                <div
                  className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${completionPercentage}%` }}
                />
              </div>
              <p className="text-[11px] text-slate-500">
                {completion?.missingFields?.length > 0
                  ? `Missing: ${completion.missingFields[0]}`
                  : 'Organization profile completed!'}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-2">
              <Link to="/business/projects/create">
                <Button
                  variant="primary"
                  size="md"
                  leftIcon={
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
                    </svg>
                  }
                >
                  Post a Project
                </Button>
              </Link>
              <Link to="/business/projects">
                <Button variant="outline" size="md">
                  Manage Projects
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Projects"
            value={projectCounts.total.toString()}
            description="All created listings"
            icon="💼"
          />
          <StatsCard
            title="Open Projects"
            value={projectCounts.open.toString()}
            description="Active in marketplace"
            icon="🌐"
          />
          <StatsCard
            title="Draft Projects"
            value={projectCounts.draft.toString()}
            description="Unpublished drafts"
            icon="📝"
          />
          <StatsCard
            title="Closed Projects"
            value={projectCounts.closed.toString()}
            description="Completed / Closed"
            icon="🔒"
          />
        </div>

        {/* 3. Published Projects Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Recent Project Listings</h2>
              <p className="text-xs text-slate-500">Track application counts and deadlines.</p>
            </div>
            <Link to="/business/projects" className="text-xs text-blue-600 hover:underline font-semibold">
              Manage All Projects ({projectCounts.total}) →
            </Link>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Project Title</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Applicants</th>
                    <th className="px-4 py-3">Budget</th>
                    <th className="px-4 py-3">Target Deadline</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {liveProjects.length > 0 ? (
                    liveProjects.map((proj) => (
                      <tr key={proj._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          <Link to={`/projects/${proj._id}`} className="hover:text-blue-600">
                            {proj.title}
                          </Link>
                          <span className="text-[10px] text-slate-400 block mt-0.5">{proj.category}</span>
                        </td>
                        <td className="px-4 py-3">
                          <Badge
                            variant={
                              proj.status === 'Open'
                                ? 'success'
                                : proj.status === 'Draft'
                                ? 'secondary'
                                : proj.status === 'Closed'
                                ? 'warning'
                                : 'primary'
                            }
                            size="sm"
                          >
                            {proj.status}
                          </Badge>
                        </td>
                        <td className="px-4 py-3 font-semibold text-blue-600">
                          {proj.applicantsCount || 0} Candidates
                        </td>
                        <td className="px-4 py-3 font-mono font-medium text-slate-800">
                          ₹{proj.minBudget?.toLocaleString('en-IN')} – ₹{proj.maxBudget?.toLocaleString('en-IN')}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {new Date(proj.applicationDeadline).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right space-x-1">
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
                        </td>
                      </tr>
                    ))
                  ) : (
                    publishedProjects.map((proj) => (
                      <tr key={proj.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-800">{proj.title}</td>
                        <td className="px-4 py-3">
                          {proj.status === 'open' ? (
                            <Badge variant="success" size="sm">Open</Badge>
                          ) : (
                            <Badge variant="primary" size="sm">In Progress</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 font-semibold text-blue-600">{proj.applicants} Candidates</td>
                        <td className="px-4 py-3 font-mono font-medium text-slate-800">{proj.budget}</td>
                        <td className="px-4 py-3 text-slate-500">{proj.deadline}</td>
                        <td className="px-4 py-3 text-right">
                          <Link to="/business/projects">
                            <Button variant="outline" size="sm">
                              Manage
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* 4. Candidate Applications Section */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Recent Candidate Applications</h2>
              <p className="text-xs text-slate-500">Candidates awaiting proposal review.</p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recentApplicants.map((cand) => (
              <ApplicationCard
                key={cand.id}
                application={cand}
                onShortlist={(app) => handleApplicantDecision(app, 'Shortlisted')}
                onSelect={(app) => handleApplicantDecision(app, 'Selected for Collaboration')}
              />
            ))}
          </div>
        </div>
      </div>
    </DashboardLayout>
  );
}
