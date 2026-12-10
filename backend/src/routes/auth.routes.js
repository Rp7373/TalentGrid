const express = require('express');
const router = express.Router();

const {
  registerStudent,
  registerBusiness,
  registerUniversity,
  login,
  refresh,
  getMe,
  logout,
} = require('../controllers/auth.controller');

const {
  validateStudentRegister,
  validateBusinessRegister,
  validateUniversityRegister,
  validateLogin,
} = require('../validators/auth.validators');

const authenticate = require('../middleware/auth.middleware');

// Public registration routes
router.post('/register/student', validateStudentRegister, registerStudent);
router.post('/register/business', validateBusinessRegister, registerBusiness);
router.post('/register/university', validateUniversityRegister, registerUniversity);

// Public login, token refresh & logout routes
router.post('/login', validateLogin, login);
router.post('/refresh', refresh);
router.post('/logout', logout);

// Protected session route
router.get('/me', authenticate, getMe);

module.exports = router;
