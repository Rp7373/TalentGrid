const express = require('express');
const router = express.Router();
const authenticate = require('../middleware/auth.middleware');
const authorizeRoles = require('../middleware/role.middleware');
const { validateCreateTask } = require('../validators/collaboration.validators');
const {
  createTask,
  getTasksByEngagement,
  getTaskById,
  updateTask,
  updateTaskStatus,
} = require('../controllers/task.controller');

router.use(authenticate);

// Create new task (business only)
router.post('/', authorizeRoles('business', 'admin'), validateCreateTask, createTask);

// Get tasks for an engagement
router.get('/engagement/:engagementId', getTasksByEngagement);

// Get task by ID
router.get('/:id', getTaskById);

// Update task details (business only)
router.put('/:id', authorizeRoles('business', 'admin'), updateTask);

// Update task progress/status (student or business)
router.patch('/:id/status', updateTaskStatus);

module.exports = router;
