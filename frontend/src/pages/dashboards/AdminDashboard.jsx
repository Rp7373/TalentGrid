import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import useToast from '../../hooks/useToast';

export default function AdminDashboard() {
  const { showToast } = useToast();

  const [auditLogs] = useState([
    {
      id: 'log-1',
      action: 'Student Verification Approved',
      actor: 'Dr. Bilal Ahmed (University Verifier)',
      target: 'Ananya Patel (Student #12501923)',
      time: '12 mins ago',
      type: 'verification',
    },
    {
      id: 'log-2',
      action: 'Project Listing Published',
      actor: 'InnovateTech Pvt. Ltd. (Business)',
      target: 'Build University Event Management Web App',
      time: '1 hour ago',
      type: 'project',
    },
    {
      id: 'log-3',
      action: 'Proposal Selected for Collaboration',
      actor: 'ByteLabs AI (Business)',
      target: 'AI-Based Resume Screening Tool (MVP)',
      time: '3 hours ago',
      type: 'application',
    },
    {
      id: 'log-4',
      action: 'Organization Verification Approved',
      actor: 'System Admin',
      target: 'Learnix Technologies',
      time: '5 hours ago',
      type: 'security',
    },
    {
      id: 'log-5',
      action: 'New Institutional Account Created',
      actor: 'Delhi Technological University',
      target: 'Official Verifier Registration',
      time: 'Yesterday',
      type: 'user',
    },
  ]);

  const handleModerate = (action) => {
    showToast({
      type: 'info',
      message: `Admin operation "${action}" simulated. Administrative controls connect in Phase 7.`,
    });
  };

  return (
    <DashboardLayout
      role="admin"
      userName="System Administrator"
      userSubtitle="TalentGrid Platform Security & Governance"
      userInitials="SA"
    >
      <div className="space-y-8">
        {/* Platform Overview Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-line">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-primary">
                Platform Administration Console
              </h1>
              <Badge variant="danger" size="sm">
                Superuser Access
              </Badge>
            </div>
            <p className="text-xs text-secondary-light mt-1">
              Global marketplace health, tenant governance, and system-wide verification auditing.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleModerate('Generate Audit Report')}
            >
              Export System Log
            </Button>
            <Button
              variant="danger"
              size="sm"
              onClick={() => handleModerate('System Health Probe')}
            >
              Run Security Audit
            </Button>
          </div>
        </div>

        {/* Global Platform Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Total Platform Users
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">
              6,130
            </div>
            <div className="text-xs text-emerald-600 mt-1 font-medium">+142 this week</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Registered Businesses
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-accent mt-1">
              810
            </div>
            <div className="text-xs text-secondary-light mt-1">794 verified tenants</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Enrolled Universities
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
              120
            </div>
            <div className="text-xs text-secondary-light mt-1">Institutional partners</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Project Marketplace
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">
              3,400+
            </div>
            <div className="text-xs text-secondary-light mt-1">Projects completed to date</div>
          </Card>
        </div>

        {/* User Distribution & Project Activity Summary */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* User Distribution by Role */}
          <Card padding="md" className="lg:col-span-6">
            <Card.Header>
              <h3 className="text-sm font-bold text-primary">User Distribution by Role</h3>
              <Badge variant="secondary" size="sm">RBAC Enforced</Badge>
            </Card.Header>
            <Card.Body className="space-y-4">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-secondary">Students & Freelancers</span>
                  <span className="font-bold text-primary">5,200 (84.8%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-accent h-2 rounded-full w-[84.8%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-secondary">Businesses & Organizations</span>
                  <span className="font-bold text-primary">810 (13.2%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-primary h-2 rounded-full w-[13.2%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-secondary">University Verifiers</span>
                  <span className="font-bold text-primary">120 (1.9%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-emerald-500 h-2 rounded-full w-[1.9%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-secondary">Platform Administrators</span>
                  <span className="font-bold text-primary">4 (0.1%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-red-500 h-2 rounded-full w-[1%]" />
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Project Lifecycle Distribution */}
          <Card padding="md" className="lg:col-span-6">
            <Card.Header>
              <h3 className="text-sm font-bold text-primary">Project Status Breakdown</h3>
              <Badge variant="accent" size="sm">Marketplace Lifecycle</Badge>
            </Card.Header>
            <Card.Body className="space-y-3">
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-subtle text-xs">
                <span className="text-secondary">Open Projects (Accepting Applications):</span>
                <span className="font-bold text-emerald-600">84 Active</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-subtle text-xs">
                <span className="text-secondary">In Progress (Active Collaborations):</span>
                <span className="font-bold text-accent">62 Collaborations</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-subtle text-xs">
                <span className="text-secondary">Completed & Reviewed:</span>
                <span className="font-bold text-primary">3,240 Delivered</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-surface-subtle text-xs">
                <span className="text-secondary">Draft / Under Moderation:</span>
                <span className="font-bold text-amber-600">14 In Review</span>
              </div>
            </Card.Body>
          </Card>
        </div>

        {/* Platform Audit Trail Log */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-primary">System Activity Audit Log</h2>
              <p className="text-xs text-secondary-light">
                Immutable event stream tracking critical business and authorization activities.
              </p>
            </div>
            <span className="text-xs text-slate-400">Live demonstration records</span>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-subtle border-b border-line text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Event / Action</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Target Subject</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3 text-right">Action Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-secondary">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-surface-subtle/60 transition-colors">
                      <td className="px-4 py-3.5 font-bold text-primary">{log.action}</td>
                      <td className="px-4 py-3.5 text-slate-600">{log.actor}</td>
                      <td className="px-4 py-3.5 font-medium">{log.target}</td>
                      <td className="px-4 py-3.5 text-slate-500">{log.time}</td>
                      <td className="px-4 py-3.5 text-right">
                        <Badge variant="outline" size="sm">
                          {log.type}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
