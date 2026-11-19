const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const { validateCreateMilestone } = require('../validators/collaboration.validators');
const {
  createMilestone,
  getMilestonesByEngagement,
  getMilestoneById,
  updateMilestone,
  updateMilestoneStatus,
} = require('../controllers/milestone.controller');

router.use(authenticate);

// Create new milestone (business only)
router.post('/', authorizeRoles('business', 'admin'), validateCreateMilestone, createMilestone);

// Get milestones for an engagement (participants only)
router.get('/engagement/:engagementId', getMilestonesByEngagement);

// Get milestone by ID (participants only)
router.get('/:id', getMilestoneById);

// Update milestone definition (business only)
router.put('/:id', authorizeRoles('business', 'admin'), updateMilestone);

// Update milestone status
router.patch('/:id/status', updateMilestoneStatus);

module.exports = router;
