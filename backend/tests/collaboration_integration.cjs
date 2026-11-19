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
  Milestone,
  Task,
  Deliverable,
  Notification,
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

async function runCollaborationTestSuite() {
  console.log('================================================================');
  console.log('🚀 TALENTGRID PHASE 6: COLLABORATION & NOTIFICATIONS INTEGRATION SUITE');
  console.log('================================================================\n');

  const connected = await connectDB();
  if (!connected) {
    console.error('❌ Failed to connect to MongoDB Atlas.');
    process.exit(1);
  }

  // Start HTTP server on dynamic port
  server = http.createServer(app);
  await new Promise((resolve) => server.listen(0, resolve));
  const port = server.address().port;
  baseUrl = `http://127.0.0.1:${port}`;
  console.log(`📡 Test server running on ${baseUrl}\n`);

  const timestamp = Date.now();
  const testUserIds = [];
  const testProjectIds = [];
  const testAppIds = [];
  const testEngagementIds = [];
  const testMilestoneIds = [];
  const testTaskIds = [];
  const testDeliverableIds = [];
  const testNotificationIds = [];

  let student1, student2, biz1, biz2, uni1;
  let student1Token, student2Token, biz1Token, biz2Token, uni1Token;
  let testProject, testApp;
  let engagementId, milestone1Id, milestone2Id, taskId, deliverableId;

  let passedTests = 0;
  let totalTests = 0;

  function assert(condition, message) {
    totalTests++;
    if (condition) {
      console.log(`  ✓ ${message}`);
      passedTests++;
    } else {
      console.error(`  ❌ FAILED: ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  try {
    // -------------------------------------------------------------
    // Setup Actors
    // -------------------------------------------------------------
    console.log('--- Step 0: Setting up Test Entities & Tokens ---');
    student1 = await User.create({
      name: `Student Collab ${timestamp}`,
      email: `student_collab_${timestamp}@lpu.in`,
      password: 'Password123!',
      role: 'student',
      studentProfile: {
        university: 'Lovely Professional University',
        registrationNumber: `126${timestamp.toString().slice(-5)}`,
        programme: 'B.Tech CSE',
        department: 'School of Computer Science',
        graduationYear: 2026,
        isVerified: true,
        skills: ['React', 'Node.js', 'Express', 'Tailwind CSS'],
      },
    });
    testUserIds.push(student1._id);

    student2 = await User.create({
      name: `Unrelated Student ${timestamp}`,
      email: `student_unrelated_${timestamp}@thapar.edu`,
      password: 'Password123!',
      role: 'student',
      studentProfile: {
        university: 'Thapar Institute',
        registrationNumber: `127${timestamp.toString().slice(-5)}`,
        programme: 'B.Tech IT',
        department: 'Computer Engineering',
        graduationYear: 2025,
        isVerified: true,
      },
    });
    testUserIds.push(student2._id);

    biz1 = await User.create({
      name: `Client Business ${timestamp}`,
      email: `biz_collab_${timestamp}@enterprise.org`,
      password: 'Password123!',
      role: 'business',
      businessProfile: {
        companyName: `Apex Software Labs ${timestamp}`,
        industry: 'FinTech',
        website: 'https://apexlabs.example.com',
      },
    });
    testUserIds.push(biz1._id);

    biz2 = await User.create({
      name: `Unrelated Business ${timestamp}`,
      email: `biz_unrelated_${timestamp}@corporate.com`,
      password: 'Password123!',
      role: 'business',
      businessProfile: {
        companyName: `Unrelated Corp ${timestamp}`,
        industry: 'Healthcare',
      },
    });
    testUserIds.push(biz2._id);

    uni1 = await User.create({
      name: `University Verifier ${timestamp}`,
      email: `uni_collab_${timestamp}@lpu.in`,
      password: 'Password123!',
      role: 'university',
      universityProfile: {
        institutionName: 'Lovely Professional University',
        officialEmailDomain: 'lpu.in',
        isAuthorized: true,
      },
    });
    testUserIds.push(uni1._id);

    student1Token = generateToken(student1);
    student2Token = generateToken(student2);
    biz1Token = generateToken(biz1);
    biz2Token = generateToken(biz2);
    uni1Token = generateToken(uni1);

    console.log('Actors created successfully.\n');

    // Setup Project & Application
    testProject = await Project.create({
      title: `E-Commerce Microfrontend Architecture ${timestamp}`,
      summary: 'Comprehensive React & Node.js frontend workspace implementation.',
      description: 'Comprehensive React & Node.js frontend workspace implementation with complete tests.',
      category: 'Web Development',
      skills: ['React', 'Node.js', 'Tailwind CSS'],
      budgetType: 'Fixed',
      minBudget: 15000,
      maxBudget: 25000,
      duration: '1-3 Months',
      applicationDeadline: new Date(Date.now() + 30 * 86400000),
      workMode: 'Remote',
      owner: biz1._id,
      companyName: biz1.businessProfile.companyName,
      status: 'Open',
      publishedAt: new Date(),
    });
    testProjectIds.push(testProject._id);

    testApp = await Application.create({
      project: testProject._id,
      student: student1._id,
      business: biz1._id,
      coverLetter: 'I am excited to build this microfrontend workspace with complete tests and verified milestones.',
      proposedBudget: 20000,
      estimatedDuration: '4 weeks',
      status: 'Pending',
      submittedAt: new Date(),
    });
    testAppIds.push(testApp._id);

    // -------------------------------------------------------------
    // Test Section 1: Application Accept -> Idempotent Engagement Creation
    // -------------------------------------------------------------
    console.log('--- Test Section 1: Application Accept & Engagement Initialization ---');
    const acceptRes1 = await request(
      'PATCH',
      `/api/applications/${testApp._id}/accept`,
      { feedback: 'Proposal accepted! Welcome to the workspace.' },
      biz1Token
    );

    assert(acceptRes1.status === 200, 'Accept application returns HTTP 200');
    assert(acceptRes1.body.success === true, 'Accept application response is success: true');
    assert(acceptRes1.body.data.status === 'Accepted', 'Application status updated to Accepted');
    const returnedEngagement = acceptRes1.body.engagement || acceptRes1.body.data.engagement;
    assert(Boolean(returnedEngagement), 'Engagement workspace was created and returned');

    engagementId = returnedEngagement._id || returnedEngagement.id;
    testEngagementIds.push(engagementId);

    // Check Notifications generated
    const notifications = await Notification.find({
      $or: [
        { recipient: student1._id },
        { recipient: biz1._id },
      ],
    });
    assert(notifications.length >= 2, 'In-app notifications emitted to both student and business upon acceptance');

    // Test Idempotent Acceptance Retry
    const acceptResRetry = await request(
      'PATCH',
      `/api/applications/${testApp._id}/accept`,
      { feedback: 'Retried acceptance' },
      biz1Token
    );
    assert(acceptResRetry.status === 200, 'Retried application accept returns HTTP 200');
    const retriedEngagement = acceptResRetry.body.engagement || acceptResRetry.body.data?.engagement;
    assert(
      Boolean(retriedEngagement) && (retriedEngagement._id || retriedEngagement.id).toString() === engagementId.toString(),
      'Retried accept returns existing engagement ID (strictly idempotent)'
    );

    const totalEngagementsForApp = await Engagement.countDocuments({ application: testApp._id });
    assert(totalEngagementsForApp === 1, 'Database unique constraint prevents duplicate engagements');
    console.log();

    // -------------------------------------------------------------
    // Test Section 2: Engagement Access Control & Workspace Isolation
    // -------------------------------------------------------------
    console.log('--- Test Section 2: Engagement Access Control & Tenant Isolation ---');
    const studentAccessRes = await request('GET', `/api/engagements/${engagementId}`, null, student1Token);
    assert(studentAccessRes.status === 200, 'Student contractor can access engagement workspace (HTTP 200)');
    assert(studentAccessRes.body.data.title === testProject.title, 'Engagement title matches project title');

    const bizAccessRes = await request('GET', `/api/engagements/${engagementId}`, null, biz1Token);
    assert(bizAccessRes.status === 200, 'Business client can access engagement workspace (HTTP 200)');

    const unrelatedStudentRes = await request('GET', `/api/engagements/${engagementId}`, null, student2Token);
    assert(unrelatedStudentRes.status === 403, 'Unrelated student blocked from accessing private workspace (HTTP 403)');

    const unrelatedBizRes = await request('GET', `/api/engagements/${engagementId}`, null, biz2Token);
    assert(unrelatedBizRes.status === 403, 'Unrelated business blocked from accessing private workspace (HTTP 403)');

    const universityAccessRes = await request('GET', `/api/engagements/${engagementId}`, null, uni1Token);
    assert(universityAccessRes.status === 403, 'University verifiers blocked from private project workspace (HTTP 403)');
    console.log();

    // -------------------------------------------------------------
    // Test Section 3: Milestone Lifecycle & Deliverable Dependency
    // -------------------------------------------------------------
    console.log('--- Test Section 3: Milestone Creation & Status Enforcement ---');
    // Student cannot create milestone
    const studentCreateMsRes = await request(
      'POST',
      '/api/milestones',
      {
        engagement: engagementId,
        title: 'Unauthorized Milestone by Student',
        sequenceNumber: 1,
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      },
      student1Token
    );
    assert(studentCreateMsRes.status === 403, 'Student cannot create milestones (HTTP 403)');

    // Business creates Milestone 1
    const createMs1Res = await request(
      'POST',
      '/api/milestones',
      {
        engagement: engagementId,
        title: 'Sprint 1: UI Foundation & Layout',
        description: 'Complete high-fidelity responsive header, sidebar, and dashboard grid.',
        sequenceNumber: 1,
        dueDate: new Date(Date.now() + 7 * 86400000).toISOString(),
      },
      biz1Token
    );
    assert(createMs1Res.status === 201, 'Business successfully creates Milestone 1 (HTTP 201)');
    milestone1Id = createMs1Res.body.data._id;
    testMilestoneIds.push(milestone1Id);

    // Business creates Milestone 2
    const createMs2Res = await request(
      'POST',
      '/api/milestones',
      {
        engagement: engagementId,
        title: 'Sprint 2: Backend Integration & Verification',
        description: 'Implement API controllers and integration test suites.',
        sequenceNumber: 2,
        dueDate: new Date(Date.now() + 14 * 86400000).toISOString(),
      },
      biz1Token
    );
    assert(createMs2Res.status === 201, 'Business successfully creates Milestone 2 (HTTP 201)');
    milestone2Id = createMs2Res.body.data._id;
    testMilestoneIds.push(milestone2Id);

    // Business cannot approve milestone without approved deliverable
    const prematureApproveRes = await request(
      'PATCH',
      `/api/milestones/${milestone1Id}/status`,
      { status: 'Approved' },
      biz1Token
    );
    assert(prematureApproveRes.status === 400, 'Approving milestone without approved deliverable fails (HTTP 400)');
    console.log();

    // -------------------------------------------------------------
    // Test Section 4: Task Board & Status Transitions
    // -------------------------------------------------------------
    console.log('--- Test Section 4: Task Board Management & Status Transitions ---');
    const createTaskRes = await request(
      'POST',
      '/api/tasks',
      {
        engagement: engagementId,
        milestone: milestone1Id,
        title: 'Develop Responsive Navigation Drawer',
        description: 'Implement accessible Tailwind CSS drawer with mobile support.',
        priority: 'High',
        status: 'Todo',
        assignedTo: student1._id,
        dueDate: new Date(Date.now() + 3 * 86400000).toISOString(),
      },
      biz1Token
    );
    assert(createTaskRes.status === 201, 'Business creates Task 1 linked to Milestone 1 (HTTP 201)');
    taskId = createTaskRes.body.data._id;
    testTaskIds.push(taskId);

    // Student moves task: Todo -> In Progress
    const taskMove1 = await request('PATCH', `/api/tasks/${taskId}/status`, { status: 'In Progress' }, student1Token);
    assert(taskMove1.status === 200, 'Student moves task to In Progress (HTTP 200)');
    assert(taskMove1.body.data.status === 'In Progress', 'Task status is In Progress');

    // Student moves task: In Progress -> In Review
    const taskMove2 = await request('PATCH', `/api/tasks/${taskId}/status`, { status: 'In Review' }, student1Token);
    assert(taskMove2.status === 200, 'Student moves task to In Review (HTTP 200)');

    // Student moves task: In Review -> Completed
    const taskMove3 = await request('PATCH', `/api/tasks/${taskId}/status`, { status: 'Completed' }, student1Token);
    assert(taskMove3.status === 200, 'Student completes task (HTTP 200)');
    assert(taskMove3.body.data.status === 'Completed', 'Task status is Completed');

    // Retrieve tasks with kanban counts
    const getTasksRes = await request('GET', `/api/tasks/engagement/${engagementId}`, null, student1Token);
    assert(getTasksRes.status === 200, 'Retrieve tasks for engagement succeeds');
    assert(getTasksRes.body.counts.completed === 1, 'Kanban board completed count reflects 1 completed task');
    console.log();

    // -------------------------------------------------------------
    // Test Section 5: Deliverable Submission, Revisions & Review
    // -------------------------------------------------------------
    console.log('--- Test Section 5: Deliverable Submission, Revision Versioning & Review ---');
    // Student submits Deliverable 1
    const submitDel1Res = await request(
      'POST',
      '/api/deliverables',
      {
        engagement: engagementId,
        milestone: milestone1Id,
        title: 'Frontend Component Library v1',
        description: 'Complete UI component implementation with Storybook documentation.',
        submissionUrl: 'https://github.com/talentgrid/ecommerce-frontend/tree/v1.0.0',
      },
      student1Token
    );
    assert(submitDel1Res.status === 201, 'Student submits initial Deliverable 1 (HTTP 201)');
    assert(submitDel1Res.body.data.version === 1, 'Initial deliverable has version 1');
    deliverableId = submitDel1Res.body.data._id;
    testDeliverableIds.push(deliverableId);

    // Student cannot self-approve deliverable
    const selfApproveRes = await request(
      'PATCH',
      `/api/deliverables/${deliverableId}/review`,
      { status: 'Approved' },
      student1Token
    );
    assert(selfApproveRes.status === 403, 'Student cannot self-approve deliverable (HTTP 403)');

    // Business requests revision with feedback
    const reqRevisionRes = await request(
      'PATCH',
      `/api/deliverables/${deliverableId}/review`,
      {
        status: 'Revision Requested',
        feedback: 'Please enhance accessibility contrast on dark mode toggle button.',
      },
      biz1Token
    );
    assert(reqRevisionRes.status === 200, 'Business requests revision with feedback (HTTP 200)');
    assert(reqRevisionRes.body.data.status === 'Revision Requested', 'Deliverable status is Revision Requested');

    // Student submits revision
    const submitRevRes = await request(
      'POST',
      `/api/deliverables/${deliverableId}/revisions`,
      {
        submissionUrl: 'https://github.com/talentgrid/ecommerce-frontend/tree/v1.1.0-revised',
        description: 'Updated button contrast ratios according to WCAG 2.1 AA standards.',
      },
      student1Token
    );
    assert(submitRevRes.status === 200, 'Student submits revision (HTTP 200)');
    assert(submitRevRes.body.data.version === 2, 'Deliverable version incremented to 2');
    assert(submitRevRes.body.data.revisions.length === 1, 'Previous revision archived in history array');
    assert(submitRevRes.body.data.status === 'Submitted', 'Deliverable returned to Submitted status');

    // Business approves revised deliverable
    const approveDelRes = await request(
      'PATCH',
      `/api/deliverables/${deliverableId}/review`,
      {
        status: 'Approved',
        feedback: 'Contrast issues resolved. Excellent work!',
      },
      biz1Token
    );
    assert(approveDelRes.status === 200, 'Business approves revised deliverable (HTTP 200)');
    assert(approveDelRes.body.data.status === 'Approved', 'Deliverable status is Approved');

    // Milestone 1 auto-approved or now allowed to be marked Approved
    const milestone1Doc = await Milestone.findById(milestone1Id);
    assert(milestone1Doc.status === 'Approved', 'Milestone 1 status updated to Approved following deliverable approval');
    console.log();

    // -------------------------------------------------------------
    // Test Section 6: Completion Workflow & Deliverable Validation
    // -------------------------------------------------------------
    console.log('--- Test Section 6: Engagement Completion Workflow ---');
    // Cannot complete engagement because Milestone 2 is unapproved
    const prematureCompleteRes = await request(
      'PATCH',
      `/api/engagements/${engagementId}/status`,
      { status: 'Completed' },
      biz1Token
    );
    assert(prematureCompleteRes.status === 400, 'Cannot complete engagement with unapproved milestones (HTTP 400)');

    // Submit and approve Milestone 2 deliverable
    const submitDel2Res = await request(
      'POST',
      '/api/deliverables',
      {
        engagement: engagementId,
        milestone: milestone2Id,
        title: 'Backend API Integration & Tests',
        description: 'Comprehensive test reports with 100% test coverage.',
        submissionUrl: 'https://github.com/talentgrid/ecommerce-backend/tree/v1.0.0',
      },
      student1Token
    );
    const del2Id = submitDel2Res.body.data._id;
    testDeliverableIds.push(del2Id);

    await request(
      'PATCH',
      `/api/deliverables/${del2Id}/review`,
      { status: 'Approved', feedback: 'All tests pass.' },
      biz1Token
    );

    // Complete engagement now that all milestones are approved
    const completeEngagementRes = await request(
      'PATCH',
      `/api/engagements/${engagementId}/status`,
      { status: 'Completed' },
      biz1Token
    );
    assert(completeEngagementRes.status === 200, 'Business successfully completes engagement (HTTP 200)');
    assert(completeEngagementRes.body.data.status === 'Completed', 'Engagement status is Completed');
    console.log();

    // -------------------------------------------------------------
    // Test Section 7: Notification Management Endpoints
    // -------------------------------------------------------------
    console.log('--- Test Section 7: Notification Queries & Read Actions ---');
    const unreadCountRes = await request('GET', '/api/notifications/unread-count', null, student1Token);
    assert(unreadCountRes.status === 200, 'Get unread notification count returns HTTP 200');
    assert(unreadCountRes.body.count > 0, 'Student has pending unread notifications');

    const notifsListRes = await request('GET', '/api/notifications', null, student1Token);
    assert(notifsListRes.status === 200, 'Get notifications list returns HTTP 200');
    assert(Array.isArray(notifsListRes.body.data), 'Notifications data is returned as an array');

    const firstNotifId = notifsListRes.body.data[0]._id;
    const markSingleRes = await request('PATCH', `/api/notifications/${firstNotifId}/read`, null, student1Token);
    assert(markSingleRes.status === 200, 'Mark single notification as read succeeds (HTTP 200)');
    assert(markSingleRes.body.data.isRead === true, 'Notification isRead flag set to true');

    const markAllRes = await request('PATCH', '/api/notifications/read-all', null, student1Token);
    assert(markAllRes.status === 200, 'Mark all notifications as read succeeds (HTTP 200)');

    const finalUnreadRes = await request('GET', '/api/notifications/unread-count', null, student1Token);
    assert(finalUnreadRes.body.count === 0, 'Unread notification count is now 0');
    console.log();

    console.log('================================================================');
    console.log(`🎉 ALL ${passedTests}/${totalTests} COLLABORATION INTEGRATION TESTS PASSED!`);
    console.log('================================================================\n');

  } catch (error) {
    console.error('❌ Test suite encountered an error:', error);
    process.exitCode = 1;
  } finally {
    // -------------------------------------------------------------
    // Teardown & Cleanup
    // -------------------------------------------------------------
    console.log('--- Teardown: Cleaning up test artifacts from MongoDB Atlas ---');
    try {
      if (testNotificationIds.length > 0 || testUserIds.length > 0) {
        await Notification.deleteMany({
          $or: [
            { recipient: { $in: testUserIds } },
            { sender: { $in: testUserIds } },
          ],
        });
      }
      if (testDeliverableIds.length > 0) {
        await Deliverable.deleteMany({ _id: { $in: testDeliverableIds } });
      }
      if (testTaskIds.length > 0) {
        await Task.deleteMany({ _id: { $in: testTaskIds } });
      }
      if (testMilestoneIds.length > 0) {
        await Milestone.deleteMany({ _id: { $in: testMilestoneIds } });
      }
      if (testEngagementIds.length > 0) {
        await Engagement.deleteMany({ _id: { $in: testEngagementIds } });
      }
      if (testAppIds.length > 0) {
        await Application.deleteMany({ _id: { $in: testAppIds } });
      }
      if (testProjectIds.length > 0) {
        await Project.deleteMany({ _id: { $in: testProjectIds } });
      }
      if (testUserIds.length > 0) {
        await User.deleteMany({ _id: { $in: testUserIds } });
      }
      console.log('Cleanup completed successfully.');
    } catch (cleanupErr) {
      console.error('Teardown warning:', cleanupErr.message);
    }

    if (server) {
      await new Promise((resolve) => server.close(resolve));
    }
    await mongoose.connection.close();
  }
}

runCollaborationTestSuite();
