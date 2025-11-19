const profileService = require('../services/profileService');

exports.getMyProfile = async (req, res, next) => {
  try {
    const userId = Number(req.user && req.user.id);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const profile = await profileService.getProfileByUserId(userId);
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    res.json(profile);
  } catch (err) {
    console.error('getMyProfile error:', err);
    next(err);
  }
};

exports.createProfile = async (req, res, next) => {
  try {
    const userId = Number(req.user && req.user.id);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    // optional: check user exists in tb_user
    const userExists = await profileService.userExists(userId);
    if (!userExists) return res.status(400).json({ message: 'User not found' });

    // if profile exists, return 409
    const existing = await profileService.getProfileByUserId(userId);
    if (existing) return res.status(409).json({ message: 'Profile already exists' });

    const payload = {
      bio: req.body.bio ?? null,
      phone: req.body.phone ?? null,
    };

    const created = await profileService.createProfile(userId, payload);
    res.status(201).json(created);
  } catch (err) {
    // translate known errors (e.g. thrown by service)
    if (err && err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ message: 'Profile already exists' });
    }
    console.error('createProfile error:', err);
    next(err);
  }
};

exports.updateProfile = async (req, res, next) => {
  try {
    const userId = Number(req.user && req.user.id);
    if (!userId) return res.status(401).json({ message: 'Unauthorized' });

    const profile = await profileService.getProfileByUserId(userId);
    if (!profile) return res.status(404).json({ message: 'Profile not found' });

    const payload = {};
    if (req.body.bio !== undefined) payload.bio = req.body.bio;
    if (req.body.phone !== undefined) payload.phone = req.body.phone;

    const updated = await profileService.updateProfile(userId, payload);
    res.json(updated);
  } catch (err) {
    console.error('updateProfile error:', err);
    next(err);
  }
};