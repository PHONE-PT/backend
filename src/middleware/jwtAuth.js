
const jwt = require('jsonwebtoken');

module.exports = (req, res, next) => {
  try {
    const authHeader = (req.headers.authorization || '').toString();
    if (!authHeader.toLowerCase().startsWith('bearer ')) {
      return res.status(401).json({ message: 'Authorization header missing or malformed' });
    }
    const token = authHeader.slice(7).trim();
    if (!token) return res.status(401).json({ message: 'Authorization header missing or malformed' });

    const secret = process.env.JWT_SECRET || 'dev_secret';
    const payload = jwt.verify(token, secret);

    // Ensure payload contains id (or userId)
    const id = payload.id ?? payload.userId;
    if (!id) return res.status(401).json({ message: 'Invalid token payload' });

    req.user = {
      id: Number(id),
      role: payload.role ?? 'user',
    };

    return next();
  } catch (err) {
    // For debugging in development you can console.error(err)
    // console.error('JWT verify error:', err && err.name, err && err.message);
    return res.status(401).json({ message: 'Invalid or expired token' });
  }
};