const { validationResult } = require('express-validator');
const authService = require('../services/authService');

exports.register = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

    const { user_id, user_pw, email, nickname } = req.body;
    const user = await authService.register({ user_id, user_pw, email, nickname });
    res.status(201).json({ idx: user.idx, user_id: user.user_id });
  } catch (err) {
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { user_id, user_pw } = req.body;
    const data = await authService.login({ user_id, user_pw });
    res.json(data);
  } catch (err) {
    next(err);
  }
};

exports.refresh = async (req, res, next) => {
  res.status(501).json({ error: 'refresh token endpoint not implemented' });
};

exports.logout = async (req, res, next) => {
  res.status(200).json({ message: 'logout no-op for JWT (implement blacklist if needed)' });
};