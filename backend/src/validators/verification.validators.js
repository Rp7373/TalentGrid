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

const validateVerificationRequest = [
  body('institutionName')
    .trim()
    .notEmpty().withMessage('University or Institution name is required')
    .isLength({ min: 2, max: 150 }).withMessage('Institution name must be between 2 and 150 characters'),
  body('registrationNumber')
    .trim()
    .notEmpty().withMessage('Registration or enrollment number is required')
    .isLength({ min: 2, max: 50 }).withMessage('Registration number must be between 2 and 50 characters'),
  body('programme')
    .trim()
    .notEmpty().withMessage('Degree / Programme is required')
    .isLength({ min: 2, max: 100 }).withMessage('Programme name must be between 2 and 100 characters'),
  body('department')
    .trim()
    .notEmpty().withMessage('Department is required')
    .isLength({ min: 2, max: 100 }).withMessage('Department name must be between 2 and 100 characters'),
  body('admissionYear')
    .notEmpty().withMessage('Admission year is required')
    .isInt({ min: 1990, max: 2100 }).withMessage('Please enter a valid 4-digit admission year'),
  body('graduationYear')
    .notEmpty().withMessage('Graduation year is required')
    .isInt({ min: 1990, max: 2100 }).withMessage('Please enter a valid 4-digit graduation year'),
  handleValidationErrors,
];

const validateRejectionReason = [
  body('reason')
    .trim()
    .notEmpty().withMessage('A rejection reason is required')
    .isLength({ min: 5, max: 500 }).withMessage('Rejection reason must be between 5 and 500 characters'),
  handleValidationErrors,
];

module.exports = {
  validateVerificationRequest,
  validateRejectionReason,
};
