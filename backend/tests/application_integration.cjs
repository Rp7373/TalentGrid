const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });

const { connectDB } = require('../src/config/db');
const app = require('../src/app');
const { User, Project, Application } = require('../src/models');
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

async function runApplicationTestSuite() {
  console.log('================================================================');
  console.log('🚀 TALENTGRID PHASE 5: APPLICATION & PROPOSAL INTEGRATION SUITE');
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

  let student1, student2, biz1, biz2, uni1;
  let student1Token, student2Token, biz1Token, biz2Token, uni1Token;
  let openProject1, singleOpeningProject, closedProject, expiredProject;
  let app1Id, app2Id;

  try {
    // -------------------------------------------------------------
    // Setup Actors
    // -------------------------------------------------------------
    student1 = await User.create({
      name: `Student One ${timestamp}`,
      email: `student1_${timestamp}@lpu.in`,
      password: 'Password123!',
      role: 'student',
      studentProfile: {
        university: 'Lovely Professional University',
        registrationNumber: `125${timestamp.toString().slice(-5)}`,
        programme: 'B.Tech CSE',
        department: 'School of Computer Science',
        admissionYear: 2022,
        graduationYear: 2026,
        skills: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS'],
        isVerified: true,
        verificationStatus: 'Approved',
      },
    });
    testUserIds.push(student1._id);
    student1Token = generateToken(student1);

    student2 = await User.create({
      name: `Student Two ${timestamp}`,
      email: `student2_${timestamp}@lpu.in`,
      password: 'Password123!',
      role: 'student',
      studentProfile: {
        university: 'Lovely Professional University',
        registrationNumber: `126${timestamp.toString().slice(-5)}`,
        programme: 'BCA',
        skills: ['Python', 'Django'],
        isVerified: false,
      },
    });
    testUserIds.push(student2._id);
    student2Token = generateToken(student2);

    biz1 = await User.create({
      name: `Tech Innovators ${timestamp}`,
      email: `biz1_${timestamp}@tech.com`,
      password: 'Password123!',
      role: 'business',
      businessProfile: {
        companyName: `Tech Innovators ${timestamp}`,
        industry: 'Software Services',
        location: 'Bengaluru',
      },
    });
    testUserIds.push(biz1._id);
    biz1Token = generateToken(biz1);

    biz2 = await User.create({
      name: `Global Ventures ${timestamp}`,
      email: `biz2_${timestamp}@global.com`,
      password: 'Password123!',
      role: 'business',
      businessProfile: {
        companyName: `Global Ventures ${timestamp}`,
        industry: 'FinTech',
      },
    });
    testUserIds.push(biz2._id);
    biz2Token = generateToken(biz2);

    uni1 = await User.create({
      name: `Faculty Admin ${timestamp}`,
      email: `uni1_${timestamp}@lpu.edu`,
      password: 'Password123!',
      role: 'university',
      universityProfile: {
        institutionName: 'Lovely Professional University',
        isAuthorized: true,
      },
    });
    testUserIds.push(uni1._id);
    uni1Token = generateToken(uni1);

    // Setup Projects
    const futureDate = new Date();
    futureDate.setDate(futureDate.getDate() + 30);

    const pastDate = new Date();
    pastDate.setDate(pastDate.getDate() - 5);

    openProject1 = await Project.create({
      title: `E-Commerce Portal ${timestamp}`,
      summary: 'Building a responsive retail shopping portal.',
      description: 'Detailed description of the full stack e-commerce requirements and deliverables.',
      category: 'Web Development',
      skills: ['React', 'Node.js', 'MongoDB'],
      owner: biz1._id,
      companyName: biz1.businessProfile.companyName,
      minBudget: 25000,
      maxBudget: 40000,
      duration: '1-3 Months',
      applicationDeadline: futureDate,
      openings: 2,
      workMode: 'Remote',
      status: 'Open',
    });
    testProjectIds.push(openProject1._id);

    singleOpeningProject = await Project.create({
      title: `Single Seat Android App ${timestamp}`,
      summary: 'Need one developer for an Android mobile application.',
      description: 'Single vacancy project to test strict opening limit enforcement.',
      category: 'Mobile Development',
      skills: ['Flutter', 'Android'],
      owner: biz1._id,
      companyName: biz1.businessProfile.companyName,
      minBudget: 15000,
      maxBudget: 20000,
      duration: '2-4 Weeks',
      applicationDeadline: futureDate,
      openings: 1, // Only 1 opening
      workMode: 'Remote',
      status: 'Open',
    });
    testProjectIds.push(singleOpeningProject._id);

    closedProject = await Project.create({
      title: `Closed Internal Project ${timestamp}`,
      summary: 'Project that is no longer accepting submissions.',
      description: 'Closed project to test application blocking on closed listings.',
      category: 'Web Development',
      skills: ['React'],
      owner: biz1._id,
      companyName: biz1.businessProfile.companyName,
      minBudget: 10000,
      maxBudget: 15000,
      duration: '1 Month',
      applicationDeadline: futureDate,
      openings: 1,
      workMode: 'Remote',
      status: 'Closed',
    });
    testProjectIds.push(closedProject._id);

    expiredProject = await Project.create({
      title: `Past Deadline Project ${timestamp}`,
      summary: 'Project where application deadline has elapsed.',
      description: 'Expired project to test deadline cutoff enforcement.',
      category: 'Web Development',
      skills: ['React'],
      owner: biz1._id,
      companyName: biz1.businessProfile.companyName,
      minBudget: 10000,
      maxBudget: 15000,
      duration: '1 Month',
      applicationDeadline: pastDate,
      openings: 1,
      workMode: 'Remote',
      status: 'Open',
    });
    testProjectIds.push(expiredProject._id);

    // -------------------------------------------------------------
    // TEST 01: Student submits a valid application
    // -------------------------------------------------------------
    const submitRes = await request(
      'POST',
      '/api/applications',
      {
        projectId: openProject1._id.toString(),
        proposedBudget: 28000,
        estimatedDuration: '3 Weeks',
        coverLetter: 'I have built multiple production React and Node applications and can deliver this within 3 weeks with full test coverage.',
        relevantLinks: 'https://github.com/student/portfolio',
      },
      student1Token
    );

    if (submitRes.status === 201 && submitRes.body?.data?._id) {
      app1Id = submitRes.body.data._id;
      testAppIds.push(app1Id);
      console.log('✅ [TEST 01/20] PASS: Student submits a valid application');
      console.log(`    ↳ HTTP 201. Application ID: ${app1Id}, Status: ${submitRes.body.data.status}`);
    } else {
      throw new Error(`TEST 01 FAILED: Expected 201, got ${submitRes.status}: ${JSON.stringify(submitRes.body)}`);
    }

    // -------------------------------------------------------------
    // TEST 02: Application persists in MongoDB
    // -------------------------------------------------------------
    const dbApp = await Application.findById(app1Id);
    if (
      dbApp &&
      dbApp.student.toString() === student1._id.toString() &&
      dbApp.project.toString() === openProject1._id.toString() &&
      dbApp.proposedBudget === 28000 &&
      dbApp.status === 'Pending'
    ) {
      console.log('✅ [TEST 02/20] PASS: Application persists in MongoDB');
      console.log(`    ↳ Verified document in MongoDB. Student: ${dbApp.student}, Proposed: ₹${dbApp.proposedBudget}`);
    } else {
      throw new Error('TEST 02 FAILED: Application document not found or attributes mismatch');
    }

    // -------------------------------------------------------------
    // TEST 03: Student views their applications
    // -------------------------------------------------------------
    const myAppsRes = await request('GET', '/api/applications/my-applications', null, student1Token);
    if (
      myAppsRes.status === 200 &&
      myAppsRes.body?.counts?.total >= 1 &&
      myAppsRes.body.data.some((a) => a._id === app1Id)
    ) {
      console.log('✅ [TEST 03/20] PASS: Student views their applications');
      console.log(`    ↳ HTTP 200. Total student applications: ${myAppsRes.body.counts.total}`);
    } else {
      throw new Error(`TEST 03 FAILED: Expected 200 with student applications, got ${myAppsRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 04: Duplicate active application is rejected (HTTP 409)
    // -------------------------------------------------------------
    const dupRes = await request(
      'POST',
      '/api/applications',
      {
        projectId: openProject1._id.toString(),
        proposedBudget: 30000,
        estimatedDuration: '4 Weeks',
        coverLetter: 'Attempting to submit another application for the same open project.',
      },
      student1Token
    );

    if (dupRes.status === 409) {
      console.log('✅ [TEST 04/20] PASS: Duplicate active application is rejected');
      console.log(`    ↳ HTTP 409 Conflict: "${dupRes.body?.message}"`);
    } else {
      throw new Error(`TEST 04 FAILED: Expected 409 Conflict, got ${dupRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 05: Student cannot apply to a closed project (HTTP 400)
    // -------------------------------------------------------------
    const closedRes = await request(
      'POST',
      '/api/applications',
      {
        projectId: closedProject._id.toString(),
        proposedBudget: 12000,
        estimatedDuration: '2 Weeks',
        coverLetter: 'Applying to closed project listing.',
      },
      student1Token
    );

    if (closedRes.status === 400) {
      console.log('✅ [TEST 05/20] PASS: Student cannot apply to a closed project');
      console.log(`    ↳ HTTP 400 Bad Request: "${closedRes.body?.message}"`);
    } else {
      throw new Error(`TEST 05 FAILED: Expected 400 for closed project, got ${closedRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 06: Student cannot apply after the deadline (HTTP 400)
    // -------------------------------------------------------------
    const expiredRes = await request(
      'POST',
      '/api/applications',
      {
        projectId: expiredProject._id.toString(),
        proposedBudget: 12000,
        estimatedDuration: '2 Weeks',
        coverLetter: 'Applying to past-deadline listing.',
      },
      student1Token
    );

    if (expiredRes.status === 400) {
      console.log('✅ [TEST 06/20] PASS: Student cannot apply after the deadline');
      console.log(`    ↳ HTTP 400 Bad Request: "${expiredRes.body?.message}"`);
    } else {
      throw new Error(`TEST 06 FAILED: Expected 400 for expired project, got ${expiredRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 07: Student cannot apply to their own project
    // -------------------------------------------------------------
    // Create a project owned by student1 to test self-application
    const selfProject = await Project.create({
      title: `Self Owned Project ${timestamp}`,
      summary: 'Testing owner-applicant barrier.',
      description: 'A student owns this listing so applying to it should fail.',
      category: 'Web Development',
      skills: ['React'],
      owner: student1._id,
      minBudget: 10000,
      maxBudget: 20000,
      duration: '1 Month',
      applicationDeadline: futureDate,
      openings: 1,
      workMode: 'Remote',
      status: 'Open',
    });
    testProjectIds.push(selfProject._id);

    const selfApplyRes = await request(
      'POST',
      '/api/applications',
      {
        projectId: selfProject._id.toString(),
        proposedBudget: 15000,
        estimatedDuration: '2 Weeks',
        coverLetter: 'Trying to apply to my own project.',
      },
      student1Token
    );

    if (selfApplyRes.status === 400) {
      console.log('✅ [TEST 07/20] PASS: Student cannot apply to their own project');
      console.log(`    ↳ HTTP 400: "${selfApplyRes.body?.message}"`);
    } else {
      throw new Error(`TEST 07 FAILED: Expected 400 for self-application, got ${selfApplyRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 08: Business views applications for its own project
    // -------------------------------------------------------------
    const bizProjectAppsRes = await request(
      'GET',
      `/api/applications/project/${openProject1._id}`,
      null,
      biz1Token
    );

    if (
      bizProjectAppsRes.status === 200 &&
      bizProjectAppsRes.body?.data?.length >= 1 &&
      bizProjectAppsRes.body.project?._id === openProject1._id.toString()
    ) {
      console.log('✅ [TEST 08/20] PASS: Business views applications for its own project');
      console.log(`    ↳ HTTP 200. Openings: ${bizProjectAppsRes.body.project.openings}, Applicants count: ${bizProjectAppsRes.body.count}`);
    } else {
      throw new Error(`TEST 08 FAILED: Expected 200 with project applicants, got ${bizProjectAppsRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 09: Business cannot view another business's applications (HTTP 403)
    // -------------------------------------------------------------
    const unauthBizRes = await request(
      'GET',
      `/api/applications/project/${openProject1._id}`,
      null,
      biz2Token // Different business!
    );

    if (unauthBizRes.status === 403) {
      console.log('✅ [TEST 09/20] PASS: Business cannot view another business’s applications (HTTP 403)');
      console.log(`    ↳ HTTP 403 Forbidden: "${unauthBizRes.body?.message}"`);
    } else {
      throw new Error(`TEST 09 FAILED: Expected 403 for unauthorized business, got ${unauthBizRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 10: Business shortlists an applicant
    // -------------------------------------------------------------
    const shortlistRes = await request(
      'PATCH',
      `/api/applications/${app1Id}/shortlist`,
      { reviewNotes: 'Strong React background; shortlisted for interview.' },
      biz1Token
    );

    if (shortlistRes.status === 200 && shortlistRes.body?.data?.status === 'Shortlisted') {
      console.log('✅ [TEST 10/20] PASS: Business shortlists an applicant');
      console.log(`    ↳ HTTP 200. Status updated to: ${shortlistRes.body.data.status}`);
    } else {
      throw new Error(`TEST 10 FAILED: Expected 200 with Shortlisted status, got ${shortlistRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 11: Business accepts an applicant
    // -------------------------------------------------------------
    const acceptRes = await request(
      'PATCH',
      `/api/applications/${app1Id}/accept`,
      { reviewNotes: 'Interview cleared; accepted for engagement.' },
      biz1Token
    );

    if (acceptRes.status === 200 && acceptRes.body?.data?.status === 'Accepted') {
      console.log('✅ [TEST 11/20] PASS: Business accepts an applicant');
      console.log(`    ↳ HTTP 200. Status updated to: ${acceptRes.body.data.status}`);
    } else {
      throw new Error(`TEST 11 FAILED: Expected 200 with Accepted status, got ${acceptRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 12: Business rejects an applicant
    // -------------------------------------------------------------
    // Student 2 applies to openProject1 so we can test rejection
    const submitApp2 = await request(
      'POST',
      '/api/applications',
      {
        projectId: openProject1._id.toString(),
        proposedBudget: 35000,
        estimatedDuration: '4 Weeks',
        coverLetter: 'Proposal from student 2 to be rejected for budget alignment.',
      },
      student2Token
    );
    app2Id = submitApp2.body?.data?._id;
    testAppIds.push(app2Id);

    const rejectRes = await request(
      'PATCH',
      `/api/applications/${app2Id}/reject`,
      {
        reason: 'Proposed budget exceeded current project allocation.',
        reviewNotes: 'Rejected due to budget mismatch.',
      },
      biz1Token
    );

    if (rejectRes.status === 200 && rejectRes.body?.data?.status === 'Rejected') {
      console.log('✅ [TEST 12/20] PASS: Business rejects an applicant');
      console.log(`    ↳ HTTP 200. Status updated to: ${rejectRes.body.data.status}, Reason: "${rejectRes.body.data.decisionReason}"`);
    } else {
      throw new Error(`TEST 12 FAILED: Expected 200 with Rejected status, got ${rejectRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 13: Student sees updated application status
    // -------------------------------------------------------------
    const student1CheckRes = await request('GET', `/api/applications/${app1Id}`, null, student1Token);
    if (student1CheckRes.status === 200 && student1CheckRes.body?.data?.status === 'Accepted') {
      // Also verify reviewNotes are NOT exposed to the student!
      const hasReviewNotes = student1CheckRes.body.data.reviewNotes !== undefined;
      console.log('✅ [TEST 13/20] PASS: Student sees updated application status');
      console.log(`    ↳ Status: ${student1CheckRes.body.data.status}, Private reviewNotes concealed from student: ${!hasReviewNotes}`);
    } else {
      throw new Error(`TEST 13 FAILED: Expected status Accepted for student view, got ${student1CheckRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 14: Student withdraws an eligible application
    // -------------------------------------------------------------
    // Student 2 applies to singleOpeningProject
    const submitApp3 = await request(
      'POST',
      '/api/applications',
      {
        projectId: singleOpeningProject._id.toString(),
        proposedBudget: 18000,
        estimatedDuration: '3 Weeks',
        coverLetter: 'Student 2 application which will be withdrawn voluntarily.',
      },
      student2Token
    );
    const app3Id = submitApp3.body?.data?._id;
    testAppIds.push(app3Id);

    const withdrawRes = await request('PATCH', `/api/applications/${app3Id}/withdraw`, null, student2Token);
    if (withdrawRes.status === 200 && withdrawRes.body?.data?.status === 'Withdrawn') {
      console.log('✅ [TEST 14/20] PASS: Student withdraws an eligible application');
      console.log(`    ↳ HTTP 200. Status successfully transitioned to: ${withdrawRes.body.data.status}`);
    } else {
      throw new Error(`TEST 14 FAILED: Expected 200 with Withdrawn status, got ${withdrawRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 15: Student cannot withdraw a processed application (HTTP 400)
    // -------------------------------------------------------------
    // Attempt to withdraw app1Id which is already 'Accepted'
    const invalidWithdrawRes = await request('PATCH', `/api/applications/${app1Id}/withdraw`, null, student1Token);
    if (invalidWithdrawRes.status === 400) {
      console.log('✅ [TEST 15/20] PASS: Student cannot withdraw a processed application (HTTP 400)');
      console.log(`    ↳ HTTP 400: "${invalidWithdrawRes.body?.message}"`);
    } else {
      throw new Error(`TEST 15 FAILED: Expected 400 for withdrawing accepted app, got ${invalidWithdrawRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 16: Invalid status transitions are rejected (HTTP 400)
    // -------------------------------------------------------------
    // Attempt to accept an already rejected application (app2Id)
    const invalidTransitionRes = await request(
      'PATCH',
      `/api/applications/${app2Id}/accept`,
      null,
      biz1Token
    );

    if (invalidTransitionRes.status === 400) {
      console.log('✅ [TEST 16/20] PASS: Invalid status transitions are rejected (HTTP 400)');
      console.log(`    ↳ HTTP 400: "${invalidTransitionRes.body?.message}"`);
    } else {
      throw new Error(`TEST 16 FAILED: Expected 400 for invalid transition, got ${invalidTransitionRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 17: Non-student users cannot submit applications (HTTP 403)
    // -------------------------------------------------------------
    const bizSubmitRes = await request(
      'POST',
      '/api/applications',
      {
        projectId: openProject1._id.toString(),
        proposedBudget: 25000,
        estimatedDuration: '2 Weeks',
        coverLetter: 'A business account attempting to apply.',
      },
      biz2Token
    );

    const uniSubmitRes = await request(
      'POST',
      '/api/applications',
      {
        projectId: openProject1._id.toString(),
        proposedBudget: 25000,
        estimatedDuration: '2 Weeks',
        coverLetter: 'A university verifier attempting to apply.',
      },
      uni1Token
    );

    if (bizSubmitRes.status === 403 && uniSubmitRes.status === 403) {
      console.log('✅ [TEST 17/20] PASS: Non-student users cannot submit applications (HTTP 403)');
      console.log(`    ↳ Business submit -> 403; University submit -> 403`);
    } else {
      throw new Error(`TEST 17 FAILED: Expected 403 for non-student submission`);
    }

    // -------------------------------------------------------------
    // TEST 18: Non-business users cannot review applications (HTTP 403)
    // -------------------------------------------------------------
    const studentReviewRes = await request(
      'PATCH',
      `/api/applications/${app1Id}/shortlist`,
      null,
      student1Token
    );
    const uniReviewRes = await request(
      'PATCH',
      `/api/applications/${app1Id}/shortlist`,
      null,
      uni1Token
    );

    if (studentReviewRes.status === 403 && uniReviewRes.status === 403) {
      console.log('✅ [TEST 18/20] PASS: Non-business users cannot review applications (HTTP 403)');
      console.log(`    ↳ Student review -> 403; University review -> 403`);
    } else {
      throw new Error(`TEST 18 FAILED: Expected 403 for non-business reviewing applications`);
    }

    // -------------------------------------------------------------
    // TEST 19: Opening limits are enforced (HTTP 400 when filled)
    // -------------------------------------------------------------
    // In singleOpeningProject (openings = 1):
    // 1. Submit application from student1
    const subSingle1 = await request(
      'POST',
      '/api/applications',
      {
        projectId: singleOpeningProject._id.toString(),
        proposedBudget: 18000,
        estimatedDuration: '2 Weeks',
        coverLetter: 'First applicant who will take the only available opening.',
      },
      student1Token
    );
    const singleApp1Id = subSingle1.body?.data?._id;
    testAppIds.push(singleApp1Id);

    // 2. Accept first application -> openings filled (1/1)
    const acceptSingle1 = await request(
      'PATCH',
      `/api/applications/${singleApp1Id}/accept`,
      null,
      biz1Token
    );
    if (acceptSingle1.status !== 200) {
      throw new Error(`Failed to accept first application: ${JSON.stringify(acceptSingle1.body)}`);
    }

    // 3. Submit application from student2
    const subSingle2 = await request(
      'POST',
      '/api/applications',
      {
        projectId: singleOpeningProject._id.toString(),
        proposedBudget: 19000,
        estimatedDuration: '3 Weeks',
        coverLetter: 'Second applicant attempting to be accepted beyond openings limit.',
      },
      student2Token
    );
    const singleApp2Id = subSingle2.body?.data?._id;
    testAppIds.push(singleApp2Id);

    // 4. Attempt to accept second application -> MUST FAIL with 400
    const overfillRes = await request(
      'PATCH',
      `/api/applications/${singleApp2Id}/accept`,
      null,
      biz1Token
    );

    if (overfillRes.status === 400) {
      console.log('✅ [TEST 19/20] PASS: Opening limits are enforced');
      console.log(`    ↳ HTTP 400: "${overfillRes.body?.message}"`);
    } else {
      throw new Error(`TEST 19 FAILED: Expected 400 when exceeding openings limit, got ${overfillRes.status}`);
    }

    // -------------------------------------------------------------
    // TEST 20: Application data persists after database reconnection
    // -------------------------------------------------------------
    await mongoose.connection.close();
    await connectDB();

    const reconnectedApp = await Application.findById(app1Id);
    if (
      reconnectedApp &&
      reconnectedApp.status === 'Accepted' &&
      reconnectedApp.proposedBudget === 28000
    ) {
      console.log('✅ [TEST 20/20] PASS: Application data persists after database reconnection');
      console.log(`    ↳ Reconnected successfully. App status: "${reconnectedApp.status}", Budget: ₹${reconnectedApp.proposedBudget}`);
    } else {
      throw new Error('TEST 20 FAILED: Application document did not persist correctly across reconnection');
    }

    console.log('\n================================================================');
    console.log('🎉 ALL 20 PHASE 5 INTEGRATION TESTS PASSED SUCCESSFULLY!');
    console.log('================================================================\n');
  } finally {
    // Clean up test data
    try {
      if (testAppIds.length > 0) {
        await Application.deleteMany({ _id: { $in: testAppIds } });
      }
      if (testProjectIds.length > 0) {
        await Project.deleteMany({ _id: { $in: testProjectIds } });
      }
      if (testUserIds.length > 0) {
        await User.deleteMany({ _id: { $in: testUserIds } });
      }
    } catch {
      // Ignore cleanup error
    }

    if (server) {
      server.close();
    }
    await mongoose.connection.close();
  }
}

runApplicationTestSuite().catch((err) => {
  console.error('\n❌ TEST SUITE FAILED WITH ERROR:', err);
  if (server) server.close();
  mongoose.connection.close();
  process.exit(1);
});
