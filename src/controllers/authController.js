const authService = require('../services/authService');

exports.register = async (req, res, next) => {
  try {
    const { user_id, user_pw, email, nickname } = req.body;
    const user = await authService.register({ user_id, user_pw, email, nickname });
    // hide sensitive fields
    const { password, refresh_token, ...safe } = user;
    return res.status(201).json(safe);
  } catch (err) {
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'User already exists' });
    }
    if (err && err.status) {
      return res.status(err.status).json({ message: err.message });
    }
    next(err);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { user_id, user_pw } = req.body;
    const tokens = await authService.login({ user_id, user_pw });
    return res.json(tokens);
  } catch (err) {
    if (err && err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};

exports.refresh = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    const tokens = await authService.refresh(refreshToken);
    return res.json(tokens);
  } catch (err) {
    if (err && err.status) return res.status(err.status).json({ message: err.message });
    next(err);
  }
};

exports.logout = async (req, res, next) => {
  try {
    const { refreshToken } = req.body;
    await authService.logout(refreshToken);
    return res.json({ ok: true });
  } catch (err) {
    next(err);
  }
};