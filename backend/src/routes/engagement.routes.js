const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const {
  getEngagements,
  getEngagementById,
  updateEngagementStatus,
} = require('../controllers/engagement.controller');

// All engagement routes require authentication
router.use(authenticate);

// Get current user's engagements (student or business)
router.get('/', getEngagements);

// Get detailed workspace by ID (participants only)
router.get('/:id', getEngagementById);

// Update engagement status (business only)
router.patch('/:id/status', authorizeRoles('business', 'admin'), updateEngagementStatus);

module.exports = router;
