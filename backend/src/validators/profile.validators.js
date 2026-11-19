const { body, validationResult } = require('express-validator');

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

const validateStudentProfileUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Full name must be between 2 and 100 characters'),
  body('university')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('University name cannot exceed 150 characters'),
  body('department')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Department cannot exceed 100 characters'),
  body('programme')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Degree / Programme cannot exceed 100 characters'),
  body('graduationYear')
    .optional({ checkFalsy: true })
    .isInt({ min: 1990, max: 2100 }).withMessage('Please provide a valid graduation year'),
  body('admissionYear')
    .optional({ checkFalsy: true })
    .isInt({ min: 1990, max: 2100 }).withMessage('Please provide a valid admission year'),
  body('bio')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Biography cannot exceed 1000 characters'),
  body('skills')
    .optional()
    .isArray().withMessage('Skills must be an array of strings'),
  body('skills.*')
    .optional()
    .trim()
    .isLength({ min: 1, max: 50 }).withMessage('Each skill must be between 1 and 50 characters'),
  body('githubUrl')
    .optional({ checkFalsy: true })
    .trim(),
  body('portfolioUrl')
    .optional({ checkFalsy: true })
    .trim(),
  body('linkedinUrl')
    .optional({ checkFalsy: true })
    .trim(),
  handleValidationErrors,
];

const validateBusinessProfileUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Contact person name must be between 2 and 100 characters'),
  body('companyName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 150 }).withMessage('Company name must be between 2 and 150 characters'),
  body('industry')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Industry name cannot exceed 100 characters'),
  body('companySize')
    .optional()
    .trim(),
  body('website')
    .optional({ checkFalsy: true })
    .trim(),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Location cannot exceed 150 characters'),
  handleValidationErrors,
];

const validateUniversityProfileUpdate = [
  body('name')
    .optional()
    .trim()
    .isLength({ min: 2, max: 100 }).withMessage('Contact / Faculty name must be between 2 and 100 characters'),
  body('institutionName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 150 }).withMessage('Institution name must be between 2 and 150 characters'),
  body('institutionCode')
    .optional()
    .trim()
    .isLength({ max: 50 }).withMessage('Institution code cannot exceed 50 characters'),
  body('institutionType')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Institution type cannot exceed 100 characters'),
  body('department')
    .optional()
    .trim()
    .isLength({ max: 100 }).withMessage('Department cannot exceed 100 characters'),
  body('website')
    .optional({ checkFalsy: true })
    .trim(),
  body('location')
    .optional()
    .trim()
    .isLength({ max: 150 }).withMessage('Location cannot exceed 150 characters'),
  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),
  handleValidationErrors,
];

module.exports = {
  validateStudentProfileUpdate,
  validateBusinessProfileUpdate,
  validateUniversityProfileUpdate,
};
