const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

dotenv.config({ path: path.join(__dirname, '../.env') });
// Run integration suite in test mode so repeated test fixtures do not exhaust production rate limits
process.env.NODE_ENV = 'test';

const { connectDB } = require('../src/config/db');
const app = require('../src/app');
const { User, RefreshToken } = require('../src/models');
const { generateToken } = require('../src/utils/jwt');

let server;
let baseUrl;

function request(method, reqPath, body = null, token = null, cookie = null) {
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

    if (cookie) {
      options.headers['Cookie'] = cookie;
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

async function runAuthTestSuite() {
  console.log('================================================================');
  console.log('🔐 TALENTGRID PHASE 2: AUTHENTICATION & AUTHORIZATION SUITE');
  console.log('================================================================\n');

  let passed = 0;
  let total = 0;

  function assert(condition, message) {
    total++;
    if (condition) {
      passed++;
      console.log(`  ✅ [PASS ${total.toString().padStart(2, '0')}/32] ${message}`);
    } else {
      console.error(`  ❌ [FAIL ${total.toString().padStart(2, '0')}/32] ${message}`);
      throw new Error(`Assertion failed: ${message}`);
    }
  }

  try {
    await connectDB();
    console.log('Connected to MongoDB Atlas.\n');

    server = http.createServer(app);
    await new Promise((resolve) => {
      server.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`Auth test server running at ${baseUrl}\n`);
        resolve();
      });
    });

    const timestamp = Date.now();
    const testPrefix = `auth_test_${timestamp}`;

    // Clean up any stale test accounts
    await User.deleteMany({ email: { $regex: testPrefix } });

    console.log('--- Section 1: User Registration Workflows ---');

    // 1. Student registration
    const studentPayload = {
      fullName: 'Aarav Sharma',
      email: `${testPrefix}_student@talentgrid.edu`,
      password: 'SecurePassword123!',
      university: 'Apex Institute of Technology',
      registrationNumber: `REG-${timestamp}`,
    };
    const resRegStudent = await request('POST', '/api/auth/register/student', studentPayload);
    assert(resRegStudent.status === 201 && resRegStudent.body.user.role === 'student', 'Student registration succeeds with HTTP 201');

    // 2. Duplicate student registration
    const resDupStudent = await request('POST', '/api/auth/register/student', studentPayload);
    assert(resDupStudent.status === 409, 'Duplicate student registration returns HTTP 409 Conflict');

    // 3. Business registration
    const businessPayload = {
      companyName: 'NexGen Cloud Systems',
      contactPerson: 'Priya Verma',
      workEmail: `${testPrefix}_business@nexgen.com`,
      website: 'https://nexgen.example.com',
      password: 'SecurePassword123!',
    };
    const resRegBusiness = await request('POST', '/api/auth/register/business', businessPayload);
    assert(resRegBusiness.status === 201 && resRegBusiness.body.user.role === 'business', 'Business registration succeeds with HTTP 201');

    // 4. Duplicate business registration
    const resDupBusiness = await request('POST', '/api/auth/register/business', businessPayload);
    assert(resDupBusiness.status === 409, 'Duplicate business registration returns HTTP 409 Conflict');

    // 5. University registration
    const universityPayload = {
      institutionName: 'Apex Institute of Technology',
      department: 'Computer Applications',
      facultyName: 'Dr. Suresh Nair',
      institutionalEmail: `${testPrefix}_univ@apex.edu`,
      password: 'SecurePassword123!',
    };
    const resRegUniv = await request('POST', '/api/auth/register/university', universityPayload);
    assert(
      resRegUniv.status === 201 &&
      resRegUniv.body.user.role === 'university' &&
      resRegUniv.body.user.universityProfile.isAuthorized === false,
      'University registration succeeds with isAuthorized strictly false'
    );

    // 6. Duplicate university registration
    const resDupUniv = await request('POST', '/api/auth/register/university', universityPayload);
    assert(resDupUniv.status === 409, 'Duplicate university registration returns HTTP 409 Conflict');

    // 7. Prevent public admin registration / role escalation
    const resEscalateAdmin = await request('POST', '/api/auth/register/student', {
      ...studentPayload,
      email: `${testPrefix}_fakeadmin@talentgrid.edu`,
      role: 'admin',
    });
    const fakeAdminDoc = await User.findOne({ email: `${testPrefix}_fakeadmin@talentgrid.edu` });
    assert(fakeAdminDoc && fakeAdminDoc.role === 'student', 'Public registration strictly ignores admin role injection');

    console.log('\n--- Section 2: Input Validation Safeguards ---');

    // 8. Invalid email format
    const resInvalidEmail = await request('POST', '/api/auth/register/student', {
      ...studentPayload,
      email: 'not-an-email',
    });
    assert(resInvalidEmail.status === 400, 'Invalid email format is rejected with HTTP 400');

    // 9. Short password (< 6 chars)
    const resShortPass = await request('POST', '/api/auth/register/student', {
      ...studentPayload,
      email: `${testPrefix}_shortpass@talentgrid.edu`,
      password: '123',
    });
    assert(resShortPass.status === 400, 'Short password (< 6 characters) is rejected with HTTP 400');

    // 10. Missing required fields
    const resMissingFields = await request('POST', '/api/auth/register/business', {
      workEmail: `${testPrefix}_missing@nexgen.com`,
    });
    assert(resMissingFields.status === 400, 'Missing mandatory registration fields returns HTTP 400');

    console.log('\n--- Section 3: Authentication & Login Workflows ---');

    // 11. Successful login with HttpOnly cookie & JWT token
    const resLogin = await request('POST', '/api/auth/login', {
      email: studentPayload.email,
      password: studentPayload.password,
    });
    const setCookie = resLogin.headers['set-cookie'];
    const hasHttpOnlyCookie = setCookie && setCookie.some((c) => c.includes('token=') && c.includes('HttpOnly'));
    assert(resLogin.status === 200 && resLogin.body.token && hasHttpOnlyCookie, 'Login returns HTTP 200, JWT token, and HttpOnly cookie');

    const studentToken = resLogin.body.token;
    const cookieHeader = setCookie ? setCookie[0].split(';')[0] : '';

    // 12. Login with incorrect password
    const resWrongPass = await request('POST', '/api/auth/login', {
      email: studentPayload.email,
      password: 'WrongPassword999!',
    });
    assert(resWrongPass.status === 401, 'Incorrect password rejected with HTTP 401');

    // 13. Login with non-existent email
    const resNonExistent = await request('POST', '/api/auth/login', {
      email: `${testPrefix}_ghost@talentgrid.edu`,
      password: 'Password123!',
    });
    assert(resNonExistent.status === 401, 'Non-existent account rejected with HTTP 401');

    // 14. Missing credentials in login payload
    const resEmptyLogin = await request('POST', '/api/auth/login', {});
    assert(resEmptyLogin.status === 400, 'Missing login credentials rejected with HTTP 400');

    console.log('\n--- Section 4: Session & Token Verification ---');

    // 15. Verify session via Authorization Bearer header
    const resMeBearer = await request('GET', '/api/auth/me', null, studentToken);
    assert(resMeBearer.status === 200 && resMeBearer.body.user.email === studentPayload.email.toLowerCase(), 'GET /api/auth/me succeeds with Bearer token');

    // 16. Verify session via HttpOnly Cookie
    const resMeCookie = await request('GET', '/api/auth/me', null, null, cookieHeader);
    assert(resMeCookie.status === 200 && resMeCookie.body.user.role === 'student', 'GET /api/auth/me succeeds with HttpOnly Cookie');

    // 17. Unauthenticated request rejected
    const resUnauth = await request('GET', '/api/auth/me');
    assert(resUnauth.status === 401, 'Request without token returns HTTP 401 Unauthorized');

    // 18. Invalid / tampered token rejected
    const resTampered = await request('GET', '/api/auth/me', null, 'invalid.tampered.token');
    assert(resTampered.status === 401, 'Tampered token returns HTTP 401 Unauthorized');

    // 19. Expired token rejected
    const secret = process.env.JWT_ACCESS_SECRET || process.env.JWT_SECRET || 'talentgrid_dev_jwt_secret_key_change_in_production';
    const expiredToken = jwt.sign(
      { id: resLogin.body.user._id, email: studentPayload.email, role: 'student' },
      secret,
      { expiresIn: '-1s' }
    );
    const resExpired = await request('GET', '/api/auth/me', null, expiredToken);
    assert(resExpired.status === 401 && resExpired.body.message.includes('expired'), 'Expired token returns HTTP 401 Session expired');

    console.log('\n--- Section 5: Role-Based Access Control (RBAC) ---');

    const resBizLogin = await request('POST', '/api/auth/login', {
      email: businessPayload.workEmail,
      password: businessPayload.password,
    });
    const businessToken = resBizLogin.body.token;

    const resUnivLogin = await request('POST', '/api/auth/login', {
      email: universityPayload.institutionalEmail,
      password: universityPayload.password,
    });
    const universityToken = resUnivLogin.body.token;

    // 20. Student cannot access Business project creation
    const resStudentCreateProj = await request('POST', '/api/projects', { title: 'Unauthorized' }, studentToken);
    assert(resStudentCreateProj.status === 403, 'Student blocked from business project creation (HTTP 403)');

    // 21. Business cannot apply to projects
    const resBizApply = await request('POST', '/api/applications', { project: new mongoose.Types.ObjectId() }, businessToken);
    assert(resBizApply.status === 403, 'Business blocked from submitting applications (HTTP 403)');

    // 22. University cannot create projects
    const resUnivCreateProj = await request('POST', '/api/projects', { title: 'Unauthorized' }, universityToken);
    assert(resUnivCreateProj.status === 403, 'University blocked from project creation (HTTP 403)');

    // 23. Student cannot access Admin routes
    const resStudentAdmin = await request('GET', '/api/admin/dashboard/stats', null, studentToken);
    assert(resStudentAdmin.status === 403, 'Student blocked from admin dashboard (HTTP 403)');

    // 24. Business cannot access Admin routes
    const resBizAdmin = await request('GET', '/api/admin/dashboard/stats', null, businessToken);
    assert(resBizAdmin.status === 403, 'Business blocked from admin dashboard (HTTP 403)');

    // 25. University cannot access Admin routes
    const resUnivAdmin = await request('GET', '/api/admin/dashboard/stats', null, universityToken);
    assert(resUnivAdmin.status === 403, 'University blocked from admin dashboard (HTTP 403)');

    console.log('\n--- Section 6: Account Security & Tampering Resistance ---');

    // Suspend student account directly in DB to test suspension security
    await User.updateOne({ email: studentPayload.email.toLowerCase() }, { status: 'suspended', suspensionReason: 'Security audit test' });

    // 26. Suspended account login rejected
    const resSuspendedLogin = await request('POST', '/api/auth/login', {
      email: studentPayload.email,
      password: studentPayload.password,
    });
    assert(resSuspendedLogin.status === 403, 'Suspended user cannot authenticate via login (HTTP 403)');

    // 27. Suspended account token rejected on protected routes
    const resSuspendedRoute = await request('GET', '/api/auth/me', null, studentToken);
    assert(resSuspendedRoute.status === 403, 'Suspended user token rejected on protected routes (HTTP 403)');

    // Reactivate student account
    await User.updateOne({ email: studentPayload.email.toLowerCase() }, { status: 'active', suspensionReason: '' });

    // 28. Role immutability on profile update
    const resTamperRole = await request(
      'PUT',
      '/api/profiles/student/me',
      { name: 'Aarav Hacked', role: 'admin' },
      studentToken
    );
    const checkedUser = await User.findOne({ email: studentPayload.email.toLowerCase() });
    assert(checkedUser.role === 'student', 'User cannot escalate role via profile update (role remains student)');

    // 29. Bcrypt password hashing verification
    const rawUserDoc = await User.findOne({ email: studentPayload.email.toLowerCase() }).select('+password');
    const isBcryptHash = rawUserDoc.password.startsWith('$2a$') || rawUserDoc.password.startsWith('$2b$');
    const matchesPassword = await bcrypt.compare(studentPayload.password, rawUserDoc.password);
    assert(isBcryptHash && matchesPassword, 'Password is stored as a valid salted bcrypt hash in MongoDB');

    // 30. Clean serialization (password stripped in toJSON)
    const jsonUser = rawUserDoc.toJSON();
    assert(jsonUser.password === undefined && jsonUser.__v === undefined, 'User.toJSON() strips password and __v from output');

    console.log('\n--- Section 7: Session Termination & Persistence ---');

    // 31. Logout clears auth cookie
    const resLogout = await request('POST', '/api/auth/logout', null, studentToken);
    const logoutCookie = resLogout.headers['set-cookie'];
    const isCookieCleared = logoutCookie && logoutCookie.some((c) => c.includes('token=;') || c.includes('expires='));
    assert(resLogout.status === 200 && isCookieCleared, 'POST /api/auth/logout successfully clears auth cookie');

    // 32. Reconnection persistence
    await mongoose.connection.close();
    await connectDB();
    const persistedUser = await User.findOne({ email: studentPayload.email.toLowerCase() });
    assert(persistedUser && persistedUser.name === 'Aarav Hacked', 'User record persists across database reconnection');

    // Cleanup test accounts and their refresh tokens
    const testUsers = await User.find({ email: { $regex: testPrefix } }).select('_id');
    const testUserIds = testUsers.map((u) => u._id);
    if (testUserIds.length > 0) {
      await RefreshToken.deleteMany({ user: { $in: testUserIds } });
    }
    await User.deleteMany({ email: { $regex: testPrefix } });
    console.log('\nCleaned up test fixtures successfully.');

    console.log('================================================================');
    console.log(`🎉 ALL 32/32 PHASE 2 AUTHENTICATION & RBAC TESTS PASSED!`);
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

runAuthTestSuite();
