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
  body('universityId')
    .optional({ checkFalsy: true })
    .trim(),
  body('institutionName')
    .optional({ checkFalsy: true })
    .trim(),
  body().custom((value, { req }) => {
    if (!req.body.universityId && !req.body.institutionName) {
      throw new Error('Please select an authorized university or provide an institution name');
    }
    return true;
  }),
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
  body().custom((value, { req }) => {
    const reasonText = (req.body.reason || req.body.rejectionReason || '').toString().trim();
    if (!reasonText) {
      throw new Error('A rejection reason is required');
    }
    if (reasonText.length < 5 || reasonText.length > 500) {
      throw new Error('Rejection reason must be between 5 and 500 characters');
    }
    // Normalize into req.body.reason
    req.body.reason = reasonText;
    return true;
  }),
  handleValidationErrors,
];

module.exports = {
  validateVerificationRequest,
  validateRejectionReason,
};
