const express = require('express');
const { body } = require('express-validator');
const router = express.Router();
const authController = require('../controllers/authController');

// POST /api/auth/register
router.post(
  '/register',
  [
    body('user_id').isLength({ min: 3 }).withMessage('user_id min length 3'),
    body('user_pw').isLength({ min: 6 }).withMessage('password min length 6'),
    body('email').optional().isEmail().withMessage('invalid email'),
    body('nickname').optional().isLength({ max: 50 })
  ],
  authController.register
);

// POST /api/auth/login
router.post(
  '/login',
  [
    body('user_id').exists(),
    body('user_pw').exists()
  ],
  authController.login
);

// POST /api/auth/refresh
router.post('/refresh', authController.refresh);

// POST /api/auth/logout
router.post('/logout', authController.logout);

module.exports = router;