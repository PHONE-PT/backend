const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const { validate } = require('../middleware/validators');
const authController = require('../controllers/authController');

// POST /api/auth/register
router.post(
  '/register',
  body('email').isEmail().normalizeEmail(),
  body('password').isLength({ min: 6 }),
  body('name').optional().isString().trim().isLength({ max: 100 }),
  validate,
  authController.register
);

module.exports = router;