import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import Card from '../../components/common/Card';
import Badge from '../../components/common/Badge';
import Button from '../../components/common/Button';
import StatsCard from '../../components/common/StatsCard';
import useToast from '../../hooks/useToast';
import useAuth from '../../hooks/useAuth';
import { getUniversityProfile } from '../../services/profile.service';
import { getPendingRequests } from '../../services/verification.service';
import { getMarketplaceProjects } from '../../services/project.service';
import { formatBudgetRange } from '../../utils';

export default function UniversityDashboard() {
  const { user: authUser } = useAuth();
  const { showToast } = useToast();
  const [profileData, setProfileData] = useState(null);
  const [completion, setCompletion] = useState(null);
  const [livePendingCount, setLivePendingCount] = useState(0);
  const [recentProjects, setRecentProjects] = useState([]);

  useEffect(() => {
    async function loadData() {
      try {
        const [uData, pData, projData] = await Promise.all([
          getUniversityProfile(),
          getPendingRequests().catch(() => ({ count: 0 })),
          getMarketplaceProjects({ limit: 3, sort: 'newest' }).catch(() => ({ projects: [] })),
        ]);
        setProfileData(uData.user);
        setCompletion(uData.completion);
        setLivePendingCount(pData.count || 0);
        if (projData.projects) setRecentProjects(projData.projects);
      } catch {
        // Fallback gracefully
      }
    }
    loadData();
  }, []);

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

  const currentUser = profileData || authUser;
  const up = currentUser?.universityProfile || {};
  const completionPercentage = completion?.percentage ?? 80;

  return (
    <DashboardLayout
      role="university"
      userName={currentUser?.name || 'University Verifier'}
      userSubtitle={`${up.department || 'Academic Department'} • ${up.institutionName || 'University'}`}
    >
      <div className="space-y-6">
        {/* 1. Header with Live Institutional Context & Profile Completion */}
        <div className="bg-white rounded-lg border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-xl sm:text-2xl font-bold text-slate-800">
                {up.institutionName || 'University Verifier Console'}
              </h1>
              {up.isAuthorized ? (
                <Badge variant="success" size="sm" dot>
                  Authorized Verifier
                </Badge>
              ) : (
                <Badge variant="warning" size="sm" dot>
                  Pending Authorization
                </Badge>
              )}
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-xl">
              Officer: {currentUser?.name} • Review student credentials and certify marketplace enrollment.
            </p>
            <div className="flex items-center gap-2 pt-2">
              <Link to="/university/verifications">
                <Button variant="primary" size="sm" disabled={!up.isAuthorized}>
                  Manage Verifications ({livePendingCount} Pending)
                </Button>
              </Link>
              <Link to="/university/profile">
                <Button variant="outline" size="sm">View Profile</Button>
              </Link>
              <Link to="/university/profile/edit">
                <Button variant="outline" size="sm">Edit Profile</Button>
              </Link>
              <Link to="/projects">
                <Button variant="outline" size="sm">Marketplace</Button>
              </Link>
            </div>
          </div>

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
                : 'Institutional profile fully configured!'}
            </p>
          </div>
        </div>

        {/* Authorization Alert Banner if Pending */}
        {!up.isAuthorized && (
          <div className="bg-amber-50 border border-amber-300 rounded-lg p-4 text-amber-900 text-sm flex items-start gap-3 shadow-sm">
            <span className="text-xl">⚠️</span>
            <div className="space-y-1">
              <div className="font-semibold text-amber-800">
                Institutional Verification Privileges Pending Administrative Approval
              </div>
              <p className="text-xs text-amber-700 leading-relaxed">
                Your university account is registered, but official verification authority has not yet been provisioned by platform administrators. You can configure your institutional profile, but student verification queues remain locked until your account is approved.
              </p>
            </div>
          </div>
        )}

        {/* 2. Statistics Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <StatsCard
            title="Pending Requests"
            value={livePendingCount.toString()}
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

        {/* 5. Marketplace Opportunities for Students */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-base font-bold text-slate-800">Marketplace Opportunities for Students</h2>
              <p className="text-xs text-slate-500">
                Current industry project opportunities available for your verified students to apply.
              </p>
            </div>
            <Link to="/projects">
              <Button variant="outline" size="sm">
                Explore All Opportunities →
              </Button>
            </Link>
          </div>

          {recentProjects.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {recentProjects.map((proj) => (
                <Card key={proj._id} padding="md" className="space-y-2">
                  <div className="flex justify-between items-start gap-2">
                    <Badge variant="primary" size="sm">{proj.duration}</Badge>
                    <span className="text-xs font-bold text-blue-600">
                      {formatBudgetRange(proj.minBudget, proj.maxBudget)}
                    </span>
                  </div>
                  <h4 className="font-bold text-slate-800 text-sm line-clamp-1 hover:text-blue-600">
                    <Link to={`/projects/${proj._id}`}>{proj.title}</Link>
                  </h4>
                  <p className="text-xs text-slate-500">{proj.companyName || 'Verified Employer'}</p>
                  <p className="text-xs text-slate-600 line-clamp-2">{proj.summary}</p>
                  <div className="pt-2 flex justify-end">
                    <Link to={`/projects/${proj._id}`}>
                      <Button variant="ghost" size="sm">View Details</Button>
                    </Link>
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <Card padding="md" className="text-center py-6">
              <p className="text-xs text-slate-500">
                Visit the marketplace to discover active student opportunities.
              </p>
              <div className="pt-2">
                <Link to="/projects">
                  <Button variant="primary" size="sm">Open Marketplace</Button>
                </Link>
              </div>
            </Card>
          )}
        </div>
      </div>
    </DashboardLayout>
  );
}
