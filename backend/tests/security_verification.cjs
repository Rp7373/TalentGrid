const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });

const { connectDB } = require('../src/config/db');
const app = require('../src/app');
const { User, VerificationRequest } = require('../src/models');
const { generateToken } = require('../src/utils/jwt');

let server;
let baseUrl;

function request(method, path, body = null, token = null) {
  return new Promise((resolve, reject) => {
    const url = new URL(path, baseUrl);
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

async function runSecurityTestSuite() {
  console.log('================================================================');
  console.log('🔒 TALENTGRID PHASE 3 SECURITY & AUTHORIZATION VERIFICATION');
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
  const testIds = [];

  let testCount = 0;
  let passedCount = 0;

  function assert(condition, testNum, testName, details = '') {
    testCount++;
    if (condition) {
      passedCount++;
      console.log(`✅ [TEST ${testNum.toString().padStart(2, '0')}/13] PASS: ${testName}`);
      if (details) console.log(`    ↳ ${details}`);
    } else {
      console.error(`❌ [TEST ${testNum.toString().padStart(2, '0')}/13] FAIL: ${testName}`);
      if (details) console.error(`    ↳ ${details}`);
      throw new Error(`Test ${testNum} Failed: ${testName}`);
    }
  }

  try {
    // -------------------------------------------------------------
    // SETUP TEST ACTORS
    // -------------------------------------------------------------
    const univ1Email = `test_univ1_${timestamp}@univ-a.edu`;
    const univ2Email = `test_univ2_${timestamp}@univ-b.edu`;
    const univ3Email = `test_univ3_${timestamp}@univ-c.edu`;
    const student1Email = `test_student1_${timestamp}@student.edu`;
    const student2Email = `test_student2_${timestamp}@student.edu`;

    // -------------------------------------------------------------
    // TEST 1: Newly registered university account is unauthorized by default
    // -------------------------------------------------------------
    const regUnivRes = await request('POST', '/api/auth/register/university', {
      institutionName: 'Lovely Professional University',
      department: 'School of Computer Science',
      facultyName: 'Dr. Faculty Admin',
      institutionalEmail: univ1Email,
      password: 'Password@123',
    });

    assert(
      regUnivRes.status === 201 && regUnivRes.body.user,
      1,
      'Newly registered university account is unauthorized by default',
      `Registration HTTP 201 received.`
    );

    const univ1InDb = await User.findOne({ email: univ1Email });
    testIds.push(univ1InDb._id);

    assert(
      univ1InDb.universityProfile?.isAuthorized === false,
      1,
      'isAuthorized flag defaults strictly to false in MongoDB',
      `DB record universityProfile.isAuthorized: ${univ1InDb.universityProfile?.isAuthorized}`
    );

    const univ1Token = generateToken(univ1InDb);

    // -------------------------------------------------------------
    // TEST 2: Unauthorized university cannot view verification queue (HTTP 403)
    // -------------------------------------------------------------
    const qPendingRes = await request('GET', '/api/verification/requests/pending', null, univ1Token);
    const qAllRes = await request('GET', '/api/verification/requests', null, univ1Token);

    assert(
      qPendingRes.status === 403 && qAllRes.status === 403,
      2,
      'Unauthorized university cannot view verification queue (HTTP 403)',
      `GET /requests/pending -> ${qPendingRes.status} (${qPendingRes.body.message}); GET /requests -> ${qAllRes.status}`
    );

    // -------------------------------------------------------------
    // TEST 3: Unauthorized university cannot approve a request (HTTP 403)
    // -------------------------------------------------------------
    const fakeRequestId = new mongoose.Types.ObjectId();
    const appRes = await request('PATCH', `/api/verification/requests/${fakeRequestId}/approve`, null, univ1Token);

    assert(
      appRes.status === 403,
      3,
      'Unauthorized university cannot approve a request (HTTP 403)',
      `PATCH /approve -> ${appRes.status} (${appRes.body.message})`
    );

    // -------------------------------------------------------------
    // TEST 4: Unauthorized university cannot reject a request (HTTP 403)
    // -------------------------------------------------------------
    const rejRes = await request('PATCH', `/api/verification/requests/${fakeRequestId}/reject`, {
      rejectionReason: 'Invalid student registration documents provided',
    }, univ1Token);

    assert(
      rejRes.status === 403,
      4,
      'Unauthorized university cannot reject a request (HTTP 403)',
      `PATCH /reject -> ${rejRes.status} (${rejRes.body.message})`
    );

    // -------------------------------------------------------------
    // TEST 5: University cannot authorize itself by modifying its profile
    // -------------------------------------------------------------
    const tamperRes = await request('PUT', '/api/profiles/university', {
      isAuthorized: true,
      universityProfile: {
        isAuthorized: true,
      },
    }, univ1Token);

    const univ1AfterTamper = await User.findById(univ1InDb._id);
    assert(
      univ1AfterTamper.universityProfile?.isAuthorized === false,
      5,
      'University cannot authorize itself by modifying its profile',
      `Profile updated with attempted escalation; DB isAuthorized remains: ${univ1AfterTamper.universityProfile?.isAuthorized}`
    );

    // -------------------------------------------------------------
    // PROVISION AUTHORIZATION (Simulating CLI provisioning)
    // -------------------------------------------------------------
    univ1AfterTamper.universityProfile.isAuthorized = true;
    await univ1AfterTamper.save();

    // -------------------------------------------------------------
    // CREATE STUDENT 1 AND SUBMIT REQUEST
    // -------------------------------------------------------------
    const regStudentRes = await request('POST', '/api/auth/register/student', {
      fullName: 'Ritesh Student',
      email: student1Email,
      password: 'Password@123',
      university: 'Lovely Professional University',
      registrationNumber: `REG_${timestamp}`,
    });
    const student1InDb = await User.findOne({ email: student1Email });
    testIds.push(student1InDb._id);
    const student1Token = generateToken(student1InDb);

    // Student submits request targeting authorized univ1
    const subRes = await request('POST', '/api/verification/requests', {
      universityId: univ1InDb._id.toString(),
      institutionName: 'Lovely Professional University',
      registrationNumber: `REG_${timestamp}`,
      programme: 'MCA Software Engineering',
      department: 'School of Computer Science',
      admissionYear: 2024,
      graduationYear: 2026,
    }, student1Token);

    assert(
      subRes.status === 201 && subRes.body.request,
      6,
      'Student can submit verification request targeting authorized institution',
      `Created request ID: ${subRes.body.request._id}`
    );
    const req1Id = subRes.body.request._id;

    // -------------------------------------------------------------
    // TEST 6: Authorized university can view its own requests
    // -------------------------------------------------------------
    const univ1PendingRes = await request('GET', '/api/verification/requests/pending', null, univ1Token);
    const hasRequest = univ1PendingRes.body.requests?.some((r) => r._id.toString() === req1Id.toString());

    assert(
      univ1PendingRes.status === 200 && hasRequest,
      6,
      'Authorized university can view its own requests',
      `HTTP 200 returned with pending request matching ID ${req1Id}`
    );

    // -------------------------------------------------------------
    // TEST 7: Authorized university cannot view or process another institution's requests (HTTP 403)
    // -------------------------------------------------------------
    // Create and authorize univ2
    const univ2User = await User.create({
      name: 'Faculty at Second University',
      email: univ2Email,
      password: 'Password@123',
      role: 'university',
      universityProfile: {
        institutionName: 'National Institute of Technology',
        isAuthorized: true,
      },
    });
    testIds.push(univ2User._id);
    const univ2Token = generateToken(univ2User);

    const univ2GetReq = await request('GET', `/api/verification/requests/${req1Id}`, null, univ2Token);
    const univ2ApproveReq = await request('PATCH', `/api/verification/requests/${req1Id}/approve`, null, univ2Token);
    const univ2RejectReq = await request('PATCH', `/api/verification/requests/${req1Id}/reject`, {
      rejectionReason: 'Cross institution unauthorized action attempt',
    }, univ2Token);

    assert(
      univ2GetReq.status === 403 && univ2ApproveReq.status === 403 && univ2RejectReq.status === 403,
      7,
      'Authorized university cannot view or process another institution’s requests (HTTP 403)',
      `univ2 attempted access to univ1 request -> GET: ${univ2GetReq.status}, Approve: ${univ2ApproveReq.status}, Reject: ${univ2RejectReq.status}`
    );

    // -------------------------------------------------------------
    // TEST 8: Identically named institutions remain isolated using database references (_id)
    // -------------------------------------------------------------
    // Create univ3 with EXACT SAME institution name as univ1
    const univ3User = await User.create({
      name: 'Duplicate Name University Verifier',
      email: univ3Email,
      password: 'Password@123',
      role: 'university',
      universityProfile: {
        institutionName: 'Lovely Professional University', // Same name as univ1
        isAuthorized: true,
      },
    });
    testIds.push(univ3User._id);
    const univ3Token = generateToken(univ3User);

    const univ3PendingRes = await request('GET', '/api/verification/requests/pending', null, univ3Token);
    const reqFoundInUniv3 = univ3PendingRes.body.requests?.some((r) => r._id.toString() === req1Id.toString());

    assert(
      univ3PendingRes.status === 200 && !reqFoundInUniv3,
      8,
      'Identically named institutions remain isolated using database references (_id)',
      `univ3 has identical name 'Lovely Professional University' but queue has 0 requests for this student (isolated by ObjectId).`
    );

    // -------------------------------------------------------------
    // TEST 9: Changing a university's display name does not transfer request ownership
    // -------------------------------------------------------------
    await request('PUT', '/api/profiles/university', {
      institutionName: 'Renamed LPU Global Campus',
    }, univ1Token);

    const univ1PendingAfterRename = await request('GET', '/api/verification/requests/pending', null, univ1Token);
    const reqStillInUniv1 = univ1PendingAfterRename.body.requests?.some((r) => r._id.toString() === req1Id.toString());

    const univ3PendingAfterRename = await request('GET', '/api/verification/requests/pending', null, univ3Token);
    const reqNotInUniv3 = !univ3PendingAfterRename.body.requests?.some((r) => r._id.toString() === req1Id.toString());

    assert(
      reqStillInUniv1 && reqNotInUniv3,
      9,
      'Changing a university display name does not transfer request ownership',
      `Display name updated; request reference ${req1Id} remains anchored to univ1 ObjectId.`
    );

    // -------------------------------------------------------------
    // TEST 10: Student cannot modify verification fields
    // -------------------------------------------------------------
    await request('PUT', '/api/profiles/student', {
      isVerified: true,
      verificationStatus: 'Approved',
      verifiedAt: new Date(),
      verifiedBy: univ1InDb._id,
    }, student1Token);

    const student1AfterTamper = await User.findById(student1InDb._id);
    assert(
      student1AfterTamper.studentProfile?.isVerified === false &&
      student1AfterTamper.studentProfile?.verificationStatus === 'Pending',
      10,
      'Student cannot modify verification fields directly',
      `Student attempted status tampering; isVerified remains: ${student1AfterTamper.studentProfile?.isVerified}, status: ${student1AfterTamper.studentProfile?.verificationStatus}`
    );

    // -------------------------------------------------------------
    // TEST 11: Duplicate pending requests are rejected (HTTP 409)
    // -------------------------------------------------------------
    const dupRes = await request('POST', '/api/verification/requests', {
      universityId: univ1InDb._id.toString(),
      institutionName: 'Renamed LPU Global Campus',
      registrationNumber: `REG_${timestamp}`,
      programme: 'MCA Software Engineering',
      department: 'School of Computer Science',
      admissionYear: 2024,
      graduationYear: 2026,
    }, student1Token);

    assert(
      dupRes.status === 409,
      11,
      'Duplicate pending requests are rejected (HTTP 409)',
      `Duplicate POST /requests -> ${dupRes.status} (${dupRes.body.message})`
    );

    // -------------------------------------------------------------
    // TEST 12: Already processed requests cannot be processed again (HTTP 400)
    // -------------------------------------------------------------
    const approveRes1 = await request('PATCH', `/api/verification/requests/${req1Id}/approve`, null, univ1Token);
    assert(
      approveRes1.status === 200,
      12,
      'First approval succeeds with HTTP 200',
      `HTTP 200 received on initial approval.`
    );

    const approveRes2 = await request('PATCH', `/api/verification/requests/${req1Id}/approve`, null, univ1Token);
    const rejectAfterApprove = await request('PATCH', `/api/verification/requests/${req1Id}/reject`, {
      rejectionReason: 'Attempting to reject an already approved request',
    }, univ1Token);

    assert(
      approveRes2.status === 400 && rejectAfterApprove.status === 400,
      12,
      'Already processed requests cannot be processed again (HTTP 400)',
      `Re-approve status: ${approveRes2.status} (${approveRes2.body.message}); Re-reject status: ${rejectAfterApprove.status}`
    );

    // -------------------------------------------------------------
    // TEST 13: Approval and rejection persist correctly in MongoDB
    // -------------------------------------------------------------
    const savedReq1 = await VerificationRequest.findById(req1Id);
    const savedStudent1 = await User.findById(student1InDb._id);

    const approvalPersisted =
      savedReq1.status === 'Approved' &&
      savedReq1.reviewedBy.toString() === univ1InDb._id.toString() &&
      savedReq1.reviewedAt instanceof Date &&
      savedStudent1.studentProfile?.isVerified === true &&
      savedStudent1.studentProfile?.verificationStatus === 'Approved' &&
      savedStudent1.studentProfile?.verifiedBy.toString() === univ1InDb._id.toString();

    // Now test rejection persistence on student2
    await request('POST', '/api/auth/register/student', {
      fullName: 'Student Two',
      email: student2Email,
      password: 'Password@123',
      university: 'Renamed LPU Global Campus',
      registrationNumber: `REG2_${timestamp}`,
    });
    const student2InDb = await User.findOne({ email: student2Email });
    testIds.push(student2InDb._id);
    const student2Token = generateToken(student2InDb);

    const subReq2 = await request('POST', '/api/verification/requests', {
      universityId: univ1InDb._id.toString(),
      institutionName: 'Renamed LPU Global Campus',
      registrationNumber: `REG2_${timestamp}`,
      programme: 'B.Tech IT',
      department: 'School of IT',
      admissionYear: 2023,
      graduationYear: 2027,
    }, student2Token);
    const req2Id = subReq2.body.request._id;

    const rejectionReasonText = 'Enrollment registration number not found in student database.';
    const rejRes2 = await request('PATCH', `/api/verification/requests/${req2Id}/reject`, {
      rejectionReason: rejectionReasonText,
    }, univ1Token);

    const savedReq2 = await VerificationRequest.findById(req2Id);
    const savedStudent2 = await User.findById(student2InDb._id);

    const rejectionPersisted =
      rejRes2.status === 200 &&
      savedReq2.status === 'Rejected' &&
      savedReq2.rejectionReason === rejectionReasonText &&
      savedReq2.reviewedBy.toString() === univ1InDb._id.toString() &&
      savedStudent2.studentProfile?.isVerified === false &&
      savedStudent2.studentProfile?.verificationStatus === 'Rejected' &&
      savedStudent2.studentProfile?.verificationRejectionReason === rejectionReasonText;

    assert(
      approvalPersisted && rejectionPersisted,
      13,
      'Approval and rejection persist correctly in MongoDB',
      `Approval persisted (student isVerified: ${savedStudent1.studentProfile?.isVerified}). Rejection persisted with reason: "${savedReq2.rejectionReason}".`
    );

    console.log('\n================================================================');
    console.log(`🎉 ALL ${passedCount} SECURITY & INTEGRITY TESTS PASSED SUCCESSFULLY!`);
    console.log('================================================================\n');

  } finally {
    // Cleanup test artifacts
    if (testIds.length > 0) {
      await VerificationRequest.deleteMany({ student: { $in: testIds } });
      await User.deleteMany({ _id: { $in: testIds } });
    }
    if (server) {
      server.close();
    }
    await mongoose.disconnect();
  }
}

runSecurityTestSuite().catch((err) => {
  console.error('Fatal test error:', err);
  if (server) server.close();
  mongoose.disconnect();
  process.exit(1);
});
