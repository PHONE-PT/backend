const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const { validate } = require('../middleware/validators');
const authController = require('../controllers/authController');

// POST /api/auth/register
router.post(
  '/register',
  body('user_id').isString().trim().isLength({ min: 3 }),
  body('user_pw').isString().isLength({ min: 6 }),
  body('email').isEmail().normalizeEmail(),
  body('nickname').optional().isString().trim().isLength({ max: 100 }),
  validate,
  authController.register
);

// POST /api/auth/login
router.post(
  '/login',
  body('user_id').isString().trim().isLength({ min: 3 }),
  body('user_pw').isString().isLength({ min: 6 }),
  validate,
  authController.login
);

// POST /api/auth/refresh
router.post(
  '/refresh',
  body('refreshToken').isString().notEmpty(),
  validate,
  authController.refresh
);

// POST /api/auth/logout
router.post(
  '/logout',
  body('refreshToken').isString().notEmpty(),
  validate,
  authController.logout
);

module.exports = router;