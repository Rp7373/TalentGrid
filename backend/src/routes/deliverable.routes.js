const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const {
  validateSubmitDeliverable,
  validateReviewDeliverable,
  validateSubmitRevision,
} = require('../validators/collaboration.validators');
const {
  submitDeliverable,
  getDeliverablesByEngagement,
  getDeliverablesByMilestone,
  getDeliverableById,
  reviewDeliverable,
  submitRevision,
} = require('../controllers/deliverable.controller');

router.use(authenticate);

// Submit initial deliverable (student only)
router.post('/', authorizeRoles('student'), validateSubmitDeliverable, submitDeliverable);

// Get deliverables for an engagement
router.get('/engagement/:engagementId', getDeliverablesByEngagement);

// Get deliverable for a specific milestone
router.get('/milestone/:milestoneId', getDeliverablesByMilestone);

// Get deliverable by ID
router.get('/:id', getDeliverableById);

// Review deliverable (business only)
router.patch('/:id/review', authorizeRoles('business', 'admin'), validateReviewDeliverable, reviewDeliverable);

// Submit revised deliverable (student only)
router.post('/:id/revisions', authorizeRoles('student'), validateSubmitRevision, submitRevision);

module.exports = router;
