const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');

const {
  getDashboardStats,
  getRecentActivity,
  getUsers,
  getUserById,
  suspendUser,
  reactivateUser,
  getProjects,
  getProjectById,
  approveProject,
  rejectProject,
  removeProject,
  restoreProject,
  getUniversities,
  authorizeUniversity,
  revokeUniversityAuthorization,
  getAuditLogs,
} = require('../controllers/admin.controller');

const {
  validateObjectIdParam,
  validateSuspension,
  validateModerationReason,
  validatePagination,
} = require('../validators/admin.validators');

// All admin routes strictly require authentication and 'admin' role
router.use(authenticate, authorizeRoles('admin'));

// 1. Dashboard statistics & activity overview
router.get('/dashboard/stats', getDashboardStats);
router.get('/dashboard/recent-activity', getRecentActivity);

// 2. User management routes
router.get('/users', validatePagination, getUsers);
router.get('/users/:id', validateObjectIdParam, getUserById);
router.patch('/users/:id/suspend', validateSuspension, suspendUser);
router.patch('/users/:id/reactivate', validateObjectIdParam, reactivateUser);

// 3. Project moderation routes
router.get('/projects', validatePagination, getProjects);
router.get('/projects/:id', validateObjectIdParam, getProjectById);
router.patch('/projects/:id/approve', validateObjectIdParam, approveProject);
router.patch('/projects/:id/reject', validateModerationReason, rejectProject);
router.patch('/projects/:id/remove', validateModerationReason, removeProject);
router.patch('/projects/:id/restore', validateObjectIdParam, restoreProject);

// 4. University verifier authorization routes
router.get('/universities', validatePagination, getUniversities);
router.patch('/universities/:id/authorize', validateObjectIdParam, authorizeUniversity);
router.patch('/universities/:id/revoke-authorization', validateObjectIdParam, revokeUniversityAuthorization);

// 5. System audit logs
router.get('/audit-logs', validatePagination, getAuditLogs);

module.exports = router;
