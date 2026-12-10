const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '../.env') });
process.env.NODE_ENV = 'test';

const { connectDB } = require('../src/config/db');
const app = require('../src/app');
const { User, RefreshToken } = require('../src/models');
const {
  DEFAULT_SALT_ROUNDS,
  MIN_SALT_ROUNDS,
  MAX_SALT_ROUNDS,
  resolveSaltRounds,
  isBcryptHash,
  hashPassword,
  comparePassword,
} = require('../src/utils/password');

let server;
let baseUrl;

function request(method, reqPath, body = null, { token = null, cookie = null } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(reqPath, baseUrl);
    const headers = {
      'Content-Type': 'application/json',
    };

    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }

    if (cookie) {
      headers['Cookie'] = cookie;
    }

    const req = http.request(url, { method, headers }, (res) => {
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

    if (body !== null) {
      req.write(JSON.stringify(body));
    }
    req.end();
  });
}

function extractCookieValue(setCookieHeaders, cookieName) {
  if (!Array.isArray(setCookieHeaders)) return null;
  const target = setCookieHeaders.find((c) => c.startsWith(`${cookieName}=`));
  if (!target) return null;
  return target.split(';')[0].slice(cookieName.length + 1);
}

function responseContainsSensitivePassword(body, storedHash = null) {
  const serialized = JSON.stringify(body || {});
  if (serialized.includes('"password"')) return true;
  if (storedHash && serialized.includes(storedHash)) return true;
  return false;
}

