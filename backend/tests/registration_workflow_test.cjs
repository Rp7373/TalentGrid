const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });
// Run integration suite in test mode so repeated test fixtures do not exhaust production rate limits
process.env.NODE_ENV = 'test';

const { connectDB } = require('../src/config/db');
const app = require('../src/app');
const { User } = require('../src/models');

let server;
let baseUrl;

function request(method, reqPath, body = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(reqPath, baseUrl);
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json',
      },
    };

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

async function runRegistrationVerification() {
  console.log('================================================================');
  console.log('📋 TALENTGRID: UNIFIED REGISTRATION WORKFLOW & ROLE TESTS');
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

    // 1. Student Registration Endpoint Check
    console.log('--- Test Group 1: Student Registration Endpoint ---');
    const studentPayload = {
      fullName: 'Aarav Sharma',
      email: `student_${timestamp}@lpu.in`,
      university: 'Lovely Professional University',
      registrationNumber: '12109845',
      password: 'password123',
    };
    const studentRes = await request('POST', '/api/auth/register/student', studentPayload);
    assert(studentRes.status === 201, 'POST /api/auth/register/student returns HTTP 201');
    assert(studentRes.body.success === true, 'Student registration response reports success: true');
    assert(studentRes.body.user.role === 'student', 'Registered user has role "student"');
    assert(studentRes.body.user.studentProfile.university === 'Lovely Professional University', 'Student profile contains university');
    assert(studentRes.body.user.studentProfile.registrationNumber === '12109845', 'Student profile contains registration number');

    // 2. Business Registration Endpoint Check
    console.log('\n--- Test Group 2: Business Registration Endpoint ---');
    const businessPayload = {
      companyName: 'NexGen Digital Tech',
      contactPerson: 'Meera Kapoor',
      workEmail: `meera_${timestamp}@nexgendigital.com`,
      industry: 'Software and Cloud Architecture',
      website: 'https://nexgendigital.com',
      password: 'password123',
    };
    const businessRes = await request('POST', '/api/auth/register/business', businessPayload);
    assert(businessRes.status === 201, 'POST /api/auth/register/business returns HTTP 201');
    assert(businessRes.body.success === true, 'Business registration response reports success: true');
    assert(businessRes.body.user.role === 'business', 'Registered user has role "business"');
    assert(businessRes.body.user.businessProfile.companyName === 'NexGen Digital Tech', 'Business profile contains companyName');
    assert(businessRes.body.user.businessProfile.contactPerson === 'Meera Kapoor', 'Business profile contains contactPerson');

    // 3. University Registration Endpoint Check
    console.log('\n--- Test Group 3: University Registration Endpoint ---');
    const universityPayload = {
      institutionName: 'Apex Institute of Technology',
      department: 'School of Information Technology',
      facultyName: 'Dr. Suresh Verma',
      institutionalEmail: `suresh_${timestamp}@apex.ac.in`,
      password: 'password123',
    };
    const universityRes = await request('POST', '/api/auth/register/university', universityPayload);
    assert(universityRes.status === 201, 'POST /api/auth/register/university returns HTTP 201');
    assert(universityRes.body.success === true, 'University registration response reports success: true');
    assert(universityRes.body.user.role === 'university', 'Registered user has role "university"');
    assert(universityRes.body.user.universityProfile.institutionName === 'Apex Institute of Technology', 'University profile contains institutionName');
    assert(universityRes.body.user.universityProfile.department === 'School of Information Technology', 'University profile contains department');
    assert(universityRes.body.user.universityProfile.isAuthorized === false, 'Newly registered university has isAuthorized = false');

    // 4. Input Validation & Error Handling Checks
    console.log('\n--- Test Group 4: Input Validation & Error Handling ---');
    // Missing student required fields
    const missingStudentRes = await request('POST', '/api/auth/register/student', { password: '123' });
    assert(missingStudentRes.status === 400, 'Missing student fields rejected with HTTP 400');
    assert(missingStudentRes.body.success === false, 'Validation response reports success: false');

    // Missing business required fields
    const missingBusinessRes = await request('POST', '/api/auth/register/business', { companyName: '' });
    assert(missingBusinessRes.status === 400, 'Missing business fields rejected with HTTP 400');

    // Missing university required fields
    const missingUniversityRes = await request('POST', '/api/auth/register/university', { facultyName: '' });
    assert(missingUniversityRes.status === 400, 'Missing university fields rejected with HTTP 400');

    // Duplicate email check
    const dupRes = await request('POST', '/api/auth/register/student', studentPayload);
    assert(dupRes.status === 409, 'Duplicate registration returns HTTP 409 Conflict');

    // 5. Admin Registration Restriction Checks
    console.log('\n--- Test Group 5: Admin Registration Restrictions ---');
    const adminRegisterRes = await request('POST', '/api/auth/register/admin', {
      email: `admin_${timestamp}@talentgrid.local`,
      password: 'password123',
    });
    assert(adminRegisterRes.status === 404, 'Direct POST /api/auth/register/admin returns HTTP 404 Not Found');

    const injectionPayload = {
      ...studentPayload,
      email: `inject_${timestamp}@test.com`,
      role: 'admin',
    };
    const injectRes = await request('POST', '/api/auth/register/student', injectionPayload);
    assert(injectRes.status === 201, 'Student registration created successfully');
    assert(injectRes.body.user.role === 'student', 'Attempt to inject role: "admin" is ignored (remains "student")');

    // Clean up created test accounts
    await User.deleteMany({
      email: {
        $in: [
          studentPayload.email,
          businessPayload.email,
          universityPayload.email,
          injectionPayload.email,
        ],
      },
    });
    console.log('\nCleaned up registration test fixtures.');

    console.log('\n================================================================');
    console.log(`🎉 ALL ${passed}/${total} REGISTRATION WORKFLOW TESTS PASSED!`);
    console.log('================================================================\n');
  } catch (error) {
    console.error('Registration verification failed:', error);
    process.exit(1);
  } finally {
    if (server) server.close();
    await mongoose.disconnect();
  }
}

runRegistrationVerification();
