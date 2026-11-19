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

const validateCreateMilestone = [
  body().custom((val, { req }) => {
    const id = req.body.engagementId || req.body.engagement;
    if (!id) throw new Error('Engagement ID is required');
    if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid engagement ID format');
    req.body.engagementId = id;
    req.body.engagement = id;
    return true;
  }),

  body('title')
    .trim()
    .notEmpty().withMessage('Milestone title is required')
    .isLength({ min: 3, max: 150 }).withMessage('Milestone title must be between 3 and 150 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),

  body('dueDate')
    .notEmpty().withMessage('Milestone due date is required')
    .isISO8601().withMessage('Due date must be a valid ISO date'),

  body('sequenceNumber')
    .optional()
    .isInt({ min: 1 }).withMessage('Sequence number must be a positive integer'),

  handleValidationErrors,
];

const validateCreateTask = [
  body().custom((val, { req }) => {
    const id = req.body.engagementId || req.body.engagement;
    if (!id) throw new Error('Engagement ID is required');
    if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid engagement ID format');
    req.body.engagementId = id;
    req.body.engagement = id;

    const mId = req.body.milestoneId || req.body.milestone;
    if (mId) {
      if (!mongoose.Types.ObjectId.isValid(mId)) throw new Error('Invalid milestone ID format');
      req.body.milestoneId = mId;
      req.body.milestone = mId;
    }
    return true;
  }),

  body('title')
    .trim()
    .notEmpty().withMessage('Task title is required')
    .isLength({ min: 2, max: 150 }).withMessage('Task title must be between 2 and 150 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Description cannot exceed 2000 characters'),

  body('priority')
    .optional()
    .isIn(['Low', 'Medium', 'High']).withMessage('Priority must be Low, Medium, or High'),

  handleValidationErrors,
];

const validateSubmitDeliverable = [
  body().custom((val, { req }) => {
    const id = req.body.engagementId || req.body.engagement;
    if (!id) throw new Error('Engagement ID is required');
    if (!mongoose.Types.ObjectId.isValid(id)) throw new Error('Invalid engagement ID format');
    req.body.engagementId = id;
    req.body.engagement = id;

    const mId = req.body.milestoneId || req.body.milestone;
    if (!mId) throw new Error('Milestone ID is required');
    if (!mongoose.Types.ObjectId.isValid(mId)) throw new Error('Invalid milestone ID format');
    req.body.milestoneId = mId;
    req.body.milestone = mId;
    return true;
  }),

  body('title')
    .trim()
    .notEmpty().withMessage('Deliverable title is required')
    .isLength({ min: 3, max: 150 }).withMessage('Deliverable title must be between 3 and 150 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 3000 }).withMessage('Description cannot exceed 3000 characters'),

  body('submissionUrl')
    .trim()
    .notEmpty().withMessage('Submission URL or repository link is required')
    .isURL().withMessage('Submission URL must be a valid web link (e.g. https://github.com/...)'),

  handleValidationErrors,
];

const validateReviewDeliverable = [
  body('status')
    .notEmpty().withMessage('Review decision status is required')
    .isIn(['Approved', 'Revision Requested']).withMessage('Status must be Approved or Revision Requested'),

  body('feedback')
    .optional()
    .trim()
    .isLength({ max: 2000 }).withMessage('Feedback cannot exceed 2000 characters'),

  handleValidationErrors,
];

const validateSubmitRevision = [
  body('submissionUrl')
    .trim()
    .notEmpty().withMessage('Revised submission URL is required')
    .isURL().withMessage('Submission URL must be a valid web link'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 3000 }).withMessage('Description cannot exceed 3000 characters'),

  handleValidationErrors,
];

module.exports = {
  validateCreateMilestone,
  validateCreateTask,
  validateSubmitDeliverable,
  validateReviewDeliverable,
  validateSubmitRevision,
};
