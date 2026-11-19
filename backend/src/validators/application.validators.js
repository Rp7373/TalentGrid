const { body, param, query, validationResult } = require('express-validator');
const mongoose = require('mongoose');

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

const validateSubmitApplication = [
  body('projectId')
    .notEmpty().withMessage('Project ID is required')
    .custom((val) => mongoose.Types.ObjectId.isValid(val)).withMessage('Invalid project ID format'),

  body('coverLetter')
    .trim()
    .notEmpty().withMessage('Cover letter is required')
    .isLength({ min: 20, max: 3000 }).withMessage('Cover letter must be between 20 and 3000 characters'),

  body('proposedBudget')
    .notEmpty().withMessage('Proposed budget is required')
    .isNumeric().withMessage('Proposed budget must be a numeric value')
    .custom((val) => Number(val) >= 0).withMessage('Proposed budget cannot be negative'),

  body('estimatedDuration')
    .trim()
    .notEmpty().withMessage('Estimated completion duration is required')
    .isLength({ min: 2, max: 100 }).withMessage('Estimated duration must be between 2 and 100 characters'),

  body('relevantLinks')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Relevant links cannot exceed 1000 characters'),

  handleValidationErrors,
];

const validateRejectApplication = [
  body('reason')
    .optional()
    .trim()
    .isLength({ max: 1000 }).withMessage('Decision reason cannot exceed 1000 characters'),

  handleValidationErrors,
];

const validateReviewNotes = [
  body('reviewNotes')
    .trim()
    .isLength({ max: 2000 }).withMessage('Review notes cannot exceed 2000 characters'),

  handleValidationErrors,
];

module.exports = {
  validateSubmitApplication,
  validateRejectApplication,
  validateReviewNotes,
};
