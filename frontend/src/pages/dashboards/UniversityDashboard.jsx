import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import useToast from '../../hooks/useToast';

export default function UniversityDashboard() {
  const { showToast } = useToast();

  const [pendingRequests, setPendingRequests] = useState([
    {
      id: 'req-1',
      studentName: 'Ritesh Pandey',
      regNo: '12526727',
      programme: 'Master of Computer Applications (MCA)',
      dateSubmitted: 'Nov 18, 2026',
      document: 'LPU_Student_ID_Card.pdf',
    },
    {
      id: 'req-2',
      studentName: 'Siddharth Nair',
      regNo: '12419082',
      programme: 'B.Tech Computer Science & Engineering',
      dateSubmitted: 'Nov 19, 2026',
      document: 'Enrollment_Certificate.pdf',
    },
    {
      id: 'req-3',
      studentName: 'Meera Sen',
      regNo: '12384119',
      programme: 'M.Sc Information Technology',
      dateSubmitted: 'Nov 19, 2026',
      document: 'Institutional_Bonafide.pdf',
    },
  ]);

  const verifiedStudents = [
    {
      id: 'ver-1',
      studentName: 'Ananya Patel',
      regNo: '12501923',
      programme: 'Master of Computer Applications (MCA)',
      verifiedAt: 'Nov 15, 2026',
      verifiedBy: 'Dr. Bilal Ahmed (28633)',
      status: 'active',
    },
    {
      id: 'ver-2',
      studentName: 'Arjun Das',
      regNo: '12411099',
      programme: 'B.Tech IT',
      verifiedAt: 'Nov 12, 2026',
      verifiedBy: 'Dr. Bilal Ahmed (28633)',
      status: 'active',
    },
    {
      id: 'ver-3',
      studentName: 'Priya Sharma',
      regNo: '12498221',
      programme: 'MCA Software Engineering',
      verifiedAt: 'Nov 08, 2026',
      verifiedBy: 'Faculty Reviewer',
      status: 'active',
    },
  ];

  const handleDecision = (requestId, studentName, action) => {
    setPendingRequests((prev) => prev.filter((r) => r.id !== requestId));
    showToast({
      type: action === 'Approved' ? 'success' : 'warning',
      message: `Student "${studentName}" verification ${action}. University audit record updated.`,
    });
  };

  return (
    <DashboardLayout
      role="university"
      userName="Dr. Bilal Ahmed"
      userSubtitle="Assistant Professor • Lovely Professional University"
    >
      <div className="space-y-6">
        {/* 1. Header */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                University Verifier Console
              </h1>
              <Badge variant="success" size="sm" dot>
                Authorized Verifier
              </Badge>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 mt-1">
              Lovely Professional University • Review student credentials and certify marketplace enrollment.
            </p>
          </div>

          <div className="text-xs text-slate-600 bg-slate-50 px-3 py-2 rounded-md border border-slate-200">
            Department: <strong className="text-slate-800">School of Computer Applications</strong>
          </div>
        </div>

        {/* 2. Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Pending Requests"
            value={pendingRequests.length.toString()}
            description="Require document review"
            icon="⏳"
          />
          <StatsCard
            title="Verified Students"
            value="142"
            description="Active on marketplace"
            trend="+12 this month"
            trendType="positive"
            icon="🎓"
          />
          <StatsCard
            title="Decisions Logged"
            value="156"
            description="Audited with timestamps"
            icon="📋"
          />
          <StatsCard
            title="Review Speed"
            value="< 24h"
            description="Average turnaround"
            icon="⚡"
          />
        </div>

        {/* 3. Pending Verification Requests */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Pending Student Verification Requests</h2>
              <p className="text-xs text-slate-500">
                Review submitted enrollment documents and approve or reject verified badges.
              </p>
            </div>
            <Badge variant="warning" size="sm">{pendingRequests.length} Pending</Badge>
          </div>

          {pendingRequests.length > 0 ? (
            <Card padding="none" className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Student Name</th>
                      <th className="px-4 py-3">Reg. Number</th>
                      <th className="px-4 py-3">Academic Programme</th>
                      <th className="px-4 py-3">Date Submitted</th>
                      <th className="px-4 py-3">Document Proof</th>
                      <th className="px-4 py-3 text-right">Verification Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 text-slate-700">
                    {pendingRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-slate-50">
                        <td className="px-4 py-3 font-semibold text-slate-800">{req.studentName}</td>
                        <td className="px-4 py-3 font-mono text-slate-600">{req.regNo}</td>
                        <td className="px-4 py-3">{req.programme}</td>
                        <td className="px-4 py-3 text-slate-500">{req.dateSubmitted}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-100 text-slate-700 font-mono text-[11px] border border-slate-200">
                            📄 {req.document}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-right space-x-2">
                          <Button
                            variant="outline"
                            size="sm"
                            className="text-xs text-red-600 hover:bg-red-50"
                            onClick={() => handleDecision(req.id, req.studentName, 'Rejected')}
                          >
                            Reject
                          </Button>
                          <Button
                            variant="primary"
                            size="sm"
                            className="text-xs bg-green-600 hover:bg-green-700"
                            onClick={() => handleDecision(req.id, req.studentName, 'Approved')}
                          >
                            Approve
                          </Button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          ) : (
            <Card padding="md" className="text-center py-8">
              <p className="text-sm font-semibold text-green-700">All pending requests have been reviewed!</p>
              <p className="text-xs text-slate-500 mt-1">New student submissions will appear here automatically.</p>
            </Card>
          )}
        </div>

        {/* 4. Recently Verified Students Audit Trail */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Recently Verified Students</h2>
              <p className="text-xs text-slate-500">
                Audited verification decisions certified under your university account.
              </p>
            </div>
            <span className="text-xs text-slate-500">Showing 3 of 142 records</span>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Reg. Number</th>
                    <th className="px-4 py-3">Programme</th>
                    <th className="px-4 py-3">Verified Date</th>
                    <th className="px-4 py-3">Authorized Verifier</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-slate-700">
                  {verifiedStudents.map((stud) => (
                    <tr key={stud.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-semibold text-slate-800">{stud.studentName}</td>
                      <td className="px-4 py-3 font-mono text-slate-600">{stud.regNo}</td>
                      <td className="px-4 py-3">{stud.programme}</td>
                      <td className="px-4 py-3 text-slate-500">{stud.verifiedAt}</td>
                      <td className="px-4 py-3 text-slate-600">{stud.verifiedBy}</td>
                      <td className="px-4 py-3">
                        <Badge variant="success" size="sm" dot>
                          Verified Active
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
