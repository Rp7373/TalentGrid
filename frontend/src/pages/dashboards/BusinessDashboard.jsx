import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import useAuth from '../../hooks/useAuth';
import { getBusinessProfile } from '../../services/profile.service';
import { getMyProjects } from '../../services/project.service';
import { getBusinessApplications } from '../../services/application.service';
import { getEngagements } from '../../services/engagement.service';
import { formatCurrency, formatBudgetRange } from '../../utils';

export default function BusinessDashboard() {
  const { user: authUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [projectCounts, setProjectCounts] = useState({
    total: 0,
    open: 0,
    draft: 0,
    closed: 0,
  });
  const [liveProjects, setLiveProjects] = useState([]);
  const [appCounts, setAppCounts] = useState({
    total: 0,
    pending: 0,
    shortlisted: 0,
    accepted: 0,
  });
  const [recentApplications, setRecentApplications] = useState([]);
  const [activeEngagements, setActiveEngagements] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [pProfile, pProjects, pApps, pEng] = await Promise.all([
          getBusinessProfile(),
          getMyProjects({ limit: 5 }).catch(() => ({ counts: {}, data: [] })),
          getBusinessApplications({ limit: 4 }).catch(() => ({ counts: {}, data: [] })),
          getEngagements({ status: 'Active' }).catch(() => ({ data: [] })),
        ]);

        setProfileData(pProfile.user);
        setCompletion(pProfile.completion);
        if (pProjects.counts) setProjectCounts(pProjects.counts);
        if (pProjects.data) setLiveProjects(pProjects.data);
        if (pApps.counts) setAppCounts(pApps.counts);
        if (pApps.data) setRecentApplications(pApps.data);
        const engList = Array.isArray(pEng.data) ? pEng.data : (pEng.data?.engagements || []);
        setActiveEngagements(engList);
      } catch {
        // Fallback gracefully
      }
    }
    loadData();
  }, []);

  const currentUser = profileData || authUser;
  const bp = currentUser?.businessProfile || {};
  const completionPercentage = completion?.percentage ?? 75;

  const statusVariant = {
    Pending: 'warning',
    Shortlisted: 'primary',
    Accepted: 'success',
    Rejected: 'danger',
    Withdrawn: 'secondary',
  };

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
              <Link to="/business/applications">
                <Button variant="outline" size="md">
                  Review Proposals ({appCounts.total})
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 2. Live Database-Backed Application & Project Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Applications"
            value={appCounts.total.toString()}
            description="Proposals received"
            icon="📥"
          />
          <StatsCard
            title="Pending Review"
            value={appCounts.pending.toString()}
            description="Awaiting business action"
            icon="⏳"
          />
          <StatsCard
            title="Shortlisted"
            value={appCounts.shortlisted.toString()}
            description="Top candidates"
            icon="★"
          />
          <StatsCard
            title="Accepted Candidates"
            value={appCounts.accepted.toString()}
            description="Selected for projects"
            icon="✓"
          />
        </div>

        {/* Active Collaboration Workspaces (Phase 6) */}
        {activeEngagements.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-800">Active Collaboration Workspaces</h2>
                <p className="text-xs text-slate-500">Track delivery milestones, review submitted deliverables, and manage contractor tasks.</p>
              </div>
              <Link to="/engagements" className="text-xs text-blue-600 hover:underline font-semibold">
                Manage All Workspaces ({activeEngagements.length}) →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeEngagements.map((eng) => (
                <div key={eng._id} className="bg-white p-4 rounded-lg border border-slate-200 shadow-sm space-y-3 hover:border-blue-300 transition-all">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-800 line-clamp-1">{eng.title}</h3>
                    <Badge variant="primary" size="sm">Active</Badge>
                  </div>
                  <div className="text-xs text-slate-500">
                    Student: <strong className="text-slate-700">{eng.student?.name || 'Assigned Student'}</strong>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[11px] font-semibold text-slate-600">
                      <span>Progress</span>
                      <span>{eng.completionPercentage || 0}%</span>
                    </div>
                    <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-600 rounded-full" style={{ width: `${eng.completionPercentage || 0}%` }} />
                    </div>
                  </div>
                  <Link to={`/workspace/${eng._id}`} className="block">
                    <Button variant="primary" size="sm" className="w-full text-xs">
                      Open Workspace →
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Published Projects Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Recent Project Listings</h2>
              <p className="text-xs text-slate-500">Track applicant counts and review candidates.</p>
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
                          <Link to={`/projects/${proj._id}`} className="hover:text-blue-600 line-clamp-1">
                            {proj.title}
                          </Link>
                          <span className="text-[11px] text-slate-400 block mt-0.5">
                            {proj.workMode} • {proj.category}
                          </span>
                        </td>
                        <td className="px-4 py-3 whitespace-nowrap">
                          {proj.status === 'Open' ? (
                            <Badge variant="success" size="sm">Open</Badge>
                          ) : proj.status === 'Draft' ? (
                            <Badge variant="secondary" size="sm">Draft</Badge>
                          ) : (
                            <Badge variant="warning" size="sm">{proj.status}</Badge>
                          )}
                        </td>
                        <td className="px-4 py-3 font-bold text-blue-600 whitespace-nowrap">
                          <Link to={`/business/projects/${proj._id}/applicants`} className="hover:underline">
                            {proj.applicantsCount || 0} candidate(s)
                          </Link>
                        </td>
                        <td className="px-4 py-3 font-mono font-medium text-slate-800 whitespace-nowrap">
                          {formatBudgetRange(proj.minBudget, proj.maxBudget)}
                        </td>
                        <td className="px-4 py-3 text-slate-500 whitespace-nowrap">
                          {new Date(proj.applicationDeadline).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 text-right space-x-1 whitespace-nowrap">
                          <Link to={`/business/projects/${proj._id}/applicants`}>
                            <Button variant="outline" size="sm" className="text-blue-600 border-blue-200">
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
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        No projects created yet. Click &quot;Post a Project&quot; to publish your first opportunity!
                      </td>
                    </tr>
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
              <h2 className="text-base font-bold text-slate-800">Recent Candidate Proposals</h2>
              <p className="text-xs text-slate-500">Latest proposals awaiting your review.</p>
            </div>
            <Link to="/business/applications" className="text-xs text-blue-600 hover:underline font-semibold">
              Manage All Applications ({appCounts.total}) →
            </Link>
          </div>

          {recentApplications.length === 0 ? (
            <Card padding="lg" className="text-center py-8 text-slate-500 text-sm">
              No student proposals received yet. Once students apply to your open projects, they will appear here.
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {recentApplications.map((app) => {
                const student = app.student || {};
                const profile = student.studentProfile || {};
                const project = app.project || {};

                return (
                  <Card key={app._id} padding="md" className="border-slate-200 hover:border-slate-300 transition-shadow">
                    <div className="flex items-start justify-between">
                      <div>
                        <h4 className="text-sm font-bold text-slate-800">{student.name}</h4>
                        <p className="text-xs text-slate-500">{profile.university || 'Independent Candidate'}</p>
                      </div>
                      <div className="flex items-center gap-1.5">
                        {profile.isVerified ? (
                          <Badge variant="success" size="sm" dot>Verified</Badge>
                        ) : (
                          <Badge variant="secondary" size="sm">Independent</Badge>
                        )}
                        <Badge variant={statusVariant[app.status] || 'secondary'} size="sm">
                          {app.status}
                        </Badge>
                      </div>
                    </div>

                    <div className="mt-3 p-2.5 rounded-md bg-slate-50 border border-slate-100 text-xs space-y-1">
                      <p className="text-[11px] text-slate-400 font-medium">Applied Project:</p>
                      <p className="font-semibold text-slate-800 truncate">{project.title || 'Project'}</p>
                      <div className="flex justify-between items-center pt-1">
                        <span className="text-slate-500">
                          Proposed Bid: <strong className="text-blue-600 font-mono">{formatCurrency(app.proposedBudget)}</strong>
                        </span>
                        <span className="text-slate-500">Duration: <strong>{app.estimatedDuration}</strong></span>
                      </div>
                      <p className="text-[10px] text-slate-400 pt-0.5">
                        Submitted {new Date(app.submittedAt).toLocaleDateString()}
                      </p>
                    </div>

                    <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-end gap-2">
                      <Link to={`/applications/${app._id}`}>
                        <Button variant="outline" size="sm" className="text-xs">
                          Review Proposal →
                        </Button>
                      </Link>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
