const { body, validationResult } = require('express-validator');

/**
 * Middleware that checks validation results and returns a structured 400 response if invalid.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const errorList = errors.array();
    return res.status(400).json({
      success: false,
      message: errorList[0].msg,
      errors: errorList.map((err) => ({
        field: err.path || err.param,
        message: err.msg,
      })),
    });
  }
  next();
};

const validateStudentRegister = [
  body('fullName')
    .trim()
    .notEmpty().withMessage('Full name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isString().withMessage('Password must be a string')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('university')
    .optional()
    .trim(),
  body('registrationNumber')
    .optional()
    .trim(),
  handleValidationErrors,
];

const validateBusinessRegister = [
  body('companyName')
    .trim()
    .notEmpty().withMessage('Company or organization name is required')
    .isLength({ min: 2, max: 100 }).withMessage('Company name must be between 2 and 100 characters'),
  body('contactPerson')
    .trim()
    .notEmpty().withMessage('Contact person name is required'),
  body('workEmail')
    .trim()
    .notEmpty().withMessage('Work email address is required')
    .isEmail().withMessage('Please provide a valid work email')
    .normalizeEmail(),
  body('website')
    .optional()
    .trim(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isString().withMessage('Password must be a string')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  handleValidationErrors,
];

const validateUniversityRegister = [
  body('institutionName')
    .trim()
    .notEmpty().withMessage('University or institution name is required'),
  body('department')
    .trim()
    .notEmpty().withMessage('Academic department is required'),
  body('facultyName')
    .trim()
    .notEmpty().withMessage('Verifier or faculty name is required'),
  body('institutionalEmail')
    .trim()
    .notEmpty().withMessage('Official institutional email is required')
    .isEmail().withMessage('Please provide a valid institutional email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isString().withMessage('Password must be a string')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  handleValidationErrors,
];

const validateLogin = [
  body('email')
    .trim()
    .notEmpty().withMessage('Email address is required')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password is required')
    .isString().withMessage('Password must be a string'),
  handleValidationErrors,
];

const validateChangePassword = [
  body('currentPassword')
    .notEmpty().withMessage('Current password is required')
    .isString().withMessage('Current password must be a string'),
  body('newPassword')
    .notEmpty().withMessage('New password is required')
    .isString().withMessage('New password must be a string')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters long'),
  handleValidationErrors,
];

module.exports = {
  validateStudentRegister,
  validateBusinessRegister,
  validateUniversityRegister,
  validateLogin,
  validateChangePassword,
};
