const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');

dotenv.config({ path: path.join(__dirname, '../.env') });

// Enable rate limiters explicitly inside this test suite while keeping NODE_ENV=test
process.env.NODE_ENV = 'test';
process.env.RATE_LIMIT_TEST_ENABLED = 'true';

const { connectDB } = require('../src/config/db');
const app = require('../src/app');
const { User, RefreshToken } = require('../src/models');
const { RATE_LIMIT_CONFIG, resolveTrustProxy } = require('../src/middleware/rateLimiter');

let server;
let baseUrl;

function request(method, reqPath, body = null, { token = null, cookie = null, headers = {} } = {}) {
  return new Promise((resolve, reject) => {
    const url = new URL(reqPath, baseUrl);
    const reqHeaders = {
      'Content-Type': 'application/json',
      ...headers,
    };

    if (token) {
      reqHeaders['Authorization'] = `Bearer ${token}`;
    }

    if (cookie) {
      reqHeaders['Cookie'] = cookie;
    }

    const req = http.request(url, { method, headers: reqHeaders }, (res) => {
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

function assertRateLimit429Body(res) {
  return (
    res.status === 429 &&
    res.body &&
    typeof res.body === 'object' &&
    res.body.success === false &&
    res.body.code === 'RATE_LIMIT_EXCEEDED' &&
    typeof res.body.message === 'string' &&
    res.body.message.length > 0 &&
    res.body.stack === undefined &&
    Boolean(res.headers['retry-after'])
  );
}

async function runRateLimitTestSuite() {
  console.log('================================================================');
  console.log('🛡️  TALENTGRID CA-4 STAGE 2: RATE LIMITING & PROXY TEST SUITE');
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
  const testPrefix = `ratelimit_test_${timestamp}`;
  const createdEmails = [];

  try {
    await connectDB();
    console.log('Connected to MongoDB Atlas.\n');

    server = http.createServer(app);
    await new Promise((resolve) => {
      server.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`Rate-limit test server running at ${baseUrl}\n`);
        resolve();
      });
    });

    console.log('--- Section 1: Proxy Configuration & Safe Trust Proxy Guard ---');

    assert(
      app.get('trust proxy') === 1,
      'Express trust proxy defaults to 1 hop (does not blindly trust arbitrary chains)'
    );

    const prevTrustProxy = process.env.TRUST_PROXY;
    try {
      process.env.TRUST_PROXY = 'true';
      const rejectedTrue = resolveTrustProxy();
      process.env.TRUST_PROXY = 'false';
      const parsedFalse = resolveTrustProxy();
      process.env.TRUST_PROXY = '2';
      const parsedTwo = resolveTrustProxy();
      delete process.env.TRUST_PROXY;
      const defaultHops = resolveTrustProxy();

      assert(
        rejectedTrue === 1 && parsedFalse === false && parsedTwo === 2 && defaultHops === 1,
        'resolveTrustProxy() blocks TRUST_PROXY=true and parses hop/boolean overrides safely'
      );
    } finally {
      if (prevTrustProxy === undefined) delete process.env.TRUST_PROXY;
      else process.env.TRUST_PROXY = prevTrustProxy;
    }

    console.log('\n--- Section 2: Registration Limiter (/api/auth/register/*) ---');

    const regIp = '203.0.113.10';
    const studentEmail = `${testPrefix}_student@talentgrid.edu`;
    createdEmails.push(studentEmail.toLowerCase());

    const resRegValid = await request(
      'POST',
      '/api/auth/register/student',
      {
        fullName: 'Rate Limit Student',
        email: studentEmail,
        password: 'SecurePassword123!',
        university: 'Apex Institute',
        registrationNumber: `RL-${timestamp}`,
      },
      { headers: { 'X-Forwarded-For': regIp } }
    );

    assert(
      resRegValid.status === 201 &&
        resRegValid.headers['ratelimit-limit'] === String(RATE_LIMIT_CONFIG.register.limit),
      `First registration succeeds (HTTP 201) with RateLimit-Limit=${RATE_LIMIT_CONFIG.register.limit}`
    );

    const registerPaths = [
      '/api/auth/register/business',
      '/api/auth/register/university',
      '/api/auth/register/student',
      '/api/auth/register/business',
    ];
    let withinRegisterLimitOk = true;
    for (const regPath of registerPaths) {
      const res = await request('POST', regPath, {}, { headers: { 'X-Forwarded-For': regIp } });
      if (res.status !== 400) {
        withinRegisterLimitOk = false;
      }
    }
    assert(
      withinRegisterLimitOk,
      `Requests 2..${RATE_LIMIT_CONFIG.register.limit} across /api/auth/register/* pass rate limiter normally`
    );

    const resRegBlocked = await request(
      'POST',
      '/api/auth/register/student',
      {},
      { headers: { 'X-Forwarded-For': regIp, Origin: 'http://localhost:5173' } }
    );
    assert(
      assertRateLimit429Body(resRegBlocked),
      'Exceeding registration limit returns HTTP 429 with structured RATE_LIMIT_EXCEEDED JSON & Retry-After'
    );
    assert(
      resRegBlocked.headers['access-control-allow-origin'] === 'http://localhost:5173' &&
        resRegBlocked.headers['access-control-allow-credentials'] === 'true',
      'HTTP 429 response preserves CORS headers for browser clients'
    );

    // Separate IP should not be affected by regIp exhaustion
    const resOtherIpReg = await request(
      'POST',
      '/api/auth/register/student',
      {},
      { headers: { 'X-Forwarded-For': '203.0.113.11' } }
    );
    assert(
      resOtherIpReg.status === 400,
      'Different client IP via X-Forwarded-For maintains independent registration quota'
    );

    console.log('\n--- Section 3: Authentication Login Limiter (/api/auth/login) ---');

    // Use the same IP `regIp` to verify exhausting registerLimiter did NOT exhaust loginLimiter
    const resLoginValid = await request(
      'POST',
      '/api/auth/login',
      {
        email: studentEmail,
        password: 'SecurePassword123!',
      },
      { headers: { 'X-Forwarded-For': regIp } }
    );
    const loginCookies = resLoginValid.headers['set-cookie'];
    const accessToken = extractCookieValue(loginCookies, 'token');
    const refreshToken1 = extractCookieValue(loginCookies, 'refreshToken');

    assert(
      resLoginValid.status === 200 &&
        Boolean(accessToken) &&
        Boolean(refreshToken1) &&
        resLoginValid.headers['ratelimit-limit'] === String(RATE_LIMIT_CONFIG.login.limit),
      `Login succeeds (HTTP 200) with JWT + cookies and RateLimit-Limit=${RATE_LIMIT_CONFIG.login.limit}`
    );

    let withinLoginLimitOk = true;
    for (let i = 2; i <= RATE_LIMIT_CONFIG.login.limit; i++) {
      const res = await request(
        'POST',
        '/api/auth/login',
        {},
        { headers: { 'X-Forwarded-For': regIp } }
      );
      if (res.status !== 400) {
        withinLoginLimitOk = false;
      }
    }
    assert(
      withinLoginLimitOk,
      `Requests 2..${RATE_LIMIT_CONFIG.login.limit} to /api/auth/login succeed within limit`
    );

    const resLoginBlocked = await request(
      'POST',
      '/api/auth/login',
      { email: studentEmail, password: 'SecurePassword123!' },
      { headers: { 'X-Forwarded-For': regIp } }
    );
    assert(
      assertRateLimit429Body(resLoginBlocked),
      'Request 11 to /api/auth/login returns HTTP 429 with RATE_LIMIT_EXCEEDED'
    );

    // Spoofing leftmost X-Forwarded-For hop must NOT bypass the 1-hop trusted client IP
    const resSpoofedChain = await request(
      'POST',
      '/api/auth/login',
      { email: studentEmail, password: 'SecurePassword123!' },
      { headers: { 'X-Forwarded-For': `198.51.100.99, ${regIp}` } }
    );
    assert(
      assertRateLimit429Body(resSpoofedChain),
      'Forged leftmost X-Forwarded-For chain cannot bypass rate limit when trust proxy = 1'
    );

    console.log('\n--- Section 4: Refresh Token Limiter (/api/auth/refresh) ---');

    // Same IP `regIp` still has full refreshLimiter quota
    const resRefreshValid = await request(
      'POST',
      '/api/auth/refresh',
      null,
      {
        cookie: `refreshToken=${refreshToken1}`,
        headers: { 'X-Forwarded-For': regIp },
      }
    );
    const rotatedAccessToken = extractCookieValue(resRefreshValid.headers['set-cookie'], 'token');
    const rotatedRefreshToken = extractCookieValue(
      resRefreshValid.headers['set-cookie'],
      'refreshToken'
    );

    assert(
      resRefreshValid.status === 200 &&
        Boolean(rotatedAccessToken) &&
        Boolean(rotatedRefreshToken) &&
        rotatedRefreshToken !== refreshToken1 &&
        resRefreshValid.headers['ratelimit-limit'] === String(RATE_LIMIT_CONFIG.refresh.limit),
      `Refresh rotation succeeds (HTTP 200) with RateLimit-Limit=${RATE_LIMIT_CONFIG.refresh.limit}`
    );

    let withinRefreshLimitOk = true;
    for (let i = 2; i <= RATE_LIMIT_CONFIG.refresh.limit; i++) {
      const res = await request(
        'POST',
        '/api/auth/refresh',
        null,
        { headers: { 'X-Forwarded-For': regIp } }
      );
      if (res.status !== 401) {
        withinRefreshLimitOk = false;
      }
    }
    assert(
      withinRefreshLimitOk,
      `Requests 2..${RATE_LIMIT_CONFIG.refresh.limit} to /api/auth/refresh pass rate limiter normally`
    );

    const resRefreshBlocked = await request(
      'POST',
      '/api/auth/refresh',
      null,
      {
        cookie: `refreshToken=${rotatedRefreshToken}`,
        headers: { 'X-Forwarded-For': regIp },
      }
    );
    assert(
      assertRateLimit429Body(resRefreshBlocked),
      'Request 21 to /api/auth/refresh returns HTTP 429 with RATE_LIMIT_EXCEEDED'
    );

    console.log('\n--- Section 5: General API Limiter (/api/*) & Auth/RBAC Integrity ---');

    // Verify rotated JWT works on /api/auth/me and RBAC still enforces 403 on admin route
    const resMe = await request('GET', '/api/auth/me', null, {
      token: rotatedAccessToken,
      headers: { 'X-Forwarded-For': regIp },
    });
    assert(
      resMe.status === 200 &&
        resMe.body.user.email === studentEmail &&
        resMe.headers['ratelimit-limit'] === String(RATE_LIMIT_CONFIG.api.limit),
      `GET /api/auth/me succeeds with rotated JWT and uses general API limiter (limit=${RATE_LIMIT_CONFIG.api.limit})`
    );

    const resRbac = await request('GET', '/api/admin/dashboard/stats', null, {
      token: rotatedAccessToken,
      headers: { 'X-Forwarded-For': regIp },
    });
    assert(
      resRbac.status === 403,
      'RBAC enforcement preserved on general API routes (student receives HTTP 403 on admin endpoint)'
    );

    // Exhaust remaining general API quota (requests 3..100) using unauthenticated /api/auth/me
    let withinApiLimitOk = true;
    for (let i = 3; i <= RATE_LIMIT_CONFIG.api.limit; i++) {
      const res = await request('GET', '/api/auth/me', null, {
        headers: { 'X-Forwarded-For': regIp },
      });
      if (res.status !== 401) {
        withinApiLimitOk = false;
      }
    }
    assert(
      withinApiLimitOk,
      `Requests 3..${RATE_LIMIT_CONFIG.api.limit} on /api/* succeed within general API limit`
    );

    const resApiBlocked = await request('GET', '/api/projects', null, {
      headers: { 'X-Forwarded-For': regIp },
    });
    assert(
      assertRateLimit429Body(resApiBlocked),
      'Request 101 on general /api/* returns HTTP 429 with RATE_LIMIT_EXCEEDED'
    );

    console.log('\n--- Section 6: Health Endpoint Preservation (/api/health) ---');

    // Even after regIp has exhausted ALL four rate limiters, /api/health must still return 200
    let healthAlwaysAccessible = true;
    for (let i = 0; i < 120; i++) {
      const resHealth = await request('GET', '/api/health', null, {
        headers: { 'X-Forwarded-For': regIp },
      });
      if (resHealth.status !== 200 || resHealth.body?.status !== 'ok') {
        healthAlwaysAccessible = false;
        break;
      }
    }
    assert(
      healthAlwaysAccessible,
      'GET /api/health remains accessible (120/120 HTTP 200) even after all API & auth limiters are exhausted'
    );

    // Cleanup test user and refresh tokens
    const users = await User.find({ email: { $in: createdEmails } }).select('_id');
    const userIds = users.map((u) => u._id);
    if (userIds.length > 0) {
      await RefreshToken.deleteMany({ user: { $in: userIds } });
    }
    await User.deleteMany({ email: { $in: createdEmails } });
    console.log('\nCleaned up rate-limit test fixtures successfully.');

    console.log('================================================================');
    console.log(`🎉 ALL ${passed}/${total} CA-4 STAGE 2 RATE LIMITING TESTS PASSED!`);
    console.log('================================================================\n');
  } catch (error) {
    console.error('\n❌ Rate-limit test suite execution failed:', error);
    try {
      if (createdEmails.length > 0) {
        const users = await User.find({ email: { $in: createdEmails } }).select('_id');
        const userIds = users.map((u) => u._id);
        if (userIds.length > 0) {
          await RefreshToken.deleteMany({ user: { $in: userIds } });
        }
        await User.deleteMany({ email: { $in: createdEmails } });
      }
    } catch {
      // Ignore cleanup errors
    }
    process.exitCode = 1;
  } finally {
    if (server) {
      server.close();
    }
    await mongoose.connection.close();
  }
}

runRateLimitTestSuite();
