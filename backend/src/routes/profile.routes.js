const express = require('express');
const router = express.Router();

const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');

const {
  getStudentProfile,
  updateStudentProfile,
  getBusinessProfile,
  updateBusinessProfile,
  getUniversityProfile,
  updateUniversityProfile,
} = require('../controllers/profile.controller');

const {
  validateStudentProfileUpdate,
  validateBusinessProfileUpdate,
  validateUniversityProfileUpdate,
} = require('../validators/profile.validators');

// Student Profile Endpoints
router.get(
  '/student/me',
  authenticate,
  authorizeRoles('student'),
  getStudentProfile
);
router.put(
  '/student/me',
  authenticate,
  authorizeRoles('student'),
  validateStudentProfileUpdate,
  updateStudentProfile
);

// Business Profile Endpoints
router.get(
  '/business/me',
  authenticate,
  authorizeRoles('business'),
  getBusinessProfile
);
router.put(
  '/business/me',
  authenticate,
  authorizeRoles('business'),
  validateBusinessProfileUpdate,
  updateBusinessProfile
);

// University Profile Endpoints
router.get(
  '/university/me',
  authenticate,
  authorizeRoles('university'),
  getUniversityProfile
);
router.put(
  '/university/me',
  authenticate,
  authorizeRoles('university'),
  validateUniversityProfileUpdate,
  updateUniversityProfile
);

module.exports = router;
