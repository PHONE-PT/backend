/**
 * 권한 검사 미들웨어
 * req.user 가 jwtAuth에 의해 설정되어 있다고 가정
 */

exports.selfOrAdmin = (req, res, next) => {
  const user = req.user;
  const paramId = Number(req.params.id);
  if (!user) return res.status(401).json({ message: 'Unauthorized' });

  if (user.role === 'admin' || user.id === paramId) {
    return next();
  }
  return res.status(403).json({ message: 'Forbidden' });
};

exports.requireAdmin = (req, res, next) => {
  const user = req.user;
  if (!user) return res.status(401).json({ message: 'Unauthorized' });
  if (user.role !== 'admin') return res.status(403).json({ message: 'Admin required' });
  next();
};