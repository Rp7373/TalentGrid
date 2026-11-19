import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import StatsCard from '../../components/common/StatsCard';
import ProjectCard from '../../components/projects/ProjectCard';
import useToast from '../../hooks/useToast';
import useAuth from '../../hooks/useAuth';
import { getStudentProfile } from '../../services/profile.service';
import { getRecommendedProjects, getMarketplaceProjects } from '../../services/project.service';

export default function StudentDashboard() {
  const { user: authUser } = useAuth();
  const { showToast } = useToast();
  const [selectedProject, setSelectedProject] = useState(null);
  const [profileData, setProfileData] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [recommendedProjects, setRecommendedProjects] = useState([]);
  const [recentProjects, setRecentProjects] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [profData, recData, recentData] = await Promise.all([
          getStudentProfile(),
          getRecommendedProjects().catch(() => ({ projects: [] })),
          getMarketplaceProjects({ limit: 3, sort: 'newest' }).catch(() => ({ projects: [] })),
        ]);

        setProfileData(profData.user);
        setCompletion(profData.completion);
        if (recData.projects) setRecommendedProjects(recData.projects);
        if (recentData.projects) setRecentProjects(recentData.projects);
      } catch {
        // Fallback to authUser if offline
      }
    }
    loadData();
  }, []);

  const sampleOpportunities = [
    {
      id: 'proj-1',
      title: 'Frontend Developer for EdTech Portal',
      client: 'Learnix Technologies',
      budget: '₹20,000',
      duration: '3 weeks',
      skills: ['React', 'Tailwind CSS', 'REST API'],
      applicants: 14,
      description: 'Design and build interactive quiz components and student dashboards with clean progress tracking.',
    },
    {
      id: 'proj-2',
      title: 'Full Stack Event Management Web App',
      client: 'InnovateTech Pvt. Ltd.',
      budget: '₹25,000',
      duration: '4 weeks',
      skills: ['React', 'Node.js', 'MongoDB', 'Express'],
      applicants: 25,
      description: 'Develop a university event booking portal with attendee ticketing and QR attendance scanning.',
    },
    {
      id: 'proj-3',
      title: 'AI Resume Screening Interface',
      client: 'ByteLabs AI',
      budget: '₹30,000',
      duration: '3 weeks',
      skills: ['Python', 'Machine Learning', 'React UI'],
      applicants: 18,
      description: 'Build responsive candidate evaluation views connecting to an NLP parsing pipeline endpoint.',
    },
  ];

  const recentApplications = [
    {
      id: 'app-1',
      project: 'E-Commerce Catalog Revamp',
      client: 'NexStore Retail',
      date: 'Nov 14, 2026',
      proposedBudget: '₹18,000',
      status: 'shortlisted',
    },
    {
      id: 'app-2',
      project: 'IoT Sensor Telemetry Dashboard',
      client: 'AcuSense Systems',
      date: 'Nov 10, 2026',
      proposedBudget: '₹32,000',
      status: 'under_review',
    },
    {
      id: 'app-3',
      project: 'Campus Library Reservation System',
      client: 'EduCore Innovations',
      date: 'Nov 02, 2026',
      proposedBudget: '₹15,000',
      status: 'accepted',
    },
  ];

  const statusBadges = {
    shortlisted: <Badge variant="primary" size="sm">Shortlisted</Badge>,
    under_review: <Badge variant="warning" size="sm">Under Review</Badge>,
    accepted: <Badge variant="success" size="sm">Accepted</Badge>,
  };

  const handleApplyClick = (project) => {
    setSelectedProject(project);
  };

  const handleConfirmApplication = (e) => {
    e.preventDefault();
    setSelectedProject(null);
    showToast({
      type: 'success',
      message: `Proposal submitted for "${selectedProject?.title}". Application submission connects to database in Phase 5.`,
    });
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

        {/* 2. Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Applications"
            value="12"
            description="3 under active review"
            icon="📑"
          />
          <StatsCard
            title="Active Projects"
            value="3"
            description="1 due next week"
            trend="+1 this month"
            trendType="positive"
            icon="💼"
          />
          <StatsCard
            title="Completed"
            value="2"
            description="With 5★ reviews"
            icon="✓"
          />
          <StatsCard
            title="Platform Rating"
            value="4.8"
            description="Out of 5.0 rating"
            icon="★"
          />
        </div>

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
            {(recommendedProjects.length > 0 ? recommendedProjects : sampleOpportunities).map((opp) => (
              <ProjectCard
                key={opp._id || opp.id}
                project={opp}
                onApply={handleApplyClick}
              />
            ))}
          </div>
        </div>

        {/* 4. Recently Published Marketplace Listings */}
        {recentProjects.length > 0 && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-800">Recently Published Opportunities</h2>
                <p className="text-xs text-slate-500">New projects recently published to the marketplace.</p>
              </div>
              <Link to="/projects" className="text-xs text-blue-600 hover:underline font-semibold">
                View All Opportunities →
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
            <span className="text-xs text-slate-500">Showing 3 of 12</span>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Project Title</th>
                    <th className="px-4 py-3">Client</th>
                    <th className="px-4 py-3">Applied Date</th>
                    <th className="px-4 py-3">Proposed Bid</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {recentApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-800">{app.project}</td>
                      <td className="px-4 py-3">{app.client}</td>
                      <td className="px-4 py-3 text-slate-500">{app.date}</td>
                      <td className="px-4 py-3 font-mono font-medium text-blue-600">{app.proposedBudget}</td>
                      <td className="px-4 py-3">{statusBadges[app.status]}</td>
                      <td className="px-4 py-3 text-right">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => showToast({ type: 'info', message: `Viewing proposal details for "${app.project}".` })}
                        >
                          View
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      {/* Proposal Submission Modal */}
      {selectedProject && (
        <Modal
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
          title={`Submit Proposal: ${selectedProject.title}`}
          description={`Submitting application to ${selectedProject.client}. Client budget: ${selectedProject.budget}`}
          footer={
            <div className="flex items-center gap-2">
              <Button variant="outline" size="sm" onClick={() => setSelectedProject(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleConfirmApplication}>
                Submit Proposal
              </Button>
            </div>
          }
        >
          <form onSubmit={handleConfirmApplication} className="space-y-3 py-1 text-xs">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Proposed Timeline <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                defaultValue={selectedProject.duration}
                className="w-full rounded-md border border-slate-300 p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Your Proposal Bid (INR) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                defaultValue={selectedProject.budget}
                className="w-full rounded-md border border-slate-300 p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Cover Note & Deliverable Scope <span className="text-red-500">*</span>
              </label>
              <textarea
                rows={4}
                required
                placeholder="Describe your relevant coursework and portfolio experience..."
                defaultValue="I have practical experience building React single-page applications with Tailwind CSS and Express REST APIs. I can deliver this scope within the agreed deadline."
                className="w-full rounded-md border border-slate-300 p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              *Enforcing single-application rule: Once submitted, proposal terms cannot be duplicated.
            </p>
          </form>
        </Modal>
      )}
    </DashboardLayout>
  );
}
