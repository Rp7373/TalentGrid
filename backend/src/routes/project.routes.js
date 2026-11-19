const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');

const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const { User } = require('../models');

const {
  createProject,
  getMyProjects,
  getMarketplaceProjects,
  getRecommendedProjects,
  getCategories,
  getSkills,
  getProjectById,
  updateProject,
  publishProject,
  unpublishProject,
  closeProject,
  cancelProject,
} = require('../controllers/project.controller');

const {
  validateCreateProject,
  validateUpdateProject,
} = require('../validators/project.validators');

/**
 * Optional authentication middleware:
 * Attaches req.user if a valid token is present; otherwise allows unauthenticated read.
 */
const optionalAuthenticate = async (req, res, next) => {
  let token = null;
  if (req.cookies && req.cookies.token) {
    token = req.cookies.token;
  } else if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer ')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return next();
  }

  try {
    const secret =
      process.env.JWT_SECRET || 'talentgrid_dev_jwt_secret_key_change_in_production';
    const decoded = jwt.verify(token, secret);
    const user = await User.findById(decoded.id);
    if (user && user.status === 'active') {
      req.user = user;
    }
  } catch {
    // Proceed as guest
  }
  next();
};

// ==========================================
// 1. Marketplace Discovery & Public Endpoints
// ==========================================
router.get('/', optionalAuthenticate, getMarketplaceProjects);
router.get('/categories', getCategories);
router.get('/skills', getSkills);
router.get('/recommendations', authenticate, getRecommendedProjects);

// ==========================================
// 2. Business Project Management Endpoints
// ==========================================
router.post('/', authenticate, authorizeRoles('business'), validateCreateProject, createProject);
router.get('/my-projects', authenticate, authorizeRoles('business'), getMyProjects);

// ==========================================
// 3. Project Details & Modifications
// ==========================================
router.get('/:id', optionalAuthenticate, getProjectById);
router.put('/:id', authenticate, authorizeRoles('business'), validateUpdateProject, updateProject);

// Lifecycle actions
router.patch('/:id/publish', authenticate, authorizeRoles('business'), publishProject);
router.patch('/:id/unpublish', authenticate, authorizeRoles('business'), unpublishProject);
router.patch('/:id/close', authenticate, authorizeRoles('business'), closeProject);
router.patch('/:id/cancel', authenticate, authorizeRoles('business'), cancelProject);

module.exports = router;
