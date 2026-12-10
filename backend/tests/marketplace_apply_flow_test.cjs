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

async function runMarketplaceApplyVerification() {
  console.log('================================================================');
  console.log('🎯 TALENTGRID: MARKETPLACE & APPLICATION FLOW VERIFICATION');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      passed++;
      console.log(`  ✅ [PASS ${total.toString().padStart(2, '0')}] ${message}`);
    } else {
      console.error(`  ❌ [FAIL ${total.toString().padStart(2, '0')}] ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  try {
    await connectDB();
    server = http.createServer(app);
    await new Promise((resolve) => {
      server.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        resolve();
      });
    });

    const timestamp = Date.now();

    // 1. Setup Test Users: 1 Business and 1 Student
    const businessUser = await User.create({
      name: 'TechCorp Solutions',
      email: `business_${timestamp}@techcorp.com`,
      password: 'password123',
      role: 'business',
      businessProfile: {
        companyName: 'TechCorp Solutions Pvt Ltd',
        contactPerson: 'Rajesh Mehra',
        industry: 'Software',
      },
    });
    const businessToken = generateToken(businessUser._id, businessUser.role);

    const studentUser = await User.create({
      name: 'Rohan Sharma',
      email: `student_${timestamp}@lpu.in`,
      password: 'password123',
      role: 'student',
      studentProfile: {
        university: 'Lovely Professional University',
        registrationNumber: '12104523',
      },
    });
    const studentToken = generateToken(studentUser._id, studentUser.role);

    // 2. Create Project 1 (Open and Approved)
    const deadline1 = new Date();
    deadline1.setDate(deadline1.getDate() + 30);

    const project1 = await Project.create({
      title: 'AI Automated Resume Analyzer Web App',
      summary: 'Build a full stack web app that parses and evaluates student resumes.',
      description: 'The platform must feature an interactive dashboard, file upload, and scoring interface.',
      category: 'Web Development',
      skills: ['React', 'Node.js', 'MongoDB', 'Tailwind CSS'],
      budgetType: 'Fixed',
      minBudget: 25000,
      maxBudget: 35000,
      duration: '4 Weeks',
      workMode: 'Remote',
      openings: 2,
      owner: businessUser._id,
      companyName: 'TechCorp Solutions Pvt Ltd',
      status: 'Open',
      moderationStatus: 'Approved',
      publishedAt: new Date(),
      applicationDeadline: deadline1,
    });

    // 3. Create Project 2 (Open and Approved - Different Details)
    const deadline2 = new Date();
    deadline2.setDate(deadline2.getDate() + 15);

    const project2 = await Project.create({
      title: 'Cloud DevOps Telemetry Dashboard',
      summary: 'Develop real-time server health and log visualization widgets.',
      description: 'Integrate Prometheus metrics with a modern React interface.',
      category: 'Cloud & DevOps',
      skills: ['Docker', 'React', 'Express', 'Charts'],
      budgetType: 'Fixed',
      minBudget: 40000,
      maxBudget: 50000,
      duration: '3 Weeks',
      workMode: 'Remote',
      openings: 1,
      owner: businessUser._id,
      companyName: 'TechCorp Solutions Pvt Ltd',
      status: 'Open',
      moderationStatus: 'Approved',
      publishedAt: new Date(),
      applicationDeadline: deadline2,
    });

    console.log('--- Test Group 1: Project Details Fetching & Response Shape ---');
    const getRes1 = await request('GET', `/api/projects/${project1._id}`);
    assert(getRes1.status === 200, 'GET /api/projects/:id returns HTTP 200');
    assert(getRes1.body.success === true, 'Response reports success: true');
    assert(!!getRes1.body.project, 'Response includes "project" key');
    assert(!!getRes1.body.data, 'Response includes "data" key for client compatibility');
    assert(getRes1.body.project.title === 'AI Automated Resume Analyzer Web App', 'Project 1 title matches');
    assert(getRes1.body.project.minBudget === 25000, 'Project 1 minBudget matches');
    assert(getRes1.body.project.duration === '4 Weeks', 'Project 1 duration matches');

    console.log('\n--- Test Group 2: Distinct Project Retrieval (Project 2 vs Project 1) ---');
    const getRes2 = await request('GET', `/api/projects/${project2._id}`);
    assert(getRes2.status === 200, 'GET /api/projects/:id for Project 2 returns HTTP 200');
    assert(getRes2.body.project.title === 'Cloud DevOps Telemetry Dashboard', 'Project 2 title matches distinctly');
    assert(getRes2.body.project.minBudget === 40000, 'Project 2 minBudget matches distinctly (40000 != 25000)');
    assert(getRes2.body.project._id.toString() !== getRes1.body.project._id.toString(), 'Project 1 and Project 2 IDs are completely distinct');

    console.log('\n--- Test Group 3: Error Handling & Edge Cases ---');
    // Invalid ID format
    const invalidIdRes = await request('GET', '/api/projects/not-a-valid-mongo-id');
    assert(invalidIdRes.status === 400, 'Invalid ObjectId format returns HTTP 400');
    assert(invalidIdRes.body.message === 'Invalid project ID format.', 'Returns clear error: "Invalid project ID format."');

    // Non-existent ID
    const nonExistentId = new mongoose.Types.ObjectId();
    const notFoundRes = await request('GET', `/api/projects/${nonExistentId}`);
    assert(notFoundRes.status === 404, 'Non-existent project returns HTTP 404');
    assert(notFoundRes.body.message === 'Project listing not found.', 'Returns clear error: "Project listing not found."');

    // Moderated / Unpublished Project
    const draftProject = await Project.create({
      title: 'Internal Secret Draft Project',
      summary: 'Internal draft summary',
      description: 'Internal draft detailed project description here.',
      category: 'Web Development',
      minBudget: 10000,
      maxBudget: 20000,
      applicationDeadline: deadline1,
      owner: businessUser._id,
      companyName: 'TechCorp Solutions Pvt Ltd',
      status: 'Draft',
      moderationStatus: 'Pending Review',
    });
    const draftRes = await request('GET', `/api/projects/${draftProject._id}`);
    assert(draftRes.status === 403, 'Draft / Moderated project access by guest returns HTTP 403');
    assert(draftRes.body.message.includes('Access restricted'), 'Returns clear message: "Access restricted: This project is currently an unpublished draft."');

    console.log('\n--- Test Group 4: Student Application Submission Flow ---');
    const applicationPayload = {
      projectId: project1._id.toString(),
      proposedBudget: 28000,
      estimatedDuration: '3 Weeks',
      coverLetter: 'I have extensive hands-on experience building full-stack React and Express web applications with real-time UI components.',
      relevantLinks: 'https://github.com/rohansharma/resume-parser',
    };

    const submitRes = await request('POST', '/api/applications', applicationPayload, studentToken);
    assert(submitRes.status === 201, 'Student application submitted successfully with HTTP 201');
    assert(submitRes.body.success === true, 'Application submission reports success: true');
    assert(submitRes.body.data.proposedBudget === 28000, 'Application proposed budget matches');
    assert(submitRes.body.data.status === 'Pending', 'Application status defaults to "Pending"');

    console.log('\n--- Test Group 5: Duplicate Application Prevention ---');
    const duplicateRes = await request('POST', '/api/applications', applicationPayload, studentToken);
    assert(duplicateRes.status === 409, 'Duplicate active application rejected with HTTP 409 Conflict');
    assert(duplicateRes.body.message.includes('already have an active application'), 'Duplicate error message is clear');

    console.log('\n--- Test Group 6: Student My Applications Verification ---');
    const myAppsRes = await request('GET', '/api/applications/my-applications', null, studentToken);
    assert(myAppsRes.status === 200, 'GET /api/applications/my-applications returns HTTP 200');
    assert(myAppsRes.body.data.length === 1, 'Student has exactly 1 submitted application');
    assert(myAppsRes.body.data[0].project.title === 'AI Automated Resume Analyzer Web App', 'Application references Project 1 title');

    // Clean up test records
    await Application.deleteMany({ student: studentUser._id });
    await Project.deleteMany({ _id: { $in: [project1._id, project2._id, draftProject._id] } });
    await User.deleteMany({ _id: { $in: [businessUser._id, studentUser._id] } });
    console.log('\nCleaned up marketplace test fixtures.');

    console.log('\n================================================================');
    console.log(`🎉 ALL ${passed}/${total} MARKETPLACE & APPLICATION TESTS PASSED!`);
    console.log('================================================================\n');
  } catch (error) {
    console.error('Marketplace apply flow verification failed:', error);
    process.exit(1);
  } finally {
    if (server) server.close();
    await mongoose.disconnect();
  }
}

runMarketplaceApplyVerification();
