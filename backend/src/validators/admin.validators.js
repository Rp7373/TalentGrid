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

const validateObjectIdParam = [
  param('id')
    .notEmpty()
    .withMessage('Resource ID is required in route parameter')
    .custom((val) => mongoose.Types.ObjectId.isValid(val))
    .withMessage('Invalid MongoDB ObjectId format'),
  handleValidationErrors,
];

const validateSuspension = [
  param('id')
    .notEmpty()
    .withMessage('User ID is required')
    .custom((val) => mongoose.Types.ObjectId.isValid(val))
    .withMessage('Invalid user ID format'),
  body('reason')
    .trim()
    .notEmpty()
    .withMessage('A mandatory reason is required to suspend an account')
    .isLength({ min: 5, max: 1000 })
    .withMessage('Suspension reason must be between 5 and 1000 characters'),
  handleValidationErrors,
];

const validateModerationReason = [
  param('id')
    .notEmpty()
    .withMessage('Project ID is required')
    .custom((val) => mongoose.Types.ObjectId.isValid(val))
    .withMessage('Invalid project ID format'),
  body('reason')
    .trim()
    .notEmpty()
    .withMessage('A mandatory moderation reason is required for this action')
    .isLength({ min: 5, max: 1000 })
    .withMessage('Moderation reason must be between 5 and 1000 characters'),
  handleValidationErrors,
];

const validatePagination = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page parameter must be a positive integer'),
  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit parameter must be between 1 and 100'),
  handleValidationErrors,
];

module.exports = {
  validateObjectIdParam,
  validateSuspension,
  validateModerationReason,
  validatePagination,
};
