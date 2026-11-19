const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });

const { connectDB } = require('../src/config/db');
const app = require('../src/app');
const { User, Project } = require('../src/models');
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

async function runMarketplaceTestSuite() {
  console.log('================================================================');
  console.log('🚀 TALENTGRID PHASE 4: PROJECT MARKETPLACE INTEGRATION SUITE');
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

  let testCount = 0;
  let passedCount = 0;

  function assert(condition, testNum, testName, details = '') {
    testCount++;
    if (condition) {
      passedCount++;
      console.log(`✅ [TEST ${testNum.toString().padStart(2, '0')}/17] PASS: ${testName}`);
      if (details) console.log(`    ↳ ${details}`);
    } else {
      console.error(`❌ [TEST ${testNum.toString().padStart(2, '0')}/17] FAIL: ${testName}`);
      if (details) console.error(`    ↳ ${details}`);
      throw new Error(`Test ${testNum} Failed: ${testName}`);
    }
  }

  try {
    // -------------------------------------------------------------
    // SETUP TEST ACTORS: Business 1, Business 2, Student, University
    // -------------------------------------------------------------
    const biz1 = await User.create({
      name: 'Acme Corp Officer',
      email: `test_biz1_${timestamp}@acme.com`,
      password: 'Password@123',
      role: 'business',
      businessProfile: {
        companyName: 'Acme Technologies Pvt Ltd',
        industry: 'Software Development',
        isVerified: true,
      },
    });
    testUserIds.push(biz1._id);
    const biz1Token = generateToken(biz1);

    const biz2 = await User.create({
      name: 'Beta Labs Officer',
      email: `test_biz2_${timestamp}@beta.com`,
      password: 'Password@123',
      role: 'business',
      businessProfile: {
        companyName: 'Beta Labs Inc',
        industry: 'Data & Analytics',
      },
    });
    testUserIds.push(biz2._id);
    const biz2Token = generateToken(biz2);

    const student = await User.create({
      name: 'Ritesh Student',
      email: `test_student_${timestamp}@student.edu`,
      password: 'Password@123',
      role: 'student',
      studentProfile: {
        university: 'Lovely Professional University',
        skills: ['React', 'Node.js', 'MongoDB'],
      },
    });
    testUserIds.push(student._id);
    const studentToken = generateToken(student);

    const university = await User.create({
      name: 'Dr. University Verifier',
      email: `test_univ_${timestamp}@lpu.edu`,
      password: 'Password@123',
      role: 'university',
      universityProfile: {
        institutionName: 'Lovely Professional University',
        isAuthorized: true,
      },
    });
    testUserIds.push(university._id);
    const univToken = generateToken(university);

    const futureDate = new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString();

    // -------------------------------------------------------------
    // TEST 1: Business creates a draft project
    // -------------------------------------------------------------
    const createDraftRes = await request(
      'POST',
      '/api/projects',
      {
        title: `Draft Analytics Tool ${timestamp}`,
        summary: 'A short summary for testing draft state persistence.',
        description: 'Detailed description for internal analytics tool that is not yet ready for public candidate proposals.',
        category: 'Data Science & Analytics',
        skills: ['Python', 'Pandas'],
        minBudget: 10000,
        maxBudget: 20000,
        duration: '1 Month',
        applicationDeadline: futureDate,
        workMode: 'Remote',
        status: 'Draft',
      },
      biz1Token
    );

    assert(
      createDraftRes.status === 201 && createDraftRes.body.project?.status === 'Draft',
      1,
      'Business creates a draft project',
      `HTTP 201 received. Project ID: ${createDraftRes.body.project?._id}, Status: ${createDraftRes.body.project?.status}`
    );
    const draftProjectId = createDraftRes.body.project._id;
    testProjectIds.push(draftProjectId);

    // -------------------------------------------------------------
    // TEST 2: Business publishes a valid project
    // -------------------------------------------------------------
    const createOpenRes = await request(
      'POST',
      '/api/projects',
      {
        title: `E-Commerce Portal Web App ${timestamp}`,
        summary: 'Build a modern responsive e-commerce web platform for our retail client.',
        description: 'Detailed architecture scope: Implement cart, Stripe checkout, product catalog, and user authentication using React, Node.js and Tailwind CSS.',
        category: 'Web Development',
        skills: ['React', 'Node.js', 'Tailwind CSS'],
        minBudget: 25000,
        maxBudget: 40000,
        duration: '2-3 Months',
        applicationDeadline: futureDate,
        workMode: 'Remote',
        experienceLevel: 'Intermediate',
        status: 'Open',
      },
      biz1Token
    );

    assert(
      createOpenRes.status === 201 &&
        createOpenRes.body.project?.status === 'Open' &&
        createOpenRes.body.project?.publishedAt,
      2,
      'Business publishes a valid project',
      `HTTP 201 received. Project published with status: ${createOpenRes.body.project?.status}`
    );
    const openProjectId = createOpenRes.body.project._id;
    testProjectIds.push(openProjectId);

    // Also publish a second project in Mobile category with different budget/skills for filtering tests
    const createMobileRes = await request(
      'POST',
      '/api/projects',
      {
        title: `Mobile Flutter Delivery Tracker ${timestamp}`,
        summary: 'Build a cross-platform mobile delivery tracking application.',
        description: 'Implement real-time geolocation map tracking and push notifications using Flutter and Firebase backend services.',
        category: 'Mobile Development',
        skills: ['Flutter', 'Dart', 'Firebase'],
        minBudget: 45000,
        maxBudget: 60000,
        duration: '3-6 Months',
        applicationDeadline: futureDate,
        workMode: 'Hybrid',
        experienceLevel: 'Expert',
        status: 'Open',
      },
      biz1Token
    );
    testProjectIds.push(createMobileRes.body.project._id);

    // -------------------------------------------------------------
    // TEST 3: Student sees the published project
    // -------------------------------------------------------------
    const studentBrowseRes = await request('GET', '/api/projects', null, studentToken);
    const foundOpen = studentBrowseRes.body.projects?.some((p) => p._id.toString() === openProjectId.toString());

    assert(
      studentBrowseRes.status === 200 && foundOpen,
      3,
      'Student sees the published project in discovery',
      `Marketplace returned HTTP 200. Project ${openProjectId} found in ${studentBrowseRes.body.count} active listings.`
    );

    // -------------------------------------------------------------
    // TEST 4: Student cannot see unpublished drafts in discovery
    // -------------------------------------------------------------
    const foundDraft = studentBrowseRes.body.projects?.some((p) => p._id.toString() === draftProjectId.toString());

    assert(
      studentBrowseRes.status === 200 && !foundDraft,
      4,
      'Student cannot see unpublished drafts in discovery',
      `Draft project ${draftProjectId} is excluded from public discovery.`
    );

    // -------------------------------------------------------------
    // TEST 5: Search by title
    // -------------------------------------------------------------
    const searchRes = await request('GET', `/api/projects?search=Delivery+Tracker+${timestamp}`, null, studentToken);
    const searchMatch = searchRes.body.projects?.every((p) => p.title.toLowerCase().includes('delivery'));

    assert(
      searchRes.status === 200 && searchRes.body.count >= 1 && searchMatch,
      5,
      'Search by project title and keyword',
      `Matched ${searchRes.body.count} projects containing title keyword 'Delivery'.`
    );

    // -------------------------------------------------------------
    // TEST 6: Filter by category
    // -------------------------------------------------------------
    const catRes = await request('GET', '/api/projects?category=Web+Development', null, studentToken);
    const catMatch = catRes.body.projects?.every((p) => p.category === 'Web Development');

    assert(
      catRes.status === 200 && catMatch && catRes.body.count >= 1,
      6,
      'Filter by category',
      `All ${catRes.body.count} returned projects belong to 'Web Development'.`
    );

    // -------------------------------------------------------------
    // TEST 7: Filter by skill
    // -------------------------------------------------------------
    const skillRes = await request('GET', '/api/projects?skill=Flutter', null, studentToken);
    const skillMatch = skillRes.body.projects?.every((p) => p.skills?.includes('Flutter'));

    assert(
      skillRes.status === 200 && skillMatch && skillRes.body.count >= 1,
      7,
      'Filter by required skill',
      `All ${skillRes.body.count} returned projects require 'Flutter'.`
    );

    // -------------------------------------------------------------
    // TEST 8: Filter by budget
    // -------------------------------------------------------------
    const budgetRes = await request('GET', '/api/projects?minBudget=40000&maxBudget=70000', null, studentToken);
    const budgetMatch = budgetRes.body.projects?.every((p) => p.maxBudget >= 40000 && p.minBudget <= 70000);

    assert(
      budgetRes.status === 200 && budgetMatch && budgetRes.body.count >= 1,
      8,
      'Filter by budget range in INR',
      `Projects returned meet budget constraints (minBudget 40000, maxBudget 70000).`
    );

    // -------------------------------------------------------------
    // TEST 9: Filter by work mode
    // -------------------------------------------------------------
    const modeRes = await request('GET', '/api/projects?workMode=Hybrid', null, studentToken);
    const modeMatch = modeRes.body.projects?.every((p) => p.workMode === 'Hybrid');

    assert(
      modeRes.status === 200 && modeMatch && modeRes.body.count >= 1,
      9,
      'Filter by work mode (Hybrid)',
      `All ${modeRes.body.count} returned projects have workMode 'Hybrid'.`
    );

    // -------------------------------------------------------------
    // TEST 10: Sorting and pagination
    // -------------------------------------------------------------
    const pageRes = await request('GET', '/api/projects?page=1&limit=2&sort=newest', null, studentToken);

    assert(
      pageRes.status === 200 && pageRes.body.projects?.length <= 2 && pageRes.body.totalPages >= 1,
      10,
      'Sorting and pagination query parameters',
      `Page ${pageRes.body.currentPage} of ${pageRes.body.totalPages} (count: ${pageRes.body.count}, totalCount: ${pageRes.body.totalCount}).`
    );

    // -------------------------------------------------------------
    // TEST 11: Project details retrieval
    // -------------------------------------------------------------
    const detailRes = await request('GET', `/api/projects/${openProjectId}`, null, studentToken);

    assert(
      detailRes.status === 200 &&
        detailRes.body.project?.title?.includes('E-Commerce') &&
        detailRes.body.project?.category === 'Web Development' &&
        detailRes.body.project?.minBudget === 25000,
      11,
      'Detailed project information retrieval by ID',
      `Retrieved project title: "${detailRes.body.project?.title}", Budget: ₹${detailRes.body.project?.minBudget}-₹${detailRes.body.project?.maxBudget}`
    );

    // -------------------------------------------------------------
    // TEST 12: Business edits its own project
    // -------------------------------------------------------------
    const editRes = await request(
      'PUT',
      `/api/projects/${openProjectId}`,
      {
        title: `Updated E-Commerce Web Portal ${timestamp}`,
        minBudget: 30000,
        maxBudget: 45000,
      },
      biz1Token
    );

    assert(
      editRes.status === 200 &&
        editRes.body.project?.title?.startsWith('Updated') &&
        editRes.body.project?.minBudget === 30000,
      12,
      'Business edits its own project',
      `HTTP 200. Title updated to: "${editRes.body.project?.title}", minBudget: ₹${editRes.body.project?.minBudget}`
    );

    // -------------------------------------------------------------
    // TEST 13: Business cannot edit another business's project
    // -------------------------------------------------------------
    const hackEditRes = await request(
      'PUT',
      `/api/projects/${openProjectId}`,
      {
        title: 'Tampered Title by Unauthorized Business',
      },
      biz2Token
    );

    assert(
      hackEditRes.status === 403,
      13,
      'Business cannot edit another business’s project (HTTP 403)',
      `biz2 attempt to edit biz1 project rejected with status ${hackEditRes.status} (${hackEditRes.body.message})`
    );

    // -------------------------------------------------------------
    // TEST 14: Non-business users cannot create projects
    // -------------------------------------------------------------
    const studentCreate = await request(
      'POST',
      '/api/projects',
      {
        title: 'Unauthorized Student Project',
        summary: 'Short summary for unauthorized creation attempt.',
        description: 'Description for unauthorized creation attempt.',
        category: 'Web Development',
        minBudget: 1000,
        maxBudget: 5000,
        duration: '1 Month',
        applicationDeadline: futureDate,
        workMode: 'Remote',
      },
      studentToken
    );

    const univCreate = await request(
      'POST',
      '/api/projects',
      {
        title: 'Unauthorized University Project',
        summary: 'Short summary for unauthorized creation attempt.',
        description: 'Description for unauthorized creation attempt.',
        category: 'Web Development',
        minBudget: 1000,
        maxBudget: 5000,
        duration: '1 Month',
        applicationDeadline: futureDate,
        workMode: 'Remote',
      },
      univToken
    );

    assert(
      studentCreate.status === 403 && univCreate.status === 403,
      14,
      'Non-business users cannot create projects (HTTP 403)',
      `Student creation -> ${studentCreate.status}; University creation -> ${univCreate.status}`
    );

    // -------------------------------------------------------------
    // TEST 15: Business closes a project
    // -------------------------------------------------------------
    const closeRes = await request('PATCH', `/api/projects/${openProjectId}/close`, null, biz1Token);

    assert(
      closeRes.status === 200 && closeRes.body.project?.status === 'Closed',
      15,
      'Business closes an active project',
      `HTTP 200 received. Status updated to: ${closeRes.body.project?.status}`
    );

    // -------------------------------------------------------------
    // TEST 16: Cancelled or closed projects disappear from discovery
    // -------------------------------------------------------------
    const postCloseBrowse = await request('GET', '/api/projects', null, studentToken);
    const closedStillVisible = postCloseBrowse.body.projects?.some(
      (p) => p._id.toString() === openProjectId.toString()
    );

    assert(
      postCloseBrowse.status === 200 && !closedStillVisible,
      16,
      'Cancelled or closed projects disappear from marketplace discovery',
      `Closed project ${openProjectId} no longer appears in public discovery.`
    );

    // -------------------------------------------------------------
    // TEST 17: Project data persists after database reconnection
    // -------------------------------------------------------------
    // Simulate database disconnect and reconnect
    await mongoose.disconnect();
    const reconnected = await connectDB();

    const verifyProject = await Project.findById(openProjectId);

    assert(
      reconnected && verifyProject && verifyProject.status === 'Closed' && verifyProject.minBudget === 30000,
      17,
      'Project data persists after database reconnection',
      `Reconnected successfully. Project ${openProjectId} retrieved with persisted status: '${verifyProject.status}' and minBudget: ₹${verifyProject.minBudget}.`
    );

    console.log('\n================================================================');
    console.log(`🎉 ALL ${passedCount} PHASE 4 INTEGRATION TESTS PASSED SUCCESSFULLY!`);
    console.log('================================================================\n');

  } finally {
    // Cleanup test data
    if (testProjectIds.length > 0) {
      await Project.deleteMany({ _id: { $in: testProjectIds } });
    }
    if (testUserIds.length > 0) {
      await User.deleteMany({ _id: { $in: testUserIds } });
    }
    if (server) {
      server.close();
    }
    await mongoose.disconnect();
  }
}

runMarketplaceTestSuite().catch((err) => {
  console.error('Fatal marketplace test error:', err);
  if (server) server.close();
  mongoose.disconnect();
  process.exit(1);
});
