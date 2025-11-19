const authService = require('../services/authService');

exports.register = async (req, res, next) => {
  try {
    const { email, password, name } = req.body;
    const created = await authService.createUser({ email, password, name });
    // 반환 시 비밀번호 제거
    const { password: _p, ...userSafe } = created;
    return res.status(201).json(userSafe);
  } catch (err) {
    // 중복 등 명확한 에러코드 처리
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Email already registered' });
    }
    if (err && err.status === 409) {
      return res.status(409).json({ message: err.message || 'Conflict' });
    }
    console.error('register error:', err);
    return next(err);
  }
};