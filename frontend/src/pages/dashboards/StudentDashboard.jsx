import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import Modal from '../../components/common/Modal';
import useToast from '../../hooks/useToast';

export default function StudentDashboard() {
  const { showToast } = useToast();
  const [selectedProject, setSelectedProject] = useState(null);

  const sampleOpportunities = [
    {
      id: 'proj-1',
      title: 'Frontend Developer for EdTech Platform',
      client: 'Learnix Technologies',
      budget: '₹20,000',
      duration: '3 weeks',
      skills: ['React', 'Tailwind CSS', 'REST API'],
      applicants: 14,
      description: 'Design and build interactive quiz components and student dashboards with real-time score tracking.',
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
      title: 'AI-Based Resume Screening Tool (MVP)',
      client: 'ByteLabs AI',
      budget: '₹30,000',
      duration: '3 weeks',
      skills: ['Python', 'Machine Learning', 'React UI'],
      applicants: 18,
      description: 'Build responsive candidate evaluation views connecting to an NLP parsing pipeline.',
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
    shortlisted: <Badge variant="accent" size="sm">Shortlisted</Badge>,
    under_review: <Badge variant="warning" size="sm">Under Review</Badge>,
    accepted: <Badge variant="success" size="sm">Accepted</Badge>,
  };

  const handleApplyClick = (project) => {
    setSelectedProject(project);
  };

  const handleConfirmApplication = () => {
    setSelectedProject(null);
    showToast({
      type: 'success',
      message: `Proposal submitted for "${selectedProject?.title}"! Backend application lifecycle connects in Phase 5.`,
    });
  };

  return (
    <DashboardLayout
      role="student"
      userName="Ananya Patel"
      userSubtitle="MCA Candidate • Lovely Professional University"
    >
      <div className="space-y-8">
        {/* Welcome Header */}
        <div className="bg-gradient-to-r from-primary via-indigo-900 to-primary text-white rounded-2xl p-6 sm:p-8 shadow-card flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-2xl sm:text-3xl font-extrabold tracking-tight">
                Welcome back, Ananya 👋
              </span>
              <Badge variant="success" size="md" dot>
                University Verified Student
              </Badge>
            </div>
            <p className="text-sm text-slate-300 max-w-xl leading-relaxed">
              Lovely Professional University has certified your enrollment. Businesses can see your verified badge on every proposal you submit.
            </p>
          </div>

          {/* Profile Completion Widget */}
          <div className="bg-white/10 backdrop-blur rounded-xl p-4 border border-white/15 min-w-[260px] space-y-2.5">
            <div className="flex justify-between items-center text-xs">
              <span className="text-slate-200 font-medium">Profile Strength</span>
              <span className="font-bold text-emerald-400">85% Complete</span>
            </div>
            <div className="w-full bg-black/30 h-2 rounded-full overflow-hidden">
              <div className="bg-emerald-400 h-2 rounded-full w-[85%]" />
            </div>
            <p className="text-[11px] text-slate-300">
              Add your portfolio GitHub links to reach 100%.
            </p>
          </div>
        </div>

        {/* Application Status Metric Summary Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Applications
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">12</div>
            <div className="text-xs text-secondary-light mt-1">3 under active review</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Active Projects
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-accent mt-1">3</div>
            <div className="text-xs text-emerald-600 mt-1 font-medium">1 due next week</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Completed
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">2</div>
            <div className="text-xs text-secondary-light mt-1">With 5★ reviews</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Platform Rating
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-500 mt-1">
              4.8 <span className="text-base font-normal text-slate-400">/ 5.0</span>
            </div>
            <div className="text-xs text-secondary-light mt-1">Top rated talent</div>
          </Card>
        </div>

        {/* Recommended Opportunities Section */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-lg font-bold text-primary">Recommended for You</h2>
              <p className="text-xs text-secondary-light">
                Opportunities matching your verified skill tags (React, Node.js, Web Development).
              </p>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => showToast({ type: 'info', message: 'Full project marketplace will be loaded in Phase 4.' })}
            >
              View All Projects
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sampleOpportunities.map((opp) => (
              <Card key={opp.id} padding="md" className="flex flex-col justify-between">
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <Badge variant="accent" size="sm">{opp.duration}</Badge>
                    <span className="text-sm font-bold text-accent">{opp.budget}</span>
                  </div>

                  <h3 className="mt-3 text-sm font-bold text-primary hover:text-accent transition-colors">
                    {opp.title}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">{opp.client}</p>

                  <p className="mt-2.5 text-xs text-secondary leading-relaxed line-clamp-3">
                    {opp.description}
                  </p>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {opp.skills.map((skill) => (
                      <span key={skill} className="px-2 py-0.5 rounded bg-surface-subtle text-[11px] font-medium text-slate-600 border border-line">
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-5 pt-3 border-t border-line flex items-center justify-between">
                  <span className="text-[11px] text-slate-400">{opp.applicants} applicants</span>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleApplyClick(opp)}
                  >
                    Apply Now
                  </Button>
                </div>
              </Card>
            ))}
          </div>
        </div>

        {/* Recent Applications Pipeline */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-primary">Recent Applications</h2>
            <span className="text-xs text-slate-400">3 of 12 displayed</span>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-subtle border-b border-line text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Project Title</th>
                    <th className="px-4 py-3">Business</th>
                    <th className="px-4 py-3">Applied Date</th>
                    <th className="px-4 py-3">Proposed Budget</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-secondary">
                  {recentApplications.map((app) => (
                    <tr key={app.id} className="hover:bg-surface-subtle/60 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-primary">{app.project}</td>
                      <td className="px-4 py-3.5">{app.client}</td>
                      <td className="px-4 py-3.5 text-slate-500">{app.date}</td>
                      <td className="px-4 py-3.5 font-mono font-medium text-primary">{app.proposedBudget}</td>
                      <td className="px-4 py-3.5">{statusBadges[app.status]}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>

      {/* Proposal Submission Demo Modal */}
      {selectedProject && (
        <Modal
          isOpen={!!selectedProject}
          onClose={() => setSelectedProject(null)}
          title={`Submit Proposal: ${selectedProject.title}`}
          description={`Submitting application to ${selectedProject.client}. Client budget: ${selectedProject.budget}`}
          footer={
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={() => setSelectedProject(null)}>
                Cancel
              </Button>
              <Button variant="primary" size="sm" onClick={handleConfirmApplication}>
                Submit Proposal
              </Button>
            </div>
          }
        >
          <div className="space-y-3 py-2 text-xs">
            <div>
              <label className="font-semibold text-secondary block mb-1">Proposed Timeline</label>
              <input
                type="text"
                defaultValue={selectedProject.duration}
                className="w-full rounded-lg border border-line p-2 text-xs"
              />
            </div>
            <div>
              <label className="font-semibold text-secondary block mb-1">Cover Letter & Scope Pitch</label>
              <textarea
                rows={4}
                placeholder="Explain how your university coursework and portfolio skills match this project..."
                defaultValue="I have extensive experience building React single-page applications with Tailwind CSS and Express REST APIs. I can deliver this MVP within the requested deadline."
                className="w-full rounded-lg border border-line p-2 text-xs"
              />
            </div>
            <p className="text-[11px] text-slate-500 italic">
              *Enforcing single-application rule: Once submitted, proposal terms cannot be duplicated.
            </p>
          </div>
        </Modal>
      )}
    </DashboardLayout>
  );
}
