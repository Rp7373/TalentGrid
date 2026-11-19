import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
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
    },
  ];

  const handleCreateProject = (e) => {
    e.preventDefault();
    setPostModalOpen(false);
    showToast({
      type: 'success',
      message: 'Project published in UI demonstration mode! MongoDB persistence scheduled for Phase 4.',
    });
  };

  const handleApplicantDecision = (name, action) => {
    showToast({
      type: 'info',
      message: `Applicant "${name}" marked as ${action}. Applicant lifecycle connects in Phase 5.`,
    });
  };

  return (
    <DashboardLayout
      role="business"
      userName="Vikram Sharma"
      userSubtitle="InnovateTech Pvt. Ltd. • Business Client"
      userInitials="VS"
    >
      <div className="space-y-8">
        {/* Business Overview Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-line">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-primary">
                Organization Dashboard
              </h1>
              <Badge variant="primary" size="sm">
                Verified Business
              </Badge>
            </div>
            <p className="text-xs text-secondary-light mt-1">
              InnovateTech Pvt. Ltd. • Manage projects, review proposals and track team collaborations.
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

        {/* Business Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Projects
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">8</div>
            <div className="text-xs text-secondary-light mt-1">3 currently open</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Applicants
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-accent mt-1">27</div>
            <div className="text-xs text-emerald-600 mt-1 font-medium">9 verified students</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Active Contracts
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">2</div>
            <div className="text-xs text-secondary-light mt-1">In collaboration workspace</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Hiring Rate
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">94%</div>
            <div className="text-xs text-secondary-light mt-1">Fast candidate selection</div>
          </Card>
        </div>

        {/* Published Projects Table */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-primary">Published Project Listings</h2>
              <p className="text-xs text-secondary-light">
                Manage your open scopes and inspect candidate submissions.
              </p>
            </div>
            <span className="text-xs text-slate-400">3 of 8 active listings</span>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-subtle border-b border-line text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Project Title</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3">Applicants</th>
                    <th className="px-4 py-3">Budget</th>
                    <th className="px-4 py-3">Target Deadline</th>
                    <th className="px-4 py-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-secondary">
                  {publishedProjects.map((proj) => (
                    <tr key={proj.id} className="hover:bg-surface-subtle/60 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-primary">{proj.title}</td>
                      <td className="px-4 py-3.5">
                        {proj.status === 'open' ? (
                          <Badge variant="success" size="sm">Open for Proposals</Badge>
                        ) : (
                          <Badge variant="accent" size="sm">In Collaboration</Badge>
                        )}
                      </td>
                      <td className="px-4 py-3.5 font-semibold text-accent">{proj.applicants} Candidates</td>
                      <td className="px-4 py-3.5 font-mono text-primary">{proj.budget}</td>
                      <td className="px-4 py-3.5 text-slate-500">{proj.deadline}</td>
                      <td className="px-4 py-3.5 text-right">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => showToast({ type: 'info', message: 'Applicant review pipeline connects in Phase 5.' })}
                        >
                          Review Applicants
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>

        {/* Recent Applicants Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-primary">Recent Candidates for Review</h2>
              <p className="text-xs text-secondary-light">
                Candidates who submitted proposals for your project listings.
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recentApplicants.map((cand) => (
              <Card key={cand.id} padding="md" className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between">
                    <div>
                      <h4 className="text-sm font-bold text-primary">{cand.name}</h4>
                      <p className="text-[11px] text-slate-500">{cand.institution}</p>
                    </div>
                    {cand.verified ? (
                      <Badge variant="success" size="sm" dot>Verified</Badge>
                    ) : (
                      <Badge variant="outline" size="sm">Independent</Badge>
                    )}
                  </div>

                  <div className="mt-3 p-2.5 rounded-lg bg-surface-subtle text-xs space-y-1">
                    <p className="text-[11px] text-slate-500">Target Project:</p>
                    <p className="font-semibold text-primary truncate">{cand.project}</p>
                    <div className="flex justify-between pt-1">
                      <span className="text-slate-500">Offer: <strong className="text-primary">{cand.proposed}</strong></span>
                      <span className="text-amber-600 font-bold">{cand.rating}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-line flex items-center justify-between gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-xs"
                    onClick={() => handleApplicantDecision(cand.name, 'Shortlisted')}
                  >
                    Shortlist
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="flex-1 text-xs"
                    onClick={() => handleApplicantDecision(cand.name, 'Selected for Collaboration')}
                  >
                    Select
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Post Project Modal */}
      <Modal
        isOpen={postModalOpen}
        onClose={() => setPostModalOpen(false)}
        title="Post a New Project Opportunity"
        description="Publish a defined scope, required skills and budget for talent discovery."
        footer={
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={() => setPostModalOpen(false)}>
              Cancel
            </Button>
            <Button variant="primary" size="sm" onClick={handleCreateProject}>
              Publish Project Listing
            </Button>
          </div>
        }
      >
        <form className="space-y-3 py-2 text-xs" onSubmit={handleCreateProject}>
          <div>
            <label className="font-semibold text-secondary block mb-1">Project Title</label>
            <input
              type="text"
              placeholder="e.g. Build University Event Management Web App"
              defaultValue="Mobile-Friendly Inventory Dashboard"
              className="w-full rounded-lg border border-line p-2 text-xs"
            />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-semibold text-secondary block mb-1">Budget (INR)</label>
              <input
                type="text"
                placeholder="₹25,000"
                defaultValue="₹30,000"
                className="w-full rounded-lg border border-line p-2 text-xs"
              />
            </div>
            <div>
              <label className="font-semibold text-secondary block mb-1">Duration</label>
              <input
                type="text"
                placeholder="4 Weeks"
                defaultValue="3 Weeks"
                className="w-full rounded-lg border border-line p-2 text-xs"
              />
            </div>
          </div>
          <div>
            <label className="font-semibold text-secondary block mb-1">Required Skills (Comma separated)</label>
            <input
              type="text"
              placeholder="React, Node.js, Tailwind CSS"
              defaultValue="React, Tailwind CSS, REST API"
              className="w-full rounded-lg border border-line p-2 text-xs"
            />
          </div>
          <div>
            <label className="font-semibold text-secondary block mb-1">Project Description & Scope</label>
            <textarea
              rows={3}
              placeholder="Detail deliverables and responsibilities..."
              defaultValue="Seeking a talented student or freelancer to create an inventory tracking web view with responsive charts and search filters."
              className="w-full rounded-lg border border-line p-2 text-xs"
            />
          </div>
          <p className="text-[11px] text-slate-500 italic">
            *In Phase 1, project publication models frontend form interactions. Real persistence is scheduled for Phase 4.
          </p>
        </form>
      </Modal>
    </DashboardLayout>
  );
}
