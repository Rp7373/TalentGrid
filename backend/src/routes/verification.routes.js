const express = require('express');
const router = express.Router();

const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');

/**
 * Middleware: Verify that a university verifier account has been authorized
 * by platform administration before accessing queues or actions.
 */
const requireAuthorizedUniversity = (req, res, next) => {
  if (req.user?.role === 'university' && !req.user.universityProfile?.isAuthorized) {
    return res.status(403).json({
      success: false,
      message: 'Forbidden: Your university account has not been authorized for student verification. Please contact administration.',
    });
  }
  next();
};

const {
  getAuthorizedUniversities,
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

// Public / Authenticated catalog of authorized universities
router.get(
  '/universities',
  authenticate,
  getAuthorizedUniversities
);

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

// University endpoints (require authorization)
router.get(
  '/requests/pending',
  authenticate,
  authorizeRoles('university'),
  requireAuthorizedUniversity,
  getPendingRequests
);
router.get(
  '/requests',
  authenticate,
  authorizeRoles('university'),
  requireAuthorizedUniversity,
  getAllUniversityRequests
);

// Shared / Role-authorized request details
router.get(
  '/requests/:id',
  authenticate,
  getRequestById
);

// University decision endpoints (require authorization)
router.patch(
  '/requests/:id/approve',
  authenticate,
  authorizeRoles('university'),
  requireAuthorizedUniversity,
  approveVerificationRequest
);
router.patch(
  '/requests/:id/reject',
  authenticate,
  authorizeRoles('university'),
  requireAuthorizedUniversity,
  validateRejectionReason,
  rejectVerificationRequest
);

module.exports = router;
