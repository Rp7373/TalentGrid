const http = require('http');
const path = require('path');
const dotenv = require('dotenv');
const mongoose = require('mongoose');
const jwt = require('jsonwebtoken');

dotenv.config({ path: path.join(__dirname, '../.env') });

const { connectDB } = require('../src/config/db');
const app = require('../src/app');
const { User, RefreshToken, AuditLog } = require('../src/models');
const {
  hashToken,
  getAccessTokenSecret,
  getRefreshTokenSecret,
  validateJwtConfig,
  getCookieOptions,
} = require('../src/utils/jwt');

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

function extractCookieValue(setCookieHeaders, cookieName) {
  if (!Array.isArray(setCookieHeaders)) return null;
  const target = setCookieHeaders.find((c) => c.startsWith(`${cookieName}=`));
  if (!target) return null;
  const firstSegment = target.split(';')[0];
  return firstSegment.slice(cookieName.length + 1);
}

function findCookieHeader(setCookieHeaders, cookieName) {
  if (!Array.isArray(setCookieHeaders)) return '';
  return setCookieHeaders.find((c) => c.startsWith(`${cookieName}=`)) || '';
}

async function runRefreshTokenTestSuite() {
  console.log('================================================================');
  console.log('🔄 TALENTGRID CA-4 STAGE 1A: ACCESS & REFRESH TOKEN TEST SUITE');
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
  const testPrefix = `refresh_test_${timestamp}`;
  let studentId = null;
  let adminId = null;

  try {
    await connectDB();
    console.log('Connected to MongoDB Atlas.\n');

    server = http.createServer(app);
    await new Promise((resolve) => {
      server.listen(0, () => {
        const port = server.address().port;
        baseUrl = `http://127.0.0.1:${port}`;
        console.log(`Refresh test server running at ${baseUrl}\n`);
        resolve();
      });
    });

    // Provision test student and admin
    const studentUser = await User.create({
      name: 'Stage1A Student',
      email: `${testPrefix}_student@talentgrid.edu`,
      password: 'SecurePassword123!',
      role: 'student',
      status: 'active',
    });
    studentId = studentUser._id;

    const adminUser = await User.create({
      name: 'Stage1A Admin',
      email: `${testPrefix}_admin@talentgrid.edu`,
      password: 'AdminPassword123!',
      role: 'admin',
      status: 'active',
    });
    adminId = adminUser._id;

    console.log('--- Section 1: Dual-Token Login & Hashed Storage ---');

    const resLogin = await request('POST', '/api/auth/login', {
      email: studentUser.email,
      password: 'SecurePassword123!',
    });

    const loginCookies = resLogin.headers['set-cookie'];
    const accessCookieStr = findCookieHeader(loginCookies, 'token');
    const refreshCookieStr = findCookieHeader(loginCookies, 'refreshToken');
    const accessToken = extractCookieValue(loginCookies, 'token');
    const refreshToken1 = extractCookieValue(loginCookies, 'refreshToken');

    assert(resLogin.status === 200 && resLogin.body.token === accessToken, 'Login returns HTTP 200 with access token matching cookie');
    assert(
      accessCookieStr.includes('HttpOnly') && accessCookieStr.includes('Path=/'),
      'Access cookie is HttpOnly with Path=/'
    );
    assert(
      refreshCookieStr.includes('HttpOnly') && refreshCookieStr.includes('Path=/api/auth'),
      'Refresh cookie is HttpOnly with Path=/api/auth'
    );

    const decodedAccess = jwt.verify(accessToken, getAccessTokenSecret());
    const decodedRefresh = jwt.verify(refreshToken1, getRefreshTokenSecret());
    const accessLifetimeSec = decodedAccess.exp - decodedAccess.iat;
    const refreshLifetimeSec = decodedRefresh.exp - decodedRefresh.iat;

    assert(accessLifetimeSec === 15 * 60, `Access token lifetime is 15 minutes (${accessLifetimeSec}s)`);
    assert(refreshLifetimeSec === 7 * 24 * 60 * 60, `Refresh token lifetime is 7 days (${refreshLifetimeSec}s)`);

    const storedHash1 = hashToken(refreshToken1);
    const dbToken1 = await RefreshToken.findOne({ tokenHash: storedHash1 });
    assert(
      dbToken1 &&
        dbToken1.tokenHash === storedHash1 &&
        dbToken1.tokenHash !== refreshToken1 &&
        dbToken1.user.toString() === studentId.toString() &&
        dbToken1.familyId === decodedRefresh.familyId &&
        dbToken1.revokedAt === null,
      'Refresh token is stored strictly as SHA-256 hash with user and familyId in MongoDB'
    );

    // Refresh token must NOT be accepted as an access token on /api/auth/me
    const resRefreshAsBearer = await request('GET', '/api/auth/me', null, refreshToken1);
    assert(resRefreshAsBearer.status === 401, 'Refresh token rejected when presented as Bearer access token');

    console.log('\n--- Section 2: Token Rotation & Family Continuity ---');

    const resRefresh1 = await request('POST', '/api/auth/refresh', null, null, `refreshToken=${refreshToken1}`);
    const refresh1Cookies = resRefresh1.headers['set-cookie'];
    const rotatedAccessToken = extractCookieValue(refresh1Cookies, 'token');
    const refreshToken2 = extractCookieValue(refresh1Cookies, 'refreshToken');

    assert(
      resRefresh1.status === 200 && rotatedAccessToken && refreshToken2 && refreshToken2 !== refreshToken1,
      'POST /api/auth/refresh rotates refresh token and issues new access token'
    );

    const oldRecordAfterRotation = await RefreshToken.findById(dbToken1._id);
    const dbToken2 = await RefreshToken.findOne({ tokenHash: hashToken(refreshToken2) });
    assert(
      oldRecordAfterRotation.revokedAt !== null &&
        oldRecordAfterRotation.replacedByTokenHash === hashToken(refreshToken2) &&
        dbToken2 &&
        dbToken2.familyId === dbToken1.familyId &&
        dbToken2.revokedAt === null,
      'Previous refresh token revoked with replacedByTokenHash; new token preserves same familyId'
    );

    const resMeWithRotated = await request('GET', '/api/auth/me', null, null, `token=${rotatedAccessToken}`);
    assert(resMeWithRotated.status === 200 && resMeWithRotated.body.user.email === studentUser.email, 'Rotated access token authenticates /api/auth/me');

    console.log('\n--- Section 3: Concurrent Refresh Safety & Reuse Detection ---');

    // Concurrent refresh race with refreshToken2: exactly one wins (200), the other triggers reuse revocation (401)
    const [concA, concB] = await Promise.all([
      request('POST', '/api/auth/refresh', null, null, `refreshToken=${refreshToken2}`),
      request('POST', '/api/auth/refresh', null, null, `refreshToken=${refreshToken2}`),
    ]);
    const concStatuses = [concA.status, concB.status].sort((a, b) => a - b);
    assert(
      concStatuses[0] === 200 && concStatuses[1] === 401,
      `Concurrent refresh with same token allows exactly one winner (statuses: ${concStatuses.join(', ')})`
    );

    const winnerRes = concA.status === 200 ? concA : concB;
    const loserRes = concA.status === 401 ? concA : concB;
    const refreshToken3 = extractCookieValue(winnerRes.headers['set-cookie'], 'refreshToken');
    const loserClearAccess = findCookieHeader(loserRes.headers['set-cookie'], 'token');
    const loserClearRefresh = findCookieHeader(loserRes.headers['set-cookie'], 'refreshToken');
    assert(
      Boolean(refreshToken3) &&
        refreshToken3 !== refreshToken2 &&
        loserClearAccess.includes('token=;') &&
        loserClearRefresh.includes('refreshToken=;'),
      'Concurrent refresh winner issues rotated token while competing request clears auth cookies on 401'
    );

    const originalAfterRace = await RefreshToken.findOne({ tokenHash: hashToken(refreshToken2) });
    const replacementAfterRace = await RefreshToken.findOne({ tokenHash: hashToken(refreshToken3) });
    const activeInCompromisedFamily = await RefreshToken.countDocuments({
      familyId: dbToken1.familyId,
      revokedAt: null,
    });

    assert(
      originalAfterRace &&
        originalAfterRace.revokedAt !== null &&
        originalAfterRace.replacedByTokenHash === hashToken(refreshToken3),
      'Original concurrent refresh token is revoked with replacedByTokenHash pointing to winner token'
    );
    assert(
      replacementAfterRace &&
        replacementAfterRace.familyId === dbToken1.familyId &&
        replacementAfterRace.revokedAt !== null &&
        replacementAfterRace.revokedReason.toLowerCase().includes('reuse') &&
        activeInCompromisedFamily === 0,
      'Compromised family has zero active tokens and winner replacement token is revoked by reuse detection'
    );

    const resUseWinnerAfterRace = await request('POST', '/api/auth/refresh', null, null, `refreshToken=${refreshToken3}`);
    assert(
      resUseWinnerAfterRace.status === 401,
      'Winner refresh token from compromised concurrent family is rejected with HTTP 401'
    );

    // Log in cleanly again to test explicit sequential reuse detection on a fresh active family
    const resFreshLogin = await request('POST', '/api/auth/login', {
      email: studentUser.email,
      password: 'SecurePassword123!',
    });
    const freshRefresh1 = extractCookieValue(resFreshLogin.headers['set-cookie'], 'refreshToken');
    const resFreshRotate = await request('POST', '/api/auth/refresh', null, null, `refreshToken=${freshRefresh1}`);
    const freshRefresh2 = extractCookieValue(resFreshRotate.headers['set-cookie'], 'refreshToken');
    assert(resFreshRotate.status === 200 && freshRefresh2, 'Fresh session rotation succeeded before reuse test');

    // Replay revoked freshRefresh1 while freshRefresh2 is active
    const resReuse = await request('POST', '/api/auth/refresh', null, null, `refreshToken=${freshRefresh1}`);
    const reuseClearAccess = findCookieHeader(resReuse.headers['set-cookie'], 'token');
    const reuseClearRefresh = findCookieHeader(resReuse.headers['set-cookie'], 'refreshToken');
    assert(
      resReuse.status === 401 &&
        reuseClearAccess.includes('token=;') &&
        reuseClearRefresh.includes('refreshToken=;'),
      'Replaying revoked refresh token returns HTTP 401 and clears both auth cookies'
    );

    // Ensure the active descendant freshRefresh2 in the same family was also revoked
    const activeDescendant = await RefreshToken.findOne({ tokenHash: hashToken(freshRefresh2) });
    assert(
      activeDescendant && activeDescendant.revokedAt !== null && activeDescendant.revokedReason.includes('reuse'),
      'Entire token family is revoked when refresh token reuse is detected'
    );

    const resUseRevokedDescendant = await request('POST', '/api/auth/refresh', null, null, `refreshToken=${freshRefresh2}`);
    assert(resUseRevokedDescendant.status === 401, 'Descendant token from compromised family is rejected on refresh');

    console.log('\n--- Section 4: Logout Revocation & Invalid/Expired Tokens ---');

    const resLogoutLogin = await request('POST', '/api/auth/login', {
      email: studentUser.email,
      password: 'SecurePassword123!',
    });
    const logoutRefresh = extractCookieValue(resLogoutLogin.headers['set-cookie'], 'refreshToken');
    const resLogout = await request('POST', '/api/auth/logout', null, null, `refreshToken=${logoutRefresh}`);
    const logoutCookies = resLogout.headers['set-cookie'];
    const logoutClearedToken = findCookieHeader(logoutCookies, 'token');
    const logoutClearedRefresh = findCookieHeader(logoutCookies, 'refreshToken');

    assert(
      resLogout.status === 200 &&
        logoutClearedToken.includes('token=;') &&
        logoutClearedRefresh.includes('refreshToken=;') &&
        logoutClearedRefresh.includes('Path=/api/auth'),
      'Logout clears both token (/) and refreshToken (/api/auth) cookies'
    );

    const loggedOutDoc = await RefreshToken.findOne({ tokenHash: hashToken(logoutRefresh) });
    assert(loggedOutDoc && loggedOutDoc.revokedAt !== null, 'Logout marks active refresh token as revoked in MongoDB');

    const resRefreshAfterLogout = await request('POST', '/api/auth/refresh', null, null, `refreshToken=${logoutRefresh}`);
    assert(resRefreshAfterLogout.status === 401, 'Refresh fails with 401 after logout');

    // Tampered refresh token
    const resTamperedRefresh = await request('POST', '/api/auth/refresh', null, null, 'refreshToken=tampered.jwt.value');
    assert(resTamperedRefresh.status === 401, 'Tampered refresh token rejected with HTTP 401');

    // Expired refresh token
    const expiredRefresh = jwt.sign(
      { id: studentId.toString(), familyId: 'expired-family', jti: 'expired-jti', type: 'refresh' },
      getRefreshTokenSecret(),
      { expiresIn: '-1s' }
    );
    const resExpiredRefresh = await request('POST', '/api/auth/refresh', null, null, `refreshToken=${expiredRefresh}`);
    assert(
      resExpiredRefresh.status === 401 && resExpiredRefresh.body.message.toLowerCase().includes('expired'),
      'Expired refresh token rejected with HTTP 401'
    );

    console.log('\n--- Section 5: User Suspension Revokes Active Refresh Tokens ---');

    const resAdminLogin = await request('POST', '/api/auth/login', {
      email: adminUser.email,
      password: 'AdminPassword123!',
    });
    const adminToken = resAdminLogin.body.token;

    const resPreSuspendLogin = await request('POST', '/api/auth/login', {
      email: studentUser.email,
      password: 'SecurePassword123!',
    });
    const preSuspendRefresh = extractCookieValue(resPreSuspendLogin.headers['set-cookie'], 'refreshToken');

    const resSuspend = await request(
      'PATCH',
      `/api/admin/users/${studentId}/suspend`,
      { reason: 'CA-4 Stage 1A suspension token revocation check' },
      adminToken
    );
    assert(resSuspend.status === 200, 'Admin successfully suspends target user');

    const activeTokensAfterSuspend = await RefreshToken.countDocuments({ user: studentId, revokedAt: null });
    assert(activeTokensAfterSuspend === 0, 'All active refresh tokens for suspended user are revoked in MongoDB');

    const resRefreshSuspended = await request('POST', '/api/auth/refresh', null, null, `refreshToken=${preSuspendRefresh}`);
    assert(resRefreshSuspended.status === 401, 'Suspended user cannot refresh using token revoked during admin suspension');

    // Also verify status check inside refresh controller when account is suspended without prior token revocation
    const tempSuspendedUser = await User.create({
      name: 'DB Suspended User',
      email: `${testPrefix}_dbsuspend@talentgrid.edu`,
      password: 'SecurePassword123!',
      role: 'student',
      status: 'active',
    });
    const resTempLogin = await request('POST', '/api/auth/login', {
      email: tempSuspendedUser.email,
      password: 'SecurePassword123!',
    });
    const tempRefresh = extractCookieValue(resTempLogin.headers['set-cookie'], 'refreshToken');
    await User.updateOne({ _id: tempSuspendedUser._id }, { status: 'suspended' });
    const resDbSuspendRefresh = await request('POST', '/api/auth/refresh', null, null, `refreshToken=${tempRefresh}`);
    assert(
      resDbSuspendRefresh.status === 403 && resDbSuspendRefresh.body.message.includes('suspended'),
      'Refresh endpoint returns HTTP 403 and revokes session if user status becomes suspended'
    );
    await RefreshToken.deleteMany({ user: tempSuspendedUser._id });
    await User.deleteOne({ _id: tempSuspendedUser._id });

    console.log('\n--- Section 6: Production Secret Guard & Cross-Site Cookie Config ---');

    const prevEnv = {
      NODE_ENV: process.env.NODE_ENV,
      JWT_ACCESS_SECRET: process.env.JWT_ACCESS_SECRET,
      JWT_SECRET: process.env.JWT_SECRET,
      JWT_REFRESH_SECRET: process.env.JWT_REFRESH_SECRET,
      COOKIE_SAMESITE: process.env.COOKIE_SAMESITE,
    };

    let prodFailFastTriggered = false;
    try {
      process.env.NODE_ENV = 'production';
      delete process.env.JWT_ACCESS_SECRET;
      delete process.env.JWT_SECRET;
      delete process.env.JWT_REFRESH_SECRET;
      validateJwtConfig();
    } catch {
      prodFailFastTriggered = true;
    } finally {
      Object.entries(prevEnv).forEach(([k, v]) => {
        if (v === undefined) delete process.env[k];
        else process.env[k] = v;
      });
    }
    assert(prodFailFastTriggered, 'validateJwtConfig() fails fast when production secrets are missing');

    // Verify SameSite=None automatically enforces Secure=true
    const prevSameSite = process.env.COOKIE_SAMESITE;
    process.env.COOKIE_SAMESITE = 'none';
    const crossSiteCookieOpts = getCookieOptions('/api/auth');
    if (prevSameSite === undefined) delete process.env.COOKIE_SAMESITE;
    else process.env.COOKIE_SAMESITE = prevSameSite;

    assert(
      crossSiteCookieOpts.sameSite === 'none' &&
        crossSiteCookieOpts.secure === true &&
        crossSiteCookieOpts.httpOnly === true &&
        crossSiteCookieOpts.path === '/api/auth',
      'COOKIE_SAMESITE=none enforces Secure=true, HttpOnly=true, and Path=/api/auth'
    );

    // Cleanup test fixtures
    await RefreshToken.deleteMany({ user: { $in: [studentId, adminId] } });
    await AuditLog.deleteMany({ targetId: studentId }, { allowAuditCleanup: true });
    await User.deleteMany({ _id: { $in: [studentId, adminId] } });
    console.log('\nCleaned up Stage 1A test fixtures successfully.');

    console.log('================================================================');
    console.log(`🎉 ALL ${passed}/${total} CA-4 STAGE 1A REFRESH TOKEN TESTS PASSED!`);
    console.log('================================================================\n');
  } catch (error) {
    console.error('\n❌ Stage 1A test suite execution failed:', error);
    try {
      const cleanupIds = [studentId, adminId].filter(Boolean);
      if (cleanupIds.length > 0) {
        await RefreshToken.deleteMany({ user: { $in: cleanupIds } });
        await AuditLog.deleteMany({ targetId: { $in: cleanupIds } }, { allowAuditCleanup: true });
        await User.deleteMany({ _id: { $in: cleanupIds } });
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

runRefreshTokenTestSuite();
