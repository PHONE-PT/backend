const jwt = require('jsonwebtoken');

/**
 * JWT 인증 미들웨어
 * Authorization: Bearer <token>
 * 검증 후 req.user = { id, role, ... } 형태로 설정
 */
module.exports = (req, res, next) => {
  const auth = req.headers.authorization;
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized: No token' });
  }
  const token = auth.slice(7).trim();
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'change_this_secret');
    // payload 안에 id, role 이 들어있다고 가정
    req.user = {
      id: payload.id,
      role: payload.role
    };
    next();
  } catch (err) {
    return res.status(401).json({ message: 'Unauthorized: Invalid token' });
  }
};