async function runBcryptTestSuite() {
  console.log('================================================================');
  console.log('🔐 TALENTGRID CA-4 STAGE 3: BCRYPT PASSWORD HASHING TEST SUITE');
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

  const timestamp = Date.now();
  const testPrefix = `bcrypt_test_${timestamp}`;
  const createdUserIds = [];

  try {
    await connectDB();
    console.log('Connected to MongoDB Atlas.\n');

    server = http.createServer(app);
    await new Promise((resolve) => {
      server.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}`;
        console.log(`Bcrypt test server running at ${baseUrl}\n`);
        resolve();
      });
    });

    console.log('--- Section 1: Password Utility, Salt Rounds & Double-Hash Guards ---');

    const prevSaltEnv = process.env.BCRYPT_SALT_ROUNDS;
    try {
      delete process.env.BCRYPT_SALT_ROUNDS;
      const defaultRounds = resolveSaltRounds();
      process.env.BCRYPT_SALT_ROUNDS = '4';
      const clampedMin = resolveSaltRounds();
      process.env.BCRYPT_SALT_ROUNDS = '99';
      const clampedMax = resolveSaltRounds();
      process.env.BCRYPT_SALT_ROUNDS = '12';
      const validCustom = resolveSaltRounds();
      process.env.BCRYPT_SALT_ROUNDS = 'invalid';
      const invalidFallback = resolveSaltRounds();

      assert(
        defaultRounds === DEFAULT_SALT_ROUNDS &&
          clampedMin === MIN_SALT_ROUNDS &&
          clampedMax === MAX_SALT_ROUNDS &&
          validCustom === 12 &&
          invalidFallback === DEFAULT_SALT_ROUNDS,
        'resolveSaltRounds() enforces safe bounds [10..14] and handles invalid env values'
      );
    } finally {
      if (prevSaltEnv === undefined) delete process.env.BCRYPT_SALT_ROUNDS;
      else process.env.BCRYPT_SALT_ROUNDS = prevSaltEnv;
    }

    const samplePlain = 'TalentGrid@2026!';
    const hashA = await hashPassword(samplePlain);
    const hashB = await hashPassword(samplePlain);
    const rehashedGuard = await hashPassword(hashA);

    assert(
      isBcryptHash(hashA) &&
        isBcryptHash(hashB) &&
        hashA !== samplePlain &&
        hashA !== hashB &&
        rehashedGuard === hashA,
      'hashPassword() generates unique salted bcrypt hashes and prevents double-hashing'
    );

    const compareTrue = await comparePassword(samplePlain, hashA);
    const compareWrong = await comparePassword('WrongPassword!', hashA);
    const comparePlaintextStored = await comparePassword(samplePlain, samplePlain);
    const compareNonString = await comparePassword({ $ne: '' }, hashA);

    assert(
      compareTrue === true &&
        compareWrong === false &&
        comparePlaintextStored === false &&
        compareNonString === false,
      'comparePassword() validates bcrypt hashes safely and rejects plaintext/malformed inputs'
    );

    console.log('\n--- Section 2: Registration Hashing Across All Roles ---');

    const studentEmail = `${testPrefix}_student@talentgrid.edu`;
    const studentPlain = 'StudentPass#2026';
    const resRegStudent = await request('POST', '/api/auth/register/student', {
      fullName: 'Bcrypt Test Student',
      email: studentEmail,
      password: studentPlain,
      university: 'Apex Institute',
      registrationNumber: `BC-${timestamp}`,
    });

    const studentDoc = await User.findOne({ email: studentEmail }).select('+password');
    if (studentDoc) createdUserIds.push(studentDoc._id);

    assert(
      resRegStudent.status === 201 &&
        studentDoc &&
        isBcryptHash(studentDoc.password) &&
        studentDoc.password !== studentPlain &&
        (await bcrypt.compare(studentPlain, studentDoc.password)) &&
        !responseContainsSensitivePassword(resRegStudent.body, studentDoc.password),
      'Student registration hashes password with bcrypt and excludes password from response'
    );

    const bizEmail = `${testPrefix}_business@nexgen.com`;
    const bizPlain = 'BusinessPass#2026';
    const resRegBiz = await request('POST', '/api/auth/register/business', {
      companyName: 'Bcrypt Corp',
      contactPerson: 'Priya Nair',
      workEmail: bizEmail,
      password: bizPlain,
    });
    const bizDoc = await User.findOne({ email: bizEmail }).select('+password');
    if (bizDoc) createdUserIds.push(bizDoc._id);

    assert(
      resRegBiz.status === 201 &&
        bizDoc &&
        isBcryptHash(bizDoc.password) &&
        bizDoc.password !== bizPlain &&
        (await bcrypt.compare(bizPlain, bizDoc.password)) &&
        !responseContainsSensitivePassword(resRegBiz.body, bizDoc.password),
      'Business registration hashes password with bcrypt and excludes password from response'
    );

    const univEmail = `${testPrefix}_univ@apex.edu`;
    const univPlain = 'UniversityPass#2026';
    const resRegUniv = await request('POST', '/api/auth/register/university', {
      institutionName: 'Apex University',
      department: 'Computer Science',
      facultyName: 'Dr. Meera Rao',
      institutionalEmail: univEmail,
      password: univPlain,
    });
    const univDoc = await User.findOne({ email: univEmail }).select('+password');
    if (univDoc) createdUserIds.push(univDoc._id);

    assert(
      resRegUniv.status === 201 &&
        univDoc &&
        isBcryptHash(univDoc.password) &&
        univDoc.password !== univPlain &&
        (await bcrypt.compare(univPlain, univDoc.password)) &&
        !responseContainsSensitivePassword(resRegUniv.body, univDoc.password),
      'University registration hashes password with bcrypt and excludes password from response'
    );

    console.log('\n--- Section 3: Login Verification & Input Hardening ---');

    const resLoginOk = await request('POST', '/api/auth/login', {
      email: studentEmail,
      password: studentPlain,
    });
    const accessToken = resLoginOk.body?.token;
    const refreshToken = extractCookieValue(resLoginOk.headers['set-cookie'], 'refreshToken');

    assert(
      resLoginOk.status === 200 &&
        Boolean(accessToken) &&
        Boolean(refreshToken) &&
        !responseContainsSensitivePassword(resLoginOk.body, studentDoc.password),
      'Correct password authenticates via bcrypt.compare without exposing password hash'
    );

    const resLoginWrong = await request('POST', '/api/auth/login', {
      email: studentEmail,
      password: 'IncorrectPassword!99',
    });
    assert(
      resLoginWrong.status === 401 &&
        resLoginWrong.body?.message === 'Invalid email address or password.',
      'Incorrect password is rejected with HTTP 401 generic invalid-credentials message'
    );

    const resLoginObjectInjection = await request('POST', '/api/auth/login', {
      email: studentEmail,
      password: { $ne: '' },
    });
    assert(
      resLoginObjectInjection.status === 400,
      'Non-string password payload is rejected with HTTP 400'
    );

    console.log('\n--- Section 4: Double-Hash Guard & Unrelated Profile Updates ---');

    const originalHash = studentDoc.password;
    const resProfileUpdate = await request(
      'PUT',
      '/api/profiles/student/me',
      {
        bio: 'Updated bio without touching password',
        password: 'AttemptedPlaintextOverwrite123',
      },
      { token: accessToken }
    );
    const studentAfterProfile = await User.findById(studentDoc._id).select('+password');

    assert(
      resProfileUpdate.status === 200 &&
        studentAfterProfile.password === originalHash &&
        !responseContainsSensitivePassword(resProfileUpdate.body, originalHash),
      'Profile update ignores injected password field and preserves original bcrypt hash'
    );

    // Re-saving a document with an existing bcrypt hash marked modified must not double-hash it
    studentAfterProfile.password = originalHash;
    studentAfterProfile.markModified('password');
    await studentAfterProfile.save();
    const studentAfterResave = await User.findById(studentDoc._id).select('+password');
    assert(
      studentAfterResave.password === originalHash &&
        (await studentAfterResave.matchPassword(studentPlain)),
      'User.save() does not double-hash an already-hashed bcrypt password'
    );

    console.log('\n--- Section 5: Password Update Endpoint & Query Update Hooks ---');

    const resChangeUnauth = await request('PATCH', '/api/auth/change-password', {
      currentPassword: studentPlain,
      newPassword: 'NewStudentPass#2026',
    });
    assert(resChangeUnauth.status === 401, 'Unauthenticated password change returns HTTP 401');

    const resChangeWrongCurrent = await request(
      'PATCH',
      '/api/auth/change-password',
      {
        currentPassword: 'WrongCurrentPassword!',
        newPassword: 'NewStudentPass#2026',
      },
      { token: accessToken }
    );
    assert(resChangeWrongCurrent.status === 401, 'Password change with wrong current password returns HTTP 401');

    const resChangeSame = await request(
      'PATCH',
      '/api/auth/change-password',
      {
        currentPassword: studentPlain,
        newPassword: studentPlain,
      },
      { token: accessToken }
    );
    assert(resChangeSame.status === 400, 'Password change with identical new password returns HTTP 400');

    const updatedPlain = 'UpdatedStudentPass#2026';
    const resChangeOk = await request(
      'PATCH',
      '/api/auth/change-password',
      {
        currentPassword: studentPlain,
        newPassword: updatedPlain,
      },
      { token: accessToken }
    );
    const studentAfterChange = await User.findById(studentDoc._id).select('+password');

    assert(
      resChangeOk.status === 200 &&
        isBcryptHash(studentAfterChange.password) &&
        studentAfterChange.password !== updatedPlain &&
        studentAfterChange.password !== originalHash &&
        !responseContainsSensitivePassword(resChangeOk.body, studentAfterChange.password),
      'Password update stores a new salted bcrypt hash and excludes password from response'
    );

    const resOldPassLogin = await request('POST', '/api/auth/login', {
      email: studentEmail,
      password: studentPlain,
    });
    const resNewPassLogin = await request('POST', '/api/auth/login', {
      email: studentEmail,
      password: updatedPlain,
    });
    const newAccessToken = resNewPassLogin.body?.token;
    const newRefreshToken = extractCookieValue(resNewPassLogin.headers['set-cookie'], 'refreshToken');

    assert(
      resOldPassLogin.status === 401 && resNewPassLogin.status === 200 && Boolean(newAccessToken),
      'Old password fails login while new password authenticates successfully'
    );

    // Direct query update via findOneAndUpdate must also hash plaintext passwords
    const queryUpdatedPlain = 'QueryUpdatedPass#2026';
    await User.findOneAndUpdate(
      { _id: bizDoc._id },
      { $set: { password: queryUpdatedPlain } }
    );
    const bizAfterQueryUpdate = await User.findById(bizDoc._id).select('+password');
    const resBizLoginAfterQuery = await request('POST', '/api/auth/login', {
      email: bizEmail,
      password: queryUpdatedPlain,
    });
    assert(
      isBcryptHash(bizAfterQueryUpdate.password) &&
        bizAfterQueryUpdate.password !== queryUpdatedPlain &&
        resBizLoginAfterQuery.status === 200,
      'Mongoose findOneAndUpdate hashes password updates with bcrypt'
    );

    // insertMany must also hash plaintext passwords
    const bulkEmail = `${testPrefix}_bulk@talentgrid.edu`;
    const bulkPlain = 'BulkInsertPass#2026';
    const insertedDocs = await User.insertMany([
      {
        name: 'Bulk Insert User',
        email: bulkEmail,
        password: bulkPlain,
        role: 'student',
      },
    ]);
    if (insertedDocs[0]) createdUserIds.push(insertedDocs[0]._id);
    const bulkFetched = await User.findOne({ email: bulkEmail }).select('+password');
    assert(
      bulkFetched &&
        isBcryptHash(bulkFetched.password) &&
        bulkFetched.password !== bulkPlain &&
        (await bulkFetched.matchPassword(bulkPlain)),
      'User.insertMany hashes plaintext passwords with bcrypt'
    );

    console.log('\n--- Section 6: Serialization, Admin API, Refresh & RBAC Integrity ---');

    const resMe = await request('GET', '/api/auth/me', null, { token: newAccessToken });
    assert(
      resMe.status === 200 &&
        !responseContainsSensitivePassword(resMe.body, studentAfterChange.password),
      'GET /api/auth/me never exposes password hash'
    );

    // Create a temporary admin to verify admin user listing & detail endpoints never expose hashes
    const adminEmail = `${testPrefix}_admin@talentgrid.edu`;
    const adminPlain = 'AdminPass#2026';
    const adminUser = await User.create({
      name: 'Bcrypt Test Admin',
      email: adminEmail,
      password: adminPlain,
      role: 'admin',
      status: 'active',
    });
    createdUserIds.push(adminUser._id);

    const resAdminLogin = await request('POST', '/api/auth/login', {
      email: adminEmail,
      password: adminPlain,
    });
    const adminToken = resAdminLogin.body?.token;

    const resAdminUsers = await request('GET', `/api/admin/users?search=${testPrefix}`, null, {
      token: adminToken,
    });
    const resAdminUserDetail = await request('GET', `/api/admin/users/${studentDoc._id}`, null, {
      token: adminToken,
    });

    assert(
      resAdminUsers.status === 200 &&
        resAdminUserDetail.status === 200 &&
        !responseContainsSensitivePassword(resAdminUsers.body, studentAfterChange.password) &&
        !responseContainsSensitivePassword(resAdminUserDetail.body, studentAfterChange.password),
      'Admin user list and detail endpoints never expose password hashes'
    );

    const rawStudentObj = studentAfterChange.toObject();
    const rawStudentJson = studentAfterChange.toJSON();
    assert(
      rawStudentObj.password === undefined &&
        rawStudentObj.__v === undefined &&
        rawStudentJson.password === undefined &&
        rawStudentJson.__v === undefined,
      'User.toObject() and User.toJSON() strip password and __v even when +password was selected'
    );

    // Verify refresh token & RBAC behavior remain intact
    const resRefresh = await request('POST', '/api/auth/refresh', null, {
      cookie: `refreshToken=${newRefreshToken}`,
    });
    const resStudentAdminRbac = await request('GET', '/api/admin/dashboard/stats', null, {
      token: newAccessToken,
    });
    assert(
      resRefresh.status === 200 &&
        Boolean(resRefresh.body?.token) &&
        !responseContainsSensitivePassword(resRefresh.body, studentAfterChange.password) &&
        resStudentAdminRbac.status === 403,
      'Refresh-token rotation and RBAC enforcement remain intact'
    );

    console.log('\n================================================================');
    console.log(`🎉 ALL ${passed}/${total} CA-4 STAGE 3 BCRYPT HASHING TESTS PASSED!`);
    console.log('================================================================\n');
  } catch (error) {
    console.error('\n❌ Bcrypt test suite execution failed:', error);
    process.exitCode = 1;
  } finally {
    if (createdUserIds.length > 0) {
      await RefreshToken.deleteMany({ user: { $in: createdUserIds } });
      await User.deleteMany({ _id: { $in: createdUserIds } });
      console.log('Cleaned up bcrypt test fixtures successfully.');
    }
    if (server) {
      server.close();
    }
    await mongoose.connection.close();
  }
}

runBcryptTestSuite();
