import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import ProjectCard from '../../components/projects/ProjectCard';
import useAuth from '../../hooks/useAuth';
import { getStudentProfile } from '../../services/profile.service';
import { getRecommendedProjects, getMarketplaceProjects } from '../../services/project.service';
import { getMyApplications } from '../../services/application.service';
import { getEngagements } from '../../services/engagement.service';
import { formatCurrency } from '../../utils';

export default function StudentDashboard() {
  const navigate = useNavigate();
  const { user: authUser } = useAuth();
  const [profileData, setProfileData] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [recommendedProjects, setRecommendedProjects] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);
  const [appCounts, setAppCounts] = useState({
    total: 0,
    pending: 0,
    shortlisted: 0,
    accepted: 0,
  });
  const [myApplications, setMyApplications] = useState([]);
  const [activeEngagements, setActiveEngagements] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [profData, recData, recentData, myAppsData, engData] = await Promise.all([
          getStudentProfile(),
          getRecommendedProjects().catch(() => ({ data: [] })),
          getMarketplaceProjects({ limit: 3, sort: 'newest' }).catch(() => ({ data: [] })),
          getMyApplications({ limit: 5 }).catch(() => ({ counts: {}, data: [] })),
          getEngagements({ status: 'Active' }).catch(() => ({ data: [] })),
        ]);

        setProfileData(profData.user);
        setCompletion(profData.completion);
        if (recData.data || recData.projects) setRecommendedProjects(recData.data || recData.projects);
        if (recentData.projects || recentData.data) setRecentProjects(recentData.projects || recentData.data);
        if (myAppsData.counts) setAppCounts(myAppsData.counts);
        if (myAppsData.data) setMyApplications(myAppsData.data);
        const engList = Array.isArray(engData.data) ? engData.data : (engData.data?.engagements || []);
        setActiveEngagements(engList);
      } catch {
        // Fallback to authUser if offline
      }
    }
    loadData();
  }, []);

  const handleApplyClick = (project) => {
    const pId = project?._id || project?.id;
    if (pId) {
      navigate(`/projects/${pId}/apply`);
    }
  };

  const statusBadges = {
    Pending: <Badge variant="warning" size="sm">Pending</Badge>,
    Shortlisted: <Badge variant="primary" size="sm">Shortlisted</Badge>,
    Accepted: <Badge variant="success" size="sm">Accepted</Badge>,
    Rejected: <Badge variant="danger" size="sm">Rejected</Badge>,
    Withdrawn: <Badge variant="secondary" size="sm">Withdrawn</Badge>,
  };

  const currentUser = profileData || authUser;
  const isVerified = currentUser?.studentProfile?.isVerified || currentUser?.studentProfile?.verificationStatus === 'Approved';
  const verificationStatus = currentUser?.studentProfile?.verificationStatus || 'Not Submitted';
  const completionPercentage = completion?.percentage ?? (isVerified ? 90 : 70);

  return (
    <DashboardLayout
      role="student"
      userName={currentUser?.name || 'Student'}
      userSubtitle={`${currentUser?.studentProfile?.programme || 'Student Candidate'} • ${currentUser?.studentProfile?.university || 'Academic Institution'}`}
    >
      <div className="space-y-6">
        {/* 1. Welcome Section with Live Profile and Verification Status */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                Welcome back, {currentUser?.name?.split(' ')[0] || 'Student'}!
              </h1>
              {isVerified ? (
                <Badge variant="success" size="sm" dot>
                  Verified Student
                </Badge>
              ) : verificationStatus === 'Pending' ? (
                <Badge variant="warning" size="sm" dot>
                  Verification Pending
                </Badge>
              ) : verificationStatus === 'Rejected' ? (
                <Badge variant="danger" size="sm">
                  Verification Rejected
                </Badge>
              ) : (
                <Badge variant="secondary" size="sm">
                  Unverified
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
              {isVerified
                ? `${currentUser?.studentProfile?.university || 'Your university'} has verified your academic enrollment. Your verified badge is displayed on every project proposal you submit.`
                : 'Complete your profile and submit a verification request to certify your university credentials for clients.'}
            </p>
            <div className="flex items-center gap-2 pt-2">
              <Link to="/student/profile">
                <Button variant="outline" size="sm">View Profile</Button>
              </Link>
              <Link to="/student/profile/edit">
                <Button variant="outline" size="sm">Edit Profile</Button>
              </Link>
              <Link to="/student/verification">
                <Button variant="primary" size="sm">
                  {isVerified ? 'Verification Details' : 'Request Verification'}
                </Button>
              </Link>
            </div>
          </div>

          {/* Profile Strength Bar */}
          <div className="bg-slate-50 rounded-md p-3 border border-slate-200 min-w-[220px] space-y-1.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-600 font-medium">Profile Strength</span>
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
                : 'Your student profile is thoroughly completed!'}
            </p>
          </div>
        </div>

        {/* 2. Live Database-Backed Application Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Applications"
            value={appCounts.total.toString()}
            description="Submitted proposals"
            icon="📑"
          />
          <StatsCard
            title="Pending Review"
            value={appCounts.pending.toString()}
            description="Awaiting client decision"
            icon="⏳"
          />
          <StatsCard
            title="Shortlisted"
            value={appCounts.shortlisted.toString()}
            description="Shortlisted by clients"
            icon="★"
          />
          <StatsCard
            title="Accepted"
            value={appCounts.accepted.toString()}
            description="Ready for engagement"
            icon="✓"
          />
        </div>

        {/* Active Collaboration Workspaces (Phase 6) */}
        {activeEngagements.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-800">Active Project Workspaces</h2>
                <p className="text-xs text-slate-500">Collaborate with clients, track milestones, and submit deliverables.</p>
              </div>
              <Link to="/engagements" className="text-xs text-blue-600 hover:underline font-semibold">
                View All Engagements →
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
                    Client: <strong className="text-slate-700">{eng.business?.businessProfile?.companyName || eng.business?.name || 'Organization'}</strong>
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
                    <Button variant="outline" size="sm" className="w-full text-xs">
                      Enter Workspace →
                    </Button>
                  </Link>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 3. Recommended Opportunities */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Recommended Projects for You</h2>
              <p className="text-xs text-slate-500">
                Opportunities matching your verified skills{' '}
                {currentUser?.studentProfile?.skills?.length > 0 &&
                  `(${currentUser.studentProfile.skills.slice(0, 3).join(', ')})`}
              </p>
            </div>
            <Link to="/projects">
              <Button variant="outline" size="sm">
                Browse Marketplace →
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {recommendedProjects.length > 0 ? (
              recommendedProjects.map((opp) => (
                <ProjectCard
                  key={opp._id}
                  project={opp}
                  onApply={handleApplyClick}
                />
              ))
            ) : (
              <div className="col-span-3 p-6 bg-white rounded-lg border border-slate-200 text-center text-xs text-slate-500">
                Add technical skills in your profile to receive automated skill-based project recommendations.
              </div>
            )}
          </div>
        </div>

        {/* 4. Recently Published Marketplace Listings */}
        {recentProjects.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-800">Recent Marketplace Listings</h2>
                <p className="text-xs text-slate-500">New projects seeking talent.</p>
              </div>
              <Link to="/projects" className="text-xs text-blue-600 hover:underline font-semibold">
                View All Projects →
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recentProjects.map((proj) => (
                <ProjectCard
                  key={proj._id}
                  project={proj}
                  onApply={handleApplyClick}
                />
              ))}
            </div>
          </div>
        )}

        {/* 5. Recent Activity & Applications Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Recent Applications</h2>
              <p className="text-xs text-slate-500">Status of your submitted project proposals.</p>
            </div>
            <Link to="/student/applications" className="text-xs text-blue-600 hover:underline font-semibold">
              Manage All Applications ({appCounts.total}) →
            </Link>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Project Title</th>
                    <th className="px-4 py-3">Client / Organization</th>
                    <th className="px-4 py-3">Applied Date</th>
                    <th className="px-4 py-3">Proposed Bid</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {myApplications.length > 0 ? (
                    myApplications.map((app) => (
                      <tr key={app._id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {app.project?.title || 'Project'}
                        </td>
                        <td className="px-4 py-3">
                          {app.project?.companyName || app.business?.businessProfile?.companyName || app.business?.name || 'Company'}
                        </td>
                        <td className="px-4 py-3 text-slate-500">
                          {new Date(app.submittedAt).toLocaleDateString()}
                        </td>
                        <td className="px-4 py-3 font-mono font-medium text-blue-600">
                          {formatCurrency(app.proposedBudget)}
                        </td>
                        <td className="px-4 py-3">{statusBadges[app.status] || app.status}</td>
                        <td className="px-4 py-3 text-right">
                          <Link to={`/applications/${app._id}`}>
                            <Button variant="ghost" size="sm">
                              View
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan={6} className="px-4 py-8 text-center text-slate-400">
                        No applications submitted yet. Browse the marketplace to apply to open projects!
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
