const express = require('express');
const { body } = require('express-validator');
const router = express.Router();

const jwtAuth = require('../middleware/jwtAuth');
const { validate } = require('../middleware/validators');
const profileController = require('../controllers/profileController');

// All profile routes require authentication
router.use(jwtAuth);

// GET /api/profile - get own profile
router.get('/', profileController.getMyProfile);

// POST /api/profile - create profile for authenticated user
router.post(
  '/',
  body('bio').optional().isString().trim().isLength({ max: 2000 }),
  body('phone').optional().isString().trim().isLength({ max: 32 }),
  validate,
  profileController.createProfile
);

// PUT /api/profile - update profile for authenticated user
router.put(
  '/',
  body('bio').optional().isString().trim().isLength({ max: 2000 }),
  body('phone').optional().isString().trim().isLength({ max: 32 }),
  validate,
  profileController.updateProfile
);

module.exports = router;