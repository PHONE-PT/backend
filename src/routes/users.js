const express = require('express');
const { param, body } = require('express-validator');
const router = express.Router();

const jwtAuth = require('../middleware/jwtAuth');
const authorize = require('../middleware/authorize');
const { validate } = require('../middleware/validators');
const usersController = require('../controllers/usersController');

router.use(jwtAuth); // 모든 엔드포인트는 인증 필요

// GET /api/users (관리자용, 페이징)
router.get(
  '/',
  authorize.requireAdmin,
  usersController.listUsers
);

// GET /api/users/:id (본인 또는 관리자)
router.get(
  '/:id',
  param('id').isInt().withMessage('id must be integer'),
  validate,
  authorize.selfOrAdmin,
  usersController.getUser
);

// PUT /api/users/:id (비밀번호 제외)
router.put(
  '/:id',
  param('id').isInt().withMessage('id must be integer'),
  body('email').optional().isEmail().withMessage('Invalid email'),
  body('name').optional().isString(),
  validate,
  authorize.selfOrAdmin,
  usersController.updateUser
);

// DELETE /api/users/:id
router.delete(
  '/:id',
  param('id').isInt().withMessage('id must be integer'),
  validate,
  authorize.selfOrAdmin,
  usersController.deleteUser
);

module.exports = router;