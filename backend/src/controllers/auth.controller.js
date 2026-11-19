const { User } = require('../models');
const { generateToken, setAuthCookie, clearAuthCookie } = require('../utils/jwt');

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

    // Ensure registration does not leave an authentication cookie behind
    clearAuthCookie(res);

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

    // Ensure registration does not leave an authentication cookie behind
    clearAuthCookie(res);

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

    // Ensure registration does not leave an authentication cookie behind
    clearAuthCookie(res);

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

    const token = generateToken(user);
    setAuthCookie(res, token);

    res.status(200).json({
      success: true,
      message: 'Login successful.',
      user: user.toJSON(),
      token,
    });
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
 * Sign out and clear authentication cookies.
 * Route: POST /api/auth/logout
 * Access: Public / Protected
 */
const logout = async (req, res) => {
  clearAuthCookie(res);
  res.status(200).json({
    success: true,
    message: 'Logged out successfully.',
  });
};

module.exports = {
  registerStudent,
  registerBusiness,
  registerUniversity,
  login,
  getMe,
  logout,
};
