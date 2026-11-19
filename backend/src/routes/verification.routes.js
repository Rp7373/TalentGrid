const express = require('express');
const router = express.Router();

const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');

const {
  submitVerificationRequest,
  getMyVerificationRequests,
  getPendingRequests,
  getAllUniversityRequests,
  getRequestById,
  approveVerificationRequest,
  rejectVerificationRequest,
} = require('../controllers/verification.controller');

const {
  validateVerificationRequest,
  validateRejectionReason,
} = require('../validators/verification.validators');

// Student endpoints
router.post(
  '/requests',
  authenticate,
  authorizeRoles('student'),
  validateVerificationRequest,
  submitVerificationRequest
);
router.get(
  '/requests/me',
  authenticate,
  authorizeRoles('student'),
  getMyVerificationRequests
);

// University endpoints
router.get(
  '/requests/pending',
  authenticate,
  authorizeRoles('university'),
  getPendingRequests
);
router.get(
  '/requests',
  authenticate,
  authorizeRoles('university'),
  getAllUniversityRequests
);

// Shared / Role-authorized request details
router.get(
  '/requests/:id',
  authenticate,
  getRequestById
);

// University decision endpoints
router.patch(
  '/requests/:id/approve',
  authenticate,
  authorizeRoles('university'),
  approveVerificationRequest
);
router.patch(
  '/requests/:id/reject',
  authenticate,
  authorizeRoles('university'),
  validateRejectionReason,
  rejectVerificationRequest
);

module.exports = router;
