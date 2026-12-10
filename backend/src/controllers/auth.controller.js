const jwt = require('jsonwebtoken');
const mongoose = require('mongoose');
const { User, RefreshToken } = require('../models');
const {
  REFRESH_COOKIE_NAME,
  hashToken,
  generateFamilyId,
  generateAccessToken,
  generateRefreshToken,
  verifyRefreshToken,
  setAuthCookies,
  clearAuthCookies,
} = require('../utils/jwt');

/**
 * Helper: Extract client metadata for session auditing.
 */
const getClientMeta = (req) => ({
  ipAddress: req.ip || req.socket?.remoteAddress || '',
  userAgent: req.get('user-agent') || '',
});

/**
 * Helper: Compute token expiration Date from a newly signed JWT.
 */
const getTokenExpiresAt = (signedJwt, fallbackMs) => {
  const decoded = jwt.decode(signedJwt);
  if (decoded && decoded.exp) {
    return new Date(decoded.exp * 1000);
  }
  return new Date(Date.now() + fallbackMs);
};

/**
 * Register a new Student / Professional account.
 * Route: POST /api/auth/register/student
 * Access: Public
 */
const registerStudent = async (req, res, next) => {
  try {
    const { fullName, email, password, university, registrationNumber } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    // Check if account already exists
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this email address already exists. Please sign in instead.',
      });
    }

    const user = await User.create({
      name: fullName.trim(),
      email: normalizedEmail,
      password,
      role: 'student',
      studentProfile: {
        university: university ? university.trim() : '',
        registrationNumber: registrationNumber ? registrationNumber.trim() : '',
        isVerified: false,
      },
    });

    // Ensure registration does not leave authentication cookies behind
    clearAuthCookies(res);

    res.status(201).json({
      success: true,
      message: 'Student account registered successfully. Please sign in with your credentials.',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Register a new Business / Organization account.
 * Route: POST /api/auth/register/business
 * Access: Public
 */
const registerBusiness = async (req, res, next) => {
  try {
    const { companyName, contactPerson, workEmail, website, password } = req.body;
    const normalizedEmail = workEmail.toLowerCase().trim();

    // Check duplicate
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this business email address already exists.',
      });
    }

    const user = await User.create({
      name: contactPerson.trim(),
      email: normalizedEmail,
      password,
      role: 'business',
      businessProfile: {
        companyName: companyName.trim(),
        contactPerson: contactPerson.trim(),
        website: website ? website.trim() : '',
        isVerified: false,
      },
    });

    // Ensure registration does not leave authentication cookies behind
    clearAuthCookies(res);

    res.status(201).json({
      success: true,
      message: 'Business account registered successfully. Please sign in with your credentials.',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Register a new University Verifier account.
 * Route: POST /api/auth/register/university
 * Access: Public
 */
const registerUniversity = async (req, res, next) => {
  try {
    const { institutionName, department, facultyName, institutionalEmail, password } = req.body;
    const normalizedEmail = institutionalEmail.toLowerCase().trim();

    // Check duplicate
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'An account with this institutional email address already exists.',
      });
    }

    const user = await User.create({
      name: facultyName.trim(),
      email: normalizedEmail,
      password,
      role: 'university',
      universityProfile: {
        institutionName: institutionName.trim(),
        department: department.trim(),
        facultyName: facultyName.trim(),
        isAuthorized: false,
      },
    });

    // Ensure registration does not leave authentication cookies behind
    clearAuthCookies(res);

    res.status(201).json({
      success: true,
      message: 'University verifier account registered successfully. Please sign in with your credentials.',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Sign in to an existing account.
 * Issues short-lived access JWT (15m) + rotating refresh JWT (7d) in HttpOnly cookies.
 * Route: POST /api/auth/login
 * Access: Public
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const normalizedEmail = email.toLowerCase().trim();

    // Query user and explicitly include password field which has select: false
    const user = await User.findOne({ email: normalizedEmail }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email address or password.',
      });
    }

    if (user.status !== 'active') {
      return res.status(403).json({
        success: false,
        message: `Your account is currently ${user.status}. Please contact system support.`,
      });
    }

    const familyId = generateFamilyId();
    const accessToken = generateAccessToken(user);
    const refreshToken = generateRefreshToken(user, familyId);
    const tokenHash = hashToken(refreshToken);
    const expiresAt = getTokenExpiresAt(refreshToken, 7 * 24 * 60 * 60 * 1000);
    const { ipAddress, userAgent } = getClientMeta(req);

    await RefreshToken.create({
      user: user._id,
      tokenHash,
      familyId,
      expiresAt,
      ipAddress,
      userAgent,
    });

    setAuthCookies(res, accessToken, refreshToken);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: user.toJSON(),
      token: accessToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Rotate refresh token and issue a fresh access + refresh token pair.
 * Implements atomic claiming and reuse detection across token families.
 * Route: POST /api/auth/refresh
 * Access: Public (requires valid refreshToken HttpOnly cookie)
 */
const refresh = async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];

    if (!rawRefreshToken) {
      return res.status(401).json({
        success: false,
        message: 'Refresh token missing. Please sign in again.',
      });
    }

    let decoded;
    try {
      decoded = verifyRefreshToken(rawRefreshToken);
    } catch (error) {
      clearAuthCookies(res);
      const message =
        error.name === 'TokenExpiredError'
          ? 'Refresh token expired. Please sign in again.'
          : 'Invalid refresh token. Please sign in again.';
      return res.status(401).json({
        success: false,
        message,
      });
    }

    const tokenHash = hashToken(rawRefreshToken);
    const { ipAddress, userAgent } = getClientMeta(req);

    const session = await mongoose.startSession();
    let outcome = null;

    try {
      await session.withTransaction(async () => {
        outcome = null;
        const now = new Date();

        // Atomically claim the refresh token inside the transaction so concurrent requests
        // serialize on the token document and cannot double-spend it.
        const claimedToken = await RefreshToken.findOneAndUpdate(
          {
            tokenHash,
            revokedAt: null,
            expiresAt: { $gt: now },
          },
          {
            $set: {
              revokedAt: now,
              revokedReason: 'Rotated',
            },
          },
          { new: true, session }
        );

        if (!claimedToken) {
          const existingToken = await RefreshToken.findOne({ tokenHash }).session(session);

          if (existingToken && existingToken.revokedAt) {
            // Reuse detected: invalidate every active token in the family transactionally.
            await RefreshToken.updateMany(
              { familyId: existingToken.familyId, revokedAt: null },
              {
                $set: {
                  revokedAt: now,
                  revokedReason: 'Refresh token reuse detected',
                },
              },
              { session }
            );

            outcome = {
              status: 401,
              clearCookies: true,
              body: {
                success: false,
                message: 'Session invalidated due to refresh token reuse. Please sign in again.',
              },
            };
            return;
          }

          outcome = {
            status: 401,
            clearCookies: true,
            body: {
              success: false,
              message: 'Refresh token expired or invalid. Please sign in again.',
            },
          };
          return;
        }

        const user = await User.findById(decoded.id).session(session);
        if (!user) {
          await RefreshToken.updateMany(
            { familyId: claimedToken.familyId, revokedAt: null },
            {
              $set: {
                revokedAt: now,
                revokedReason: 'Account not found',
              },
            },
            { session }
          );
          outcome = {
            status: 401,
            clearCookies: true,
            body: {
              success: false,
              message: 'Account not found. Authentication revoked.',
            },
          };
          return;
        }

        if (user.status !== 'active') {
          await RefreshToken.updateMany(
            { user: user._id, revokedAt: null },
            {
              $set: {
                revokedAt: now,
                revokedReason: `Account ${user.status}`,
              },
            },
            { session }
          );
          outcome = {
            status: 403,
            clearCookies: true,
            body: {
              success: false,
              message: `Account is ${user.status}. Please contact system support.`,
            },
          };
          return;
        }

        const newAccessToken = generateAccessToken(user);
        const newRefreshToken = generateRefreshToken(user, claimedToken.familyId);
        const newTokenHash = hashToken(newRefreshToken);
        const newExpiresAt = getTokenExpiresAt(newRefreshToken, 7 * 24 * 60 * 60 * 1000);

        await RefreshToken.updateOne(
          { _id: claimedToken._id },
          { $set: { replacedByTokenHash: newTokenHash } },
          { session }
        );

        await RefreshToken.create(
          [
            {
              user: user._id,
              tokenHash: newTokenHash,
              familyId: claimedToken.familyId,
              expiresAt: newExpiresAt,
              ipAddress,
              userAgent,
            },
          ],
          { session }
        );

        outcome = {
          status: 200,
          accessToken: newAccessToken,
          refreshToken: newRefreshToken,
          body: {
            success: true,
            message: 'Token refreshed successfully.',
            user: user.toJSON(),
            token: newAccessToken,
          },
        };
      });
    } finally {
      await session.endSession();
    }

    if (outcome.clearCookies) {
      clearAuthCookies(res);
    } else if (outcome.status === 200) {
      setAuthCookies(res, outcome.accessToken, outcome.refreshToken);
    }

    return res.status(outcome.status).json(outcome.body);
  } catch (error) {
    next(error);
  }
};

