const usersService = require('../services/usersService');

const stripSensitive = (user) => {
  if (!user) return null;
  const { password, ...safe } = user;
  return safe;
};

exports.listUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page || '1', 10);
    const limit = parseInt(req.query.limit || '20', 10);
    const result = await usersService.listUsers({ page, limit });
    result.users = result.users.map(stripSensitive);
    res.json(result);
  } catch (err) {
    next(err);
  }
};

exports.getUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const user = await usersService.getUserById(id);
    if (!user) return res.status(404).json({ message: 'User not found' });
    res.json(stripSensitive(user));
  } catch (err) {
    next(err);
  }
};

exports.updateUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    if (req.body.password) {
      return res.status(400).json({ message: 'Use password change endpoint to update password' });
    }
    const payload = {};
    if (req.body.email !== undefined) payload.email = req.body.email;
    if (req.body.name !== undefined) payload.name = req.body.name;
    if (req.body.role !== undefined) payload.role = req.body.role;

    const updated = await usersService.updateUser(id, payload, req.user);
    if (!updated) return res.status(404).json({ message: 'User not found' });
    res.json(stripSensitive(updated));
  } catch (err) {
    next(err);
  }
};

exports.deleteUser = async (req, res, next) => {
  try {
    const id = Number(req.params.id);
    const deleted = await usersService.deleteUser(id, req.user);
    if (!deleted) return res.status(404).json({ message: 'User not found' });
    res.json({ message: 'User deleted' });
  } catch (err) {
    next(err);
  }
};