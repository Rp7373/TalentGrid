import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import StatsCard from '../../components/common/StatsCard';
import ApplicationCard from '../../components/applications/ApplicationCard';
import useToast from '../../hooks/useToast';

export default function BusinessDashboard() {
  const { showToast } = useToast();
  const [postModalOpen, setPostModalOpen] = useState(false);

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

  const handleCreateProject = (e) => {
    e.preventDefault();
    setPostModalOpen(false);
    showToast({
      type: 'success',
      message: 'Project posted in UI demonstration mode! MongoDB persistence scheduled for Phase 4.',
    });
  };

  const handleApplicantDecision = (applicant, action) => {
    showToast({
      type: 'info',
      message: `Applicant "${applicant.name}" marked as ${action}. Applicant lifecycle connects in Phase 5.`,
    });
  };

  return (
    <DashboardLayout
      role="business"
      userName="Vikram Sharma"
      userSubtitle="InnovateTech Pvt. Ltd. • Business Client"
    >
      <div className="space-y-6">
        {/* 1. Welcome & Actions Header */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                InnovateTech Portal
              </h1>
              <Badge variant="secondary" size="sm">
                Verified Business
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Publish project requirements, evaluate university talent proposals, and collaborate with developers.
            </p>
          </div>

          <Button
            variant="primary"
            size="md"
            onClick={() => setPostModalOpen(true)}
            leftIcon={
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4" />
              </svg>
            }
          >
            Post New Project
          </Button>
        </div>

        {/* 2. Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Projects"
            value="8"
            description="3 currently open"
            icon="💼"
          />
          <StatsCard
            title="Total Applicants"
            value="27"
            description="9 verified students"
            trend="+5 new this week"
            trendType="positive"
            icon="📥"
          />
          <StatsCard
            title="Active Contracts"
            value="2"
            description="In milestone delivery"
            icon="⚡"
          />
          <StatsCard
            title="Selection Rate"
            value="94%"
            description="Fast candidate review"
            icon="✓"
          />
        </div>

        {/* 3. Published Projects Table */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Published Project Listings</h2>
              <p className="text-xs text-slate-500">Track application counts and deadlines.</p>
            </div>
            <span className="text-xs text-slate-500">Showing 3 of 8 active</span>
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
                  {publishedProjects.map((proj) => (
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
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => showToast({ type: 'info', message: 'Applicant review pipeline connects in Phase 5.' })}
                        >
                          Review ({proj.applicants})
                        </Button>
                      </td>
                    </tr>
                  ))}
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

      {/* Post Project Modal */}
      <Modal
        isOpen={postModalOpen}
        onClose={() => setPostModalOpen(false)}
        title="Post a New Project Opportunity"
        description="Specify required skills, timeline, and budget in INR for talent discovery."
        footer={
          <div className="flex items-center gap-2">
            <Button variant="outline" size="sm" onClick={() => setPostModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateProject}>
              Publish Project
            </Button>
          </div>
        }
      >
        <form className="space-y-3 py-1 text-xs" onSubmit={handleCreateProject}>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Project Title <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="e.g. University Event Registration Web App"
              defaultValue="Mobile-Friendly Inventory Dashboard"
              className="w-full rounded-md border border-slate-300 p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Budget (INR) <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="₹25,000"
                defaultValue="₹30,000"
                className="w-full rounded-md border border-slate-300 p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
            <div>
              <label className="font-semibold text-slate-700 block mb-1">
                Estimated Duration <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                required
                placeholder="4 Weeks"
                defaultValue="3 Weeks"
                className="w-full rounded-md border border-slate-300 p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
              />
            </div>
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Required Skills (Comma separated) <span className="text-red-500">*</span>
            </label>
            <input
              type="text"
              required
              placeholder="React, Node.js, Tailwind CSS"
              defaultValue="React, Tailwind CSS, REST API"
              className="w-full rounded-md border border-slate-300 p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>
          <div>
            <label className="font-semibold text-slate-700 block mb-1">
              Project Scope & Description <span className="text-red-500">*</span>
            </label>
            <textarea
              rows={3}
              required
              placeholder="Detail key deliverables and expectations..."
              defaultValue="Seeking a talented student or freelancer to create an inventory tracking web view with responsive charts and search filters."
              className="w-full rounded-md border border-slate-300 p-2 text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
          </div>
          <p className="text-[11px] text-slate-500">
            *Phase 1 models frontend interactions; backend persistence connects in Phase 4.
          </p>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