/**
 * Retrieve details of the currently authenticated user.
 * Route: GET /api/auth/me
 * Access: Protected
 */
const getMe = async (req, res) => {
  res.status(200).json({
    success: true,
    user: req.user.toJSON(),
  });
};

/**
 * Update the authenticated user's password after verifying their current password.
 * Route: PATCH /api/auth/change-password
 * Access: Protected
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    const user = await User.findById(req.user._id).select('+password');
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User account not found.',
      });
    }

    const isCurrentMatch = await user.matchPassword(currentPassword);
    if (!isCurrentMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect.',
      });
    }

    if (newPassword === currentPassword) {
      return res.status(400).json({
        success: false,
        message: 'New password must be different from your current password.',
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password updated successfully.',
      user: user.toJSON(),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Sign out, revoke the active refresh token in MongoDB, and clear authentication cookies.
 * Route: POST /api/auth/logout
 * Access: Public / Protected
 */
const logout = async (req, res, next) => {
  try {
    const rawRefreshToken = req.cookies?.[REFRESH_COOKIE_NAME];
    if (rawRefreshToken) {
      const tokenHash = hashToken(rawRefreshToken);
      await RefreshToken.updateOne(
        { tokenHash, revokedAt: null },
        {
          $set: {
            revokedAt: new Date(),
            revokedReason: 'Logged out',
          },
        }
      );
    }

    clearAuthCookies(res);
    res.status(200).json({
      success: true,
      message: 'Logged out successfully.',
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  registerStudent,
  registerBusiness,
  registerUniversity,
  login,
  refresh,
  getMe,
  changePassword,
  logout,
};
