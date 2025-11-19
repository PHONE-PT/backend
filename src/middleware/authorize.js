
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