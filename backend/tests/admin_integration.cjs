const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });

const { connectDB } = require('../src/config/db');
const app = require('../src/app');
const {
  User,
  Project,
  Application,
  Engagement,
  VerificationRequest,
  AuditLog,
} = require('../src/models');
const { generateToken } = require('../src/utils/jwt');

let server;
let baseUrl;

function request(method, reqPath, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(reqPath, baseUrl);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    const req = http.request(url, options, (res) => {
      let data = '';
      res.on('data', (chunk) => {
        data += chunk;
      });
      res.on('end', () => {
        let json = null;
        try {
          json = JSON.parse(data);
        } catch {
          json = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: json,
        });
      });
    });

    req.on('error', reject);

    if (body) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

async function runAdminTestSuite() {
  console.log('================================================================');
  console.log('🚀 TALENTGRID PHASE 7: ADMINISTRATION & PLATFORM MANAGEMENT SUITE');
  console.log('================================================================\n');

  let passedAssertions = 0;
  let totalAssertions = 0;

  function assert(condition, message) {
    totalAssertions++;
    if (condition) {
      passedAssertions++;
      console.log(`  ✅ [PASS] ${message}`);
    } else {
      console.error(`  ❌ [FAIL] ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  try {
    await connectDB();
    console.log('Database connected successfully.\n');

    server = http.createServer(app);
    await new Promise((resolve) => {
      server.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`Test server running at ${baseUrl}\n`);
        resolve();
      });
    });

    const timestamp = Date.now();
    const testPrefix = `test_p7_${timestamp}`;

    // Clean up any stale test entities
    await User.deleteMany({ email: { $regex: testPrefix } });

    console.log('--- Step 0: Seeding Test Fixtures ---');

    // Create 2 admins (to test last admin protection)
    const admin1 = await User.create({
      name: 'Super Admin Alpha',
      email: `${testPrefix}_admin1@talentgrid.edu`,
      password: 'Password123!',
      role: 'admin',
      status: 'active',
    });

    const admin2 = await User.create({
      name: 'Super Admin Beta',
      email: `${testPrefix}_admin2@talentgrid.edu`,
      password: 'Password123!',
      role: 'admin',
      status: 'active',
    });

    const studentUser = await User.create({
      name: 'Student Candidate',
      email: `${testPrefix}_student@talentgrid.edu`,
      password: 'Password123!',
      role: 'student',
      status: 'active',
      studentProfile: {
        university: 'Apex Institute of Technology',
        registrationNumber: `REG-${timestamp}`,
        skills: ['React', 'Node.js'],
      },
    });

    const businessUser = await User.create({
      name: 'Enterprise Recruiter',
      email: `${testPrefix}_business@talentgrid.edu`,
      password: 'Password123!',
      role: 'business',
      status: 'active',
      businessProfile: {
        companyName: 'Apex Tech Enterprises',
      },
    });

    const universityUser = await User.create({
      name: 'Dean Academic Verifier',
      email: `${testPrefix}_university@talentgrid.edu`,
      password: 'Password123!',
      role: 'university',
      status: 'active',
      universityProfile: {
        institutionName: 'Apex Institute of Technology',
        department: 'Computer Science',
        isAuthorized: false,
      },
    });

    const projectOne = await Project.create({
      title: 'Full Stack Dashboard Moderation Test',
      summary: 'High performance administrative portal testing.',
      description: 'Extensive test project created to verify platform listing moderation.',
      category: 'Web Development',
      skills: ['React', 'Tailwind CSS', 'Node.js'],
      owner: businessUser._id,
      companyName: 'Apex Tech Enterprises',
      budgetType: 'Fixed',
      minBudget: 25000,
      maxBudget: 35000,
      currency: 'INR',
      duration: '1-3 Months',
      applicationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      openings: 2,
      workMode: 'Remote',
      status: 'Open',
      moderationStatus: 'Approved',
      publishedAt: new Date(),
    });

    const admin1Token = generateToken(admin1);
    const admin2Token = generateToken(admin2);
    const studentToken = generateToken(studentUser);
    const businessToken = generateToken(businessUser);
    const universityToken = generateToken(universityUser);

    console.log('Test fixtures created successfully.\n');

    // -------------------------------------------------------------------------
    // TEST 1: Route Authentication & Role Authorization
    // -------------------------------------------------------------------------
    console.log('--- Test 1: Route Authentication & Role-Based Access Control ---');

    const resUnauth = await request('GET', '/api/admin/dashboard/stats');
    assert(resUnauth.status === 401, 'Unauthenticated request to admin route receives HTTP 401');

    const resStudent = await request('GET', '/api/admin/dashboard/stats', null, studentToken);
    assert(resStudent.status === 403, 'Student request to admin route receives HTTP 403 Forbidden');

    const resBusiness = await request('GET', '/api/admin/dashboard/stats', null, businessToken);
    assert(resBusiness.status === 403, 'Business request to admin route receives HTTP 403 Forbidden');

    const resUniversity = await request('GET', '/api/admin/dashboard/stats', null, universityToken);
    assert(resUniversity.status === 403, 'University request to admin route receives HTTP 403 Forbidden');

    const resAdmin = await request('GET', '/api/admin/dashboard/stats', null, admin1Token);
    assert(resAdmin.status === 200, 'Admin request to /api/admin/dashboard/stats receives HTTP 200 OK');
    assert(resAdmin.body.success === true, 'Admin stats response has success: true');
    assert(resAdmin.body.stats && resAdmin.body.stats.users.total >= 5, 'Dashboard stats report real user count >= 5');
    assert(resAdmin.body.stats.projects.total >= 1, 'Dashboard stats report real project count >= 1');
    assert(resAdmin.body.stats.users.students >= 1, 'Dashboard stats report student count');
    assert(resAdmin.body.stats.users.businesses >= 1, 'Dashboard stats report business count');
    assert(resAdmin.body.stats.users.universities >= 1, 'Dashboard stats report university count');

    const resActivity = await request('GET', '/api/admin/dashboard/recent-activity', null, admin1Token);
    assert(resActivity.status === 200, 'Admin request to /api/admin/dashboard/recent-activity receives HTTP 200');
    assert(Array.isArray(resActivity.body.activity.recentUsers), 'Recent activity returns recentUsers array');
    assert(Array.isArray(resActivity.body.activity.recentProjects), 'Recent activity returns recentProjects array');

    // -------------------------------------------------------------------------
    // TEST 2: User Listing, Filtering, and Search
    // -------------------------------------------------------------------------
    console.log('\n--- Test 2: User Management - Listing, Filtering, and Inspection ---');

    const resUsers = await request('GET', '/api/admin/users', null, admin1Token);
    assert(resUsers.status === 200, 'Admin can fetch paginated user list');
    assert(resUsers.body.users.length > 0, 'User list contains records');
    assert(resUsers.body.totalCount > 0, 'Total user count is populated');

    const resFilterRole = await request('GET', '/api/admin/users?role=student', null, admin1Token);
    assert(resFilterRole.status === 200, 'Filter users by role=student succeeds');
    assert(resFilterRole.body.users.every((u) => u.role === 'student'), 'All filtered users have role student');

    const resSearch = await request('GET', `/api/admin/users?search=${testPrefix}_business`, null, admin1Token);
    assert(resSearch.status === 200, 'Search user by email prefix succeeds');
    assert(resSearch.body.users.length >= 1, 'Found matching business user');
    assert(resSearch.body.users[0].email.includes(testPrefix), 'Search result matches target email');

    const resUserDetail = await request('GET', `/api/admin/users/${studentUser._id}`, null, admin1Token);
    assert(resUserDetail.status === 200, 'Admin can view specific user details');
    assert(resUserDetail.body.user._id === studentUser._id.toString(), 'User details match target student');
    assert(resUserDetail.body.relatedStats !== undefined, 'User details contain role-specific relatedStats');

    // -------------------------------------------------------------------------
    // TEST 3: User Suspension & Security Safeguards
    // -------------------------------------------------------------------------
    console.log('\n--- Test 3: Account Suspension Workflow & Security Safeguards ---');

    // 1. Self-suspension guard
    const resSelfSuspend = await request(
      'PATCH',
      `/api/admin/users/${admin1._id}/suspend`,
      { reason: 'Testing self suspension' },
      admin1Token
    );
    assert(resSelfSuspend.status === 400, 'Admin self-suspension is strictly blocked (HTTP 400)');
    assert(
      resSelfSuspend.body.message.includes('Administrators cannot suspend their own account'),
      'Self-suspension returns descriptive error message'
    );

    // 2. Mandatory reason guard
    const resNoReason = await request(
      'PATCH',
      `/api/admin/users/${studentUser._id}/suspend`,
      { reason: '   ' },
      admin1Token
    );
    assert(resNoReason.status === 400, 'Suspension without reason is rejected (HTTP 400)');

    // 3. Suspend student account
    const suspensionReason = 'Account violation: Submitted unverified credentials';
    const resSuspendStudent = await request(
      'PATCH',
      `/api/admin/users/${studentUser._id}/suspend`,
      { reason: suspensionReason },
      admin1Token
    );
    assert(resSuspendStudent.status === 200, 'Admin successfully suspends student account (HTTP 200)');
    assert(resSuspendStudent.body.user.status === 'suspended', 'Response confirms user status is suspended');

    // Verify in MongoDB
    const updatedStudent = await User.findById(studentUser._id);
    assert(updatedStudent.status === 'suspended', 'Database confirms user status is suspended');
    assert(updatedStudent.suspensionReason === suspensionReason, 'Database stores suspension reason');
    assert(updatedStudent.suspendedBy.toString() === admin1._id.toString(), 'Database stores suspendedBy admin ID');

    // 4. Suspended user blocked on protected routes
    const resBlockedProfile = await request('GET', '/api/profiles/student/me', null, studentToken);
    assert(resBlockedProfile.status === 403, 'Suspended user receives HTTP 403 on protected profile route');
    assert(
      resBlockedProfile.body.message.includes('suspended'),
      'HTTP 403 message explains account is suspended'
    );

    // 5. Suspended user blocked on login
    const resBlockedLogin = await request('POST', '/api/auth/login', {
      email: studentUser.email,
      password: 'Password123!',
    });
    assert(resBlockedLogin.status === 403, 'Suspended user receives HTTP 403 on login attempt');

    // 6. Audit log created for suspension
    const suspendLog = await AuditLog.findOne({
      targetId: studentUser._id,
      action: 'USER_SUSPENDED',
    });
    assert(suspendLog !== null, 'AuditLog entry created for USER_SUSPENDED');
    assert(suspendLog.actor.toString() === admin1._id.toString(), 'AuditLog correctly identifies actor admin');
    assert(suspendLog.reason === suspensionReason, 'AuditLog preserves suspension reason');

    // 7. Last active administrator protection
    // Find all currently active admins other than admin1 and admin2
    const otherActiveAdmins = await User.find({
      role: 'admin',
      status: 'active',
      _id: { $nin: [admin1._id, admin2._id] },
    });
    const otherAdminIds = otherActiveAdmins.map((a) => a._id);

    // Temporarily suspend other admins so test environment has precise admin count
    if (otherAdminIds.length > 0) {
      await User.updateMany({ _id: { $in: otherAdminIds } }, { status: 'suspended' });
    }

    // Suspend admin2 using admin1: allowed because active admins count is 2
    const resSuspendAdmin2 = await request(
      'PATCH',
      `/api/admin/users/${admin2._id}/suspend`,
      { reason: 'Security routine rotation' },
      admin1Token
    );
    assert(resSuspendAdmin2.status === 200, 'Suspending admin2 succeeds when multiple admins exist');

    // Suspended admin cannot make admin requests
    const resSuspendedCaller = await request(
      'PATCH',
      `/api/admin/users/${admin1._id}/suspend`,
      { reason: 'Malicious attempt to lock system' },
      admin2Token
    );
    assert(resSuspendedCaller.status === 403, 'Suspended admin cannot make admin requests');

    // Create a temporary third admin
    const admin3 = await User.create({
      name: 'Super Admin Gamma',
      email: `${testPrefix}_admin3@talentgrid.edu`,
      password: 'Password123!',
      role: 'admin',
      status: 'active',
    });
    const admin3Token = generateToken(admin3);

    // Admin3 suspends admin1: allowed because 2 active admins (admin1 and admin3)
    const resSuspendAdmin1 = await request(
      'PATCH',
      `/api/admin/users/${admin1._id}/suspend`,
      { reason: 'Admin rotation handover' },
      admin3Token
    );
    assert(resSuspendAdmin1.status === 200, 'Admin3 suspends admin1');

    // Now admin3 is the sole remaining active admin on the platform
    // Attempting self-suspension is blocked
    const resSelfBlock = await request(
      'PATCH',
      `/api/admin/users/${admin3._id}/suspend`,
      { reason: 'Lock out last admin' },
      admin3Token
    );
    assert(resSelfBlock.status === 400, 'Last admin self-suspension is blocked (HTTP 400)');

    // Attempting to suspend an admin when active admin count <= 1 is blocked
    const resLastAdminGuard = await request(
      'PATCH',
      `/api/admin/users/${admin1._id}/suspend`,
      { reason: 'Attempt to suspend when sole admin' },
      admin3Token
    );
    assert(
      resLastAdminGuard.status === 400,
      'Suspending admin when active count <= 1 is rejected by last active admin safeguard'
    );

    // 8. Concurrent suspension race condition testing
    console.log('   Testing simultaneous concurrent administrator suspensions...');
    const adminRace1 = await User.create({
      name: 'Concurrent Admin 1',
      email: `${testPrefix}_race1@talentgrid.edu`,
      password: 'Password123!',
      role: 'admin',
      status: 'active',
    });
    const adminRace2 = await User.create({
      name: 'Concurrent Admin 2',
      email: `${testPrefix}_race2@talentgrid.edu`,
      password: 'Password123!',
      role: 'admin',
      status: 'active',
    });
    const race1Token = generateToken(adminRace1);
    const race2Token = generateToken(adminRace2);

    // Isolate active admins so ONLY adminRace1 and adminRace2 are active
    const allPreRaceActiveAdmins = await User.find({
      role: 'admin',
      status: 'active',
      _id: { $nin: [adminRace1._id, adminRace2._id] },
    });
    const preRaceAdminIds = allPreRaceActiveAdmins.map((a) => a._id);
    if (preRaceAdminIds.length > 0) {
      await User.updateMany({ _id: { $in: preRaceAdminIds } }, { status: 'suspended' });
    }

    const preRaceCount = await User.countDocuments({ role: 'admin', status: 'active' });
    assert(preRaceCount === 2, 'Exactly 2 active administrators exist before race test');

    // Fire two simultaneous suspension requests
    const [raceRes1, raceRes2] = await Promise.all([
      request(
        'PATCH',
        `/api/admin/users/${adminRace2._id}/suspend`,
        { reason: 'Simultaneous mutual suspension 1' },
        race1Token
      ),
      request(
        'PATCH',
        `/api/admin/users/${adminRace1._id}/suspend`,
        { reason: 'Simultaneous mutual suspension 2' },
        race2Token
      ),
    ]);

    const race1Success = raceRes1.status === 200;
    const race2Success = raceRes2.status === 200;

    assert(
      (race1Success && !race2Success) || (!race1Success && race2Success),
      'Concurrent mutual suspension results in exactly one success (200) and one failure (400)'
    );

    const failedRaceRes = race1Success ? raceRes2 : raceRes1;
    assert(
      failedRaceRes.status === 400,
      'Concurrent second suspension is rejected with HTTP 400'
    );
    assert(
      failedRaceRes.body.message.includes('last active administrator'),
      'Failure reason explicitly states cannot suspend the last active administrator'
    );

    const survivingAdminsCount = await User.countDocuments({
      role: 'admin',
      status: 'active',
      _id: { $in: [adminRace1._id, adminRace2._id] },
    });
    assert(
      survivingAdminsCount === 1,
      'Exactly one active administrator remains; platform is never left with zero admins'
    );

    // Clean up race test admins and restore previously active admins
    await User.deleteMany({ _id: { $in: [adminRace1._id, adminRace2._id] } });
    if (preRaceAdminIds.length > 0) {
      await User.updateMany({ _id: { $in: preRaceAdminIds } }, { status: 'active' });
    }

    // Restore original admins and cleanup admin3
    await User.findByIdAndUpdate(admin1._id, { status: 'active', suspensionReason: '' });
    await User.findByIdAndUpdate(admin2._id, { status: 'active', suspensionReason: '' });
    await User.findByIdAndDelete(admin3._id);
    if (otherAdminIds.length > 0) {
      await User.updateMany({ _id: { $in: otherAdminIds } }, { status: 'active' });
    }

    // -------------------------------------------------------------------------
    // TEST 4: Account Reactivation Workflow
    // -------------------------------------------------------------------------
    console.log('\n--- Test 4: Account Reactivation Workflow ---');

    const resReactivate = await request(
      'PATCH',
      `/api/admin/users/${studentUser._id}/reactivate`,
      { reason: 'Student submitted valid university ID' },
      admin1Token
    );
    assert(resReactivate.status === 200, 'Admin successfully reactivates student account (HTTP 200)');
    assert(resReactivate.body.user.status === 'active', 'Response confirms student status is active');

    // Check DB
    const reactivatedStudent = await User.findById(studentUser._id);
    assert(reactivatedStudent.status === 'active', 'Database confirms student status is active');
    assert(reactivatedStudent.suspensionReason === '', 'Suspension reason is cleared');
    assert(reactivatedStudent.reactivatedBy.toString() === admin1._id.toString(), 'ReactivatedBy is recorded');

    // Reactivated user can access protected profile again
    const resRestoredProfile = await request('GET', '/api/profiles/student/me', null, studentToken);
    assert(resRestoredProfile.status === 200, 'Reactivated student can access protected endpoints (HTTP 200)');

    // Audit log created for reactivation
    const reactivateLog = await AuditLog.findOne({
      targetId: studentUser._id,
      action: 'USER_REACTIVATED',
    });
    assert(reactivateLog !== null, 'AuditLog entry created for USER_REACTIVATED');

    // -------------------------------------------------------------------------
    // TEST 5: Project Listing Moderation Workflow
    // -------------------------------------------------------------------------
    console.log('\n--- Test 5: Project Listing Moderation Workflow ---');

    // 1. Initial state: Project is in marketplace
    const resMarketInit = await request('GET', '/api/projects');
    const hasProjectInit = resMarketInit.body.projects.some(
      (p) => p._id.toString() === projectOne._id.toString()
    );
    assert(hasProjectInit, 'Approved project is visible in public marketplace');

    // 2. Reject project listing
    const rejectReason = 'Listing violates guideline #4: Unclear technical deliverables';
    const resRejectNoReason = await request(
      'PATCH',
      `/api/admin/projects/${projectOne._id}/reject`,
      { reason: '' },
      admin1Token
    );
    assert(resRejectNoReason.status === 400, 'Rejecting project without reason is rejected (HTTP 400)');

    const resReject = await request(
      'PATCH',
      `/api/admin/projects/${projectOne._id}/reject`,
      { reason: rejectReason },
      admin1Token
    );
    assert(resReject.status === 200, 'Admin successfully rejects project listing (HTTP 200)');
    assert(resReject.body.project.moderationStatus === 'Rejected', 'Project moderationStatus set to Rejected');

    // 3. Rejected project is excluded from public marketplace
    const resMarketAfterReject = await request('GET', '/api/projects');
    const hasProjectAfterReject = resMarketAfterReject.body.projects.some(
      (p) => p._id.toString() === projectOne._id.toString()
    );
    assert(!hasProjectAfterReject, 'Rejected project is strictly excluded from public marketplace search');

    // 4. Rejected project details are restricted to non-owners
    const resStudentViewRejected = await request(
      'GET',
      `/api/projects/${projectOne._id}`,
      null,
      studentToken
    );
    assert(resStudentViewRejected.status === 403, 'Non-owner cannot view rejected project details (HTTP 403)');

    const resOwnerViewRejected = await request(
      'GET',
      `/api/projects/${projectOne._id}`,
      null,
      businessToken
    );
    assert(resOwnerViewRejected.status === 200, 'Project owner business can view rejected project details (HTTP 200)');

    // 5. Remove project listing
    const removeReason = 'Spam content and misleading budget';
    const resRemove = await request(
      'PATCH',
      `/api/admin/projects/${projectOne._id}/remove`,
      { reason: removeReason },
      admin1Token
    );
    assert(resRemove.status === 200, 'Admin successfully removes project listing (HTTP 200)');
    assert(resRemove.body.project.moderationStatus === 'Removed', 'Project moderationStatus set to Removed');

    // 5a. Business cannot edit a Removed project listing
    const resEditRemoved = await request(
      'PUT',
      `/api/projects/${projectOne._id}`,
      { title: 'Attempted Title Edit on Removed Project' },
      businessToken
    );
    assert(resEditRemoved.status === 403, 'Business cannot edit a project listing removed by moderation (HTTP 403)');

    // 5b. Business cannot publish a Removed or Rejected project listing
    const resPublishRemoved = await request(
      'PATCH',
      `/api/projects/${projectOne._id}/publish`,
      {},
      businessToken
    );
    assert(resPublishRemoved.status === 400, 'Business cannot publish a Removed project listing (HTTP 400)');

    // 5c. Validation rules enforced during project restoration (expired deadline safeguard)
    await Project.findByIdAndUpdate(projectOne._id, {
      applicationDeadline: new Date(Date.now() - 24 * 60 * 60 * 1000),
    });
    const resRestoreExpired = await request(
      'PATCH',
      `/api/admin/projects/${projectOne._id}/restore`,
      { reason: 'Attempting to restore expired project' },
      admin1Token
    );
    assert(resRestoreExpired.status === 400, 'Restoring an open project with expired deadline is rejected (HTTP 400)');
    assert(
      resRestoreExpired.body.message.includes('expired deadline'),
      'Error message specifies expired deadline must be updated first'
    );

    // 5d. Validation rules enforced during project restoration (empty skills safeguard)
    await Project.findByIdAndUpdate(projectOne._id, {
      applicationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      skills: [],
    });
    const resRestoreNoSkills = await request(
      'PATCH',
      `/api/admin/projects/${projectOne._id}/restore`,
      { reason: 'Attempting to restore project without skills' },
      admin1Token
    );
    assert(resRestoreNoSkills.status === 400, 'Restoring an open project without required skills is rejected (HTTP 400)');

    // Restore project data with valid skills and deadline
    await Project.findByIdAndUpdate(projectOne._id, {
      skills: ['React', 'Tailwind CSS', 'Node.js'],
    });

    // 6. Restore project listing
    const resRestore = await request(
      'PATCH',
      `/api/admin/projects/${projectOne._id}/restore`,
      { reason: 'Business revised deliverables and resolved policy issue' },
      admin1Token
    );
    assert(resRestore.status === 200, 'Admin successfully restores project listing (HTTP 200)');
    assert(resRestore.body.project.moderationStatus === 'Approved', 'Restored project moderationStatus is Approved');

    // 7. Verify project reappears in marketplace
    const resMarketAfterRestore = await request('GET', '/api/projects');
    const hasProjectAfterRestore = resMarketAfterRestore.body.projects.some(
      (p) => p._id.toString() === projectOne._id.toString()
    );
    assert(hasProjectAfterRestore, 'Restored project reappears in public marketplace search');

    // 8. Pending Review project discovery exclusion
    const projectPending = await Project.create({
      title: 'Pending Review Project Listing',
      summary: 'Project waiting for platform administrative moderation.',
      description: 'This project is freshly submitted and pending review.',
      category: 'Web Development',
      skills: ['Python', 'Django'],
      owner: businessUser._id,
      companyName: 'Apex Tech Enterprises',
      budgetType: 'Fixed',
      minBudget: 15000,
      maxBudget: 20000,
      currency: 'INR',
      duration: '1-3 Months',
      applicationDeadline: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
      status: 'Open',
      moderationStatus: 'Pending Review',
    });

    const resMarketPendingCheck = await request('GET', '/api/projects');
    assert(
      !resMarketPendingCheck.body.projects.some((p) => p._id.toString() === projectPending._id.toString()),
      'Pending Review project is strictly excluded from public marketplace search'
    );

    const resStudentViewPending = await request(
      'GET',
      `/api/projects/${projectPending._id}`,
      null,
      studentToken
    );
    assert(resStudentViewPending.status === 403, 'Pending Review project details are forbidden to public/students (HTTP 403)');

    // 9. Approve endpoint
    const resApprove = await request(
      'PATCH',
      `/api/admin/projects/${projectPending._id}/approve`,
      {},
      admin1Token
    );
    assert(resApprove.status === 200, 'Admin approve endpoint returns HTTP 200');
    const projectPendingApproved = await Project.findById(projectPending._id);
    assert(projectPendingApproved.moderationStatus === 'Approved', 'Pending project approved by admin');

    // 10. Verify business cannot tamper with moderationStatus via PUT /api/projects/:id
    const resTamper = await request(
      'PUT',
      `/api/projects/${projectOne._id}`,
      {
        title: 'Updated Title by Business',
        moderationStatus: 'CustomTamperedStatus',
      },
      businessToken
    );
    assert(resTamper.status === 200, 'Business can update regular project fields');
    const tamperedCheck = await Project.findById(projectOne._id);
    assert(
      tamperedCheck.moderationStatus === 'Approved',
      'Business cannot overwrite moderationStatus (it remains Approved)'
    );

    // -------------------------------------------------------------------------
    // TEST 6: University Verifier Authorization Management
    // -------------------------------------------------------------------------
    console.log('\n--- Test 6: University Verifier Authorization Management ---');

    // 1. Initial state: Unauthorized university cannot access verification queues
    const resQueueUnauthorized = await request(
      'GET',
      '/api/verification/requests/pending',
      null,
      universityToken
    );
    assert(
      resQueueUnauthorized.status === 403,
      'Unauthorized university account receives HTTP 403 on verification queue'
    );

    // 2. Admin queries universities list
    const resUniversitiesList = await request(
      'GET',
      '/api/admin/universities?isAuthorized=false',
      null,
      admin1Token
    );
    assert(resUniversitiesList.status === 200, 'Admin can list unauthorized universities');
    assert(
      resUniversitiesList.body.universities.some((u) => u._id === universityUser._id.toString()),
      'Unauthorized university is found in filter'
    );

    // 3. Admin authorizes university
    const resAuthorize = await request(
      'PATCH',
      `/api/admin/universities/${universityUser._id}/authorize`,
      { reason: 'Accreditation documents verified against government registry' },
      admin1Token
    );
    assert(resAuthorize.status === 200, 'Admin authorizes university verifier (HTTP 200)');
    assert(
      resAuthorize.body.user.universityProfile.isAuthorized === true,
      'Response confirms universityProfile.isAuthorized is true'
    );

    // Check DB
    const authorizedDbUser = await User.findById(universityUser._id);
    assert(
      authorizedDbUser.universityProfile.isAuthorized === true,
      'Database confirms isAuthorized is true'
    );
    assert(
      authorizedDbUser.universityProfile.authorizedBy.toString() === admin1._id.toString(),
      'Database records authorizedBy admin'
    );

    // 4. Authorized university can now access verification queue
    const resQueueAuthorized = await request(
      'GET',
      '/api/verification/requests/pending',
      null,
      universityToken
    );
    assert(
      resQueueAuthorized.status === 200,
      'Authorized university can now successfully access verification queue (HTTP 200)'
    );

    // 5. Admin revokes university authorization
    const resRevoke = await request(
      'PATCH',
      `/api/admin/universities/${universityUser._id}/revoke-authorization`,
      { reason: 'Institutional email domain expired' },
      admin1Token
    );
    assert(resRevoke.status === 200, 'Admin revokes university authorization (HTTP 200)');
    assert(
      resRevoke.body.user.universityProfile.isAuthorized === false,
      'Response confirms isAuthorized is false'
    );

    // 6. Revoked university is blocked again
    const resQueueBlockedAgain = await request(
      'GET',
      '/api/verification/requests/pending',
      null,
      universityToken
    );
    assert(
      resQueueBlockedAgain.status === 403,
      'Revoked university is immediately blocked from verification operations (HTTP 403)'
    );

    // -------------------------------------------------------------------------
    // TEST 7: Platform Audit Logs
    // -------------------------------------------------------------------------
    console.log('\n--- Test 7: Platform Audit Logs ---');

    // 1. Non-admin cannot read audit logs
    const resAuditForbidden = await request('GET', '/api/admin/audit-logs', null, studentToken);
    assert(resAuditForbidden.status === 403, 'Non-admin receives HTTP 403 attempting to read audit logs');

    // 2. Admin retrieves audit logs
    const resAuditLogs = await request('GET', '/api/admin/audit-logs', null, admin1Token);
    assert(resAuditLogs.status === 200, 'Admin can retrieve audit logs (HTTP 200)');
    assert(resAuditLogs.body.logs.length > 0, 'Audit log list contains recorded operations');
    assert(resAuditLogs.body.totalCount > 0, 'Total audit logs count populated');

    // 3. Verify actions recorded
    const actionsInLogs = resAuditLogs.body.logs.map((l) => l.action);
    assert(
      actionsInLogs.includes('USER_SUSPENDED'),
      'Audit log contains USER_SUSPENDED action'
    );
    assert(
      actionsInLogs.includes('USER_REACTIVATED'),
      'Audit log contains USER_REACTIVATED action'
    );
    assert(
      actionsInLogs.includes('PROJECT_REJECTED'),
      'Audit log contains PROJECT_REJECTED action'
    );
    assert(
      actionsInLogs.includes('UNIVERSITY_AUTHORIZED'),
      'Audit log contains UNIVERSITY_AUTHORIZED action'
    );
    assert(
      actionsInLogs.includes('UNIVERSITY_AUTHORIZATION_REVOKED'),
      'Audit log contains UNIVERSITY_AUTHORIZATION_REVOKED action'
    );

    // 4. Test filtering by action
    const resFilteredLogs = await request(
      'GET',
      '/api/admin/audit-logs?action=USER_SUSPENDED',
      null,
      admin1Token
    );
    assert(resFilteredLogs.status === 200, 'Audit logs filterable by action');
    assert(
      resFilteredLogs.body.logs.every((l) => l.action === 'USER_SUSPENDED'),
      'All returned logs match filter action'
    );

    // 5. Schema & API Immutability Protections
    console.log('   Testing audit log schema & API immutability enforcement...');
    const sampleLogId = resAuditLogs.body.logs[0]._id;

    // 5a. Schema hook blocks updateOne
    let updateOneBlocked = false;
    try {
      await AuditLog.updateOne({ _id: sampleLogId }, { description: 'Tampered Description' });
    } catch (err) {
      updateOneBlocked = err.message.includes('immutable');
    }
    assert(updateOneBlocked, 'AuditLog.updateOne is strictly blocked by schema immutability hook');

    // 5b. Schema hook blocks deleteOne
    let deleteOneBlocked = false;
    try {
      await AuditLog.deleteOne({ _id: sampleLogId });
    } catch (err) {
      deleteOneBlocked = err.message.includes('immutable');
    }
    assert(deleteOneBlocked, 'AuditLog.deleteOne is strictly blocked by schema immutability hook');

    // 5c. Schema hook blocks unprivileged deleteMany
    let deleteManyBlocked = false;
    try {
      await AuditLog.deleteMany({ action: 'USER_SUSPENDED' });
    } catch (err) {
      deleteManyBlocked = err.message.includes('immutable');
    }
    assert(deleteManyBlocked, 'AuditLog.deleteMany without cleanup option is strictly blocked by schema hook');

    // 5d. No application API route exists to update an audit log (HTTP 404)
    const resApiPut = await request(
      'PUT',
      `/api/admin/audit-logs/${sampleLogId}`,
      { description: 'Attempted API Tamper' },
      admin1Token
    );
    assert(resApiPut.status === 404, 'No application API endpoint exists to update audit logs (HTTP 404)');

    // 5e. No application API route exists to delete an audit log (HTTP 404)
    const resApiDelete = await request(
      'DELETE',
      `/api/admin/audit-logs/${sampleLogId}`,
      null,
      admin1Token
    );
    assert(resApiDelete.status === 404, 'No application API endpoint exists to delete audit logs (HTTP 404)');

    // -------------------------------------------------------------------------
    // TEST 8: Role Tampering Resistance
    // -------------------------------------------------------------------------
    console.log('\n--- Test 8: Role & Privilege Tampering Resistance ---');

    const resStudentTamperRole = await request(
      'PUT',
      '/api/profiles/student/me',
      {
        name: 'Hacker Student',
        role: 'admin',
        status: 'active',
        'universityProfile.isAuthorized': true,
      },
      studentToken
    );
    assert(resStudentTamperRole.status === 200, 'Profile update returns 200 for allowed fields');
    const checkedStudentUser = await User.findById(studentUser._id);
    assert(
      checkedStudentUser.role === 'student',
      'Normal user cannot alter their role through profile update endpoint'
    );

    // -------------------------------------------------------------------------
    // CLEANUP & TEARDOWN
    // -------------------------------------------------------------------------
    console.log('\n--- Teardown: Cleaning Test Fixtures ---');
    await Project.deleteMany({ _id: { $in: [projectOne._id, projectPending._id] } });
    await AuditLog.deleteMany(
      {
        $or: [
          { targetId: studentUser._id },
          { targetId: projectOne._id },
          { targetId: projectPending._id },
          { targetId: universityUser._id },
          { targetId: admin2._id },
          { actor: admin1._id },
        ],
      },
      { allowAuditCleanup: true }
    );
    await User.deleteMany({ email: { $regex: testPrefix } });
    console.log('Test fixtures cleaned up successfully.\n');

    console.log('================================================================');
    console.log(`🎉 ALL PHASE 7 ADMIN INTEGRATION TESTS PASSED: ${passedAssertions}/${totalAssertions}`);
    console.log('================================================================\n');
  } catch (error) {
    console.error('\n❌ Test suite execution failed:', error);
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close();
    }
    await mongoose.connection.close();
  }
}

runAdminTestSuite();
