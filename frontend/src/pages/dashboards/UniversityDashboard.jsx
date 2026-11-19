import { useState } from 'react';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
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
      message: `Student "${studentName}" verification ${action}. University workflow audit record updated.`,
    });
  };

  return (
    <DashboardLayout
      role="university"
      userName="Dr. Bilal Ahmed"
      userSubtitle="Assistant Professor • Lovely Professional University"
      userInitials="BA"
    >
      <div className="space-y-8">
        {/* Verification Overview Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-6 border-b border-line">
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-primary">
                University Verifier Console
              </h1>
              <Badge variant="success" size="sm" dot>
                Authorized Verifier
              </Badge>
            </div>
            <p className="text-xs text-secondary-light mt-1">
              Lovely Professional University • Review student credentials and certify marketplace enrollment.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <span className="text-xs text-slate-500">
              Department: <strong>School of Computer Applications</strong>
            </span>
          </div>
        </div>

        {/* Verification Metric Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Pending Requests
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-amber-500 mt-1">
              {pendingRequests.length}
            </div>
            <div className="text-xs text-secondary-light mt-1">Require document review</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Verified Students
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-emerald-600 mt-1">
              142
            </div>
            <div className="text-xs text-secondary-light mt-1">Active on marketplace</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Decisions Logged
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-primary mt-1">
              156
            </div>
            <div className="text-xs text-secondary-light mt-1">Audited with timestamps</div>
          </Card>

          <Card padding="md">
            <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
              Turnaround Time
            </div>
            <div className="text-2xl sm:text-3xl font-extrabold text-accent mt-1">
              &lt; 24h
            </div>
            <div className="text-xs text-secondary-light mt-1">Fast verification review</div>
          </Card>
        </div>

        {/* Pending Student Verification Requests */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-primary">Pending Verification Requests</h2>
              <p className="text-xs text-secondary-light">
                Inspect enrollment proof and approve or reject student status.
              </p>
            </div>
            <Badge variant="warning" size="sm">{pendingRequests.length} Pending</Badge>
          </div>

          {pendingRequests.length > 0 ? (
            <Card padding="none" className="overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-surface-subtle border-b border-line text-slate-500 font-semibold uppercase tracking-wider">
                    <tr>
                      <th className="px-4 py-3">Student Name</th>
                      <th className="px-4 py-3">Reg. Number</th>
                      <th className="px-4 py-3">Academic Programme</th>
                      <th className="px-4 py-3">Date Submitted</th>
                      <th className="px-4 py-3">Verification Doc</th>
                      <th className="px-4 py-3 text-right">Decision</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line text-secondary">
                    {pendingRequests.map((req) => (
                      <tr key={req.id} className="hover:bg-surface-subtle/60 transition-colors">
                        <td className="px-4 py-3.5 font-bold text-primary">{req.studentName}</td>
                        <td className="px-4 py-3.5 font-mono text-slate-600">{req.regNo}</td>
                        <td className="px-4 py-3.5">{req.programme}</td>
                        <td className="px-4 py-3.5 text-slate-500">{req.dateSubmitted}</td>
                        <td className="px-4 py-3.5">
                          <span className="inline-flex items-center gap-1.5 px-2 py-1 rounded bg-slate-100 text-slate-700 font-mono text-[11px] border border-slate-200">
                            📄 {req.document}
                          </span>
                        </td>
                        <td className="px-4 py-3.5 text-right space-x-2">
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
                            className="text-xs bg-emerald-600 hover:bg-emerald-700"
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
              <p className="text-sm font-semibold text-emerald-700">✓ All pending requests reviewed!</p>
              <p className="text-xs text-slate-500 mt-1">New student enrollment submissions will appear here.</p>
            </Card>
          )}
        </div>

        {/* Recently Verified Students Audit Trail */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-primary">Recently Verified Students</h2>
              <p className="text-xs text-secondary-light">
                Audited verification decisions certified under your university account.
              </p>
            </div>
            <span className="text-xs text-slate-400">3 of 142 records</span>
          </div>

          <Card padding="none" className="overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-surface-subtle border-b border-line text-slate-500 font-semibold uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Student Name</th>
                    <th className="px-4 py-3">Reg. Number</th>
                    <th className="px-4 py-3">Programme</th>
                    <th className="px-4 py-3">Verified Date</th>
                    <th className="px-4 py-3">Authorized Verifier</th>
                    <th className="px-4 py-3">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-line text-secondary">
                  {verifiedStudents.map((stud) => (
                    <tr key={stud.id} className="hover:bg-surface-subtle/60 transition-colors">
                      <td className="px-4 py-3.5 font-semibold text-primary">{stud.studentName}</td>
                      <td className="px-4 py-3.5 font-mono text-slate-600">{stud.regNo}</td>
                      <td className="px-4 py-3.5">{stud.programme}</td>
                      <td className="px-4 py-3.5 text-slate-500">{stud.verifiedAt}</td>
                      <td className="px-4 py-3.5 text-slate-600">{stud.verifiedBy}</td>
                      <td className="px-4 py-3.5">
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
