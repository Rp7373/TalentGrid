const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const {
  validateSubmitApplication,
  validateRejectApplication,
  validateReviewNotes,
} = require('../validators/application.validators');
const {
  submitApplication,
  getMyApplications,
  getApplicationById,
  withdrawApplication,
  getBusinessApplications,
  getProjectApplicants,
  shortlistApplication,
  acceptApplication,
  rejectApplication,
  updateReviewNotes,
} = require('../controllers/application.controller');

// ==========================================
// Student Application Endpoints
// ==========================================

// Submit a new application to an open project
router.post('/', authenticate, authorizeRoles('student'), validateSubmitApplication, submitApplication);

// View current student's submitted applications
router.get('/my-applications', authenticate, authorizeRoles('student'), getMyApplications);

// Withdraw submitted application (pending or shortlisted)
router.patch('/:id/withdraw', authenticate, authorizeRoles('student'), withdrawApplication);

// ==========================================
// Business Application Endpoints
// ==========================================

// Get all applications received across all business projects
router.get('/business', authenticate, authorizeRoles('business'), getBusinessApplications);

// Get applicants for a specific project listing
router.get('/project/:projectId', authenticate, authorizeRoles('business'), getProjectApplicants);

// Shortlist a candidate application
router.patch('/:id/shortlist', authenticate, authorizeRoles('business'), shortlistApplication);

// Accept a candidate application (enforces opening limits)
router.patch('/:id/accept', authenticate, authorizeRoles('business'), acceptApplication);

// Reject an application with optional feedback
router.patch('/:id/reject', authenticate, authorizeRoles('business'), validateRejectApplication, rejectApplication);

// Save private review notes
router.patch('/:id/notes', authenticate, authorizeRoles('business'), validateReviewNotes, updateReviewNotes);

// ==========================================
// Shared / Detailed Endpoints
// ==========================================

// Get detailed application record (must be applicant or project business owner)
router.get('/:id', authenticate, getApplicationById);

module.exports = router;
