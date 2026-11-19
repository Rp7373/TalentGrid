const { body, query, validationResult } = require('express-validator');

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

const VALID_CATEGORIES = [
  'Web Development',
  'Mobile Development',
  'AI & Machine Learning',
  'Data Science & Analytics',
  'UI/UX Design',
  'Cloud & DevOps',
  'Cybersecurity',
  'Quality Assurance',
  'Technical Writing',
  'Other',
];

const VALID_WORK_MODES = ['Remote', 'On-site', 'Hybrid'];
const VALID_EXP_LEVELS = ['Beginner', 'Intermediate', 'Expert', 'All Levels'];

const validateCreateProject = [
  body('title')
    .trim()
    .notEmpty().withMessage('Project title is required')
    .isLength({ min: 3, max: 120 }).withMessage('Project title must be between 3 and 120 characters'),

  body('summary')
    .trim()
    .notEmpty().withMessage('Short summary is required')
    .isLength({ min: 10, max: 300 }).withMessage('Summary must be between 10 and 300 characters'),

  body('description')
    .trim()
    .notEmpty().withMessage('Detailed project description is required')
    .isLength({ min: 20, max: 5000 }).withMessage('Description must be between 20 and 5000 characters'),

  body('category')
    .trim()
    .notEmpty().withMessage('Project category is required')
    .isIn(VALID_CATEGORIES).withMessage(`Category must be one of: ${VALID_CATEGORIES.join(', ')}`),

  body('skills')
    .optional()
    .isArray().withMessage('Skills must be an array of strings'),

  body('minBudget')
    .notEmpty().withMessage('Minimum budget is required')
    .isFloat({ min: 0 }).withMessage('Minimum budget must be a positive number'),

  body('maxBudget')
    .notEmpty().withMessage('Maximum budget is required')
    .isFloat({ min: 0 }).withMessage('Maximum budget must be a positive number')
    .custom((value, { req }) => {
      const min = parseFloat(req.body.minBudget);
      const max = parseFloat(value);
      if (!isNaN(min) && !isNaN(max) && max < min) {
        throw new Error('Maximum budget cannot be less than minimum budget');
      }
      return true;
    }),

  body('currency')
    .optional()
    .trim()
    .isLength({ min: 3, max: 5 }).withMessage('Currency code must be 3-5 characters'),

  body('duration')
    .trim()
    .notEmpty().withMessage('Project duration is required'),

  body('applicationDeadline')
    .notEmpty().withMessage('Application deadline is required')
    .isISO8601().toDate().withMessage('Application deadline must be a valid date'),

  body('workMode')
    .trim()
    .notEmpty().withMessage('Work mode is required')
    .isIn(VALID_WORK_MODES).withMessage(`Work mode must be one of: ${VALID_WORK_MODES.join(', ')}`),

  body('experienceLevel')
    .optional()
    .trim()
    .isIn(VALID_EXP_LEVELS).withMessage(`Experience level must be one of: ${VALID_EXP_LEVELS.join(', ')}`),

  body('openings')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Number of openings must be between 1 and 100'),

  body('location')
    .optional()
    .trim(),

  body('deliverables')
    .optional()
    .isArray().withMessage('Deliverables must be an array of strings'),

  body('requirements')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Requirements cannot exceed 2000 characters'),

  handleValidationErrors,
];

const validateUpdateProject = [
  body('title')
    .optional()
    .trim()
    .isLength({ min: 3, max: 120 }).withMessage('Project title must be between 3 and 120 characters'),

  body('summary')
    .optional()
    .trim()
    .isLength({ min: 10, max: 300 }).withMessage('Summary must be between 10 and 300 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ min: 20, max: 5000 }).withMessage('Description must be between 20 and 5000 characters'),

  body('category')
    .optional()
    .trim()
    .isIn(VALID_CATEGORIES).withMessage(`Category must be one of: ${VALID_CATEGORIES.join(', ')}`),

  body('skills')
    .optional()
    .isArray().withMessage('Skills must be an array of strings'),

  body('minBudget')
    .optional()
    .isFloat({ min: 0 }).withMessage('Minimum budget must be a positive number'),

  body('maxBudget')
    .optional()
    .isFloat({ min: 0 }).withMessage('Maximum budget must be a positive number')
    .custom((value, { req }) => {
      if (req.body.minBudget !== undefined && value !== undefined) {
        if (parseFloat(value) < parseFloat(req.body.minBudget)) {
          throw new Error('Maximum budget cannot be less than minimum budget');
        }
      }
      return true;
    }),

  body('duration')
    .optional()
    .trim(),

  body('applicationDeadline')
    .optional()
    .isISO8601().toDate().withMessage('Application deadline must be a valid date'),

  body('workMode')
    .optional()
    .trim()
    .isIn(VALID_WORK_MODES).withMessage(`Work mode must be one of: ${VALID_WORK_MODES.join(', ')}`),

  body('experienceLevel')
    .optional()
    .trim()
    .isIn(VALID_EXP_LEVELS).withMessage(`Experience level must be one of: ${VALID_EXP_LEVELS.join(', ')}`),

  body('openings')
    .optional()
    .isInt({ min: 1, max: 100 }).withMessage('Number of openings must be between 1 and 100'),

  body('location')
    .optional()
    .trim(),

  body('deliverables')
    .optional()
    .isArray().withMessage('Deliverables must be an array of strings'),

  body('requirements')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Requirements cannot exceed 2000 characters'),

  handleValidationErrors,
];

module.exports = {
  VALID_CATEGORIES,
  VALID_WORK_MODES,
  VALID_EXP_LEVELS,
  validateCreateProject,
  validateUpdateProject,
};
