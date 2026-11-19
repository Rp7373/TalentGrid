import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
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
      target: 'AI Resume Screening Interface',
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
      message: `Admin operation "${action}" simulated. Real administrative controls connect in Phase 7.`,
    });
  };

  return (
    <DashboardLayout
      role="admin"
      userName="System Administrator"
      userSubtitle="TalentGrid Platform Security & Governance"
    >
      <div className="space-y-6">
        {/* 1. Header */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                Platform Administration Console
              </h1>
              <Badge variant="danger" size="sm">
                Superuser
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Global marketplace overview, tenant governance, and system-wide verification audit logs.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handleModerate('Export Audit Report')}
            >
              Export System Log
            </Button>
            <Button
              variant="primary"
              size="sm"
              className="bg-blue-600 hover:bg-blue-700"
              onClick={() => handleModerate('Run Security Health Probe')}
            >
              Run System Audit
            </Button>
          </div>
        </div>

        {/* 2. Platform Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Total Users"
            value="6,130"
            description="Across all 4 roles"
            trend="+142 this week"
            trendType="positive"
            icon="👥"
          />
          <StatsCard
            title="Businesses"
            value="810"
            description="794 verified tenants"
            icon="🏢"
          />
          <StatsCard
            title="Universities"
            value="120"
            description="Partner institutions"
            icon="🏛️"
          />
          <StatsCard
            title="Total Projects"
            value="3,400+"
            description="Delivered to date"
            icon="💼"
          />
        </div>

        {/* 3. Distribution & Project Lifecycle Overview */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* User Distribution by Role */}
          <Card padding="md">
            <Card.Header>
              <h3 className="text-sm font-bold text-slate-800">User Distribution by Role</h3>
              <Badge variant="secondary" size="sm">RBAC Enforced</Badge>
            </Card.Header>
            <Card.Body className="space-y-3.5">
              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-700">Students & Freelancers</span>
                  <span className="font-bold text-blue-600">5,200 (84.8%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-600 h-2 rounded-full w-[84.8%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-700">Businesses & Clients</span>
                  <span className="font-bold text-blue-800">810 (13.2%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-blue-800 h-2 rounded-full w-[13.2%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-700">University Verifiers</span>
                  <span className="font-bold text-green-600">120 (1.9%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-green-600 h-2 rounded-full w-[1.9%]" />
                </div>
              </div>

              <div>
                <div className="flex justify-between text-xs mb-1">
                  <span className="font-semibold text-slate-700">Platform Administrators</span>
                  <span className="font-bold text-red-600">4 (0.1%)</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div className="bg-red-600 h-2 rounded-full w-[1%]" />
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* Project Status Breakdown */}
          <Card padding="md">
            <Card.Header>
              <h3 className="text-sm font-bold text-slate-800">Project Lifecycle Status</h3>
              <Badge variant="primary" size="sm">Active Marketplace</Badge>
            </Card.Header>
            <Card.Body className="space-y-2.5">
              <div className="flex items-center justify-between p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-600">Open for Proposals:</span>
                <span className="font-bold text-green-600">84 Active Projects</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-600">In Progress (Active Collaboration):</span>
                <span className="font-bold text-blue-600">62 Workspaces</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-600">Delivered & Reviewed:</span>
                <span className="font-bold text-slate-800">3,240 Completed</span>
              </div>
              <div className="flex items-center justify-between p-2.5 rounded-md bg-slate-50 border border-slate-200 text-xs">
                <span className="text-slate-600">Under Quality Review:</span>
                <span className="font-bold text-amber-600">14 Moderated</span>
              </div>
            </Card.Body>
          </Card>
        </div>

        {/* 4. Platform Audit Trail Log */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">System Activity Audit Log</h2>
              <p className="text-xs text-slate-500">
                Immutable event stream tracking security, verification, and marketplace activities.
              </p>
            </div>
            <span className="text-xs text-slate-500">Live demonstration records</span>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Event Action</th>
                    <th className="px-4 py-3">Actor</th>
                    <th className="px-4 py-3">Target Subject</th>
                    <th className="px-4 py-3">Timestamp</th>
                    <th className="px-4 py-3 text-right">Event Type</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {auditLogs.map((log) => (
                    <tr key={log.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3.5 font-semibold text-slate-800">{log.action}</td>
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
