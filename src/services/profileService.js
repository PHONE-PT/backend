
const db = require('../db');

exports.userExists = async (userId) => {
  const rows = await db.query('SELECT id FROM tb_user WHERE id = ? LIMIT 1', [userId]);
  return Array.isArray(rows) && rows.length > 0;
};

exports.getProfileByUserId = async (userId) => {
  const sql = `
    SELECT id, user_idx AS userId, bio, phone, created_at, updated_at
    FROM tb_profile
    WHERE user_idx = ?
    LIMIT 1
  `;
  const rows = await db.query(sql, [userId]);
  return (Array.isArray(rows) && rows[0]) ? rows[0] : null;
};

exports.createProfile = async (userId, payload) => {
  // Build columns dynamically to avoid inserting undefined
  const cols = ['user_idx'];
  const vals = [userId];

  if (payload.bio !== undefined) {
    cols.push('bio');
    vals.push(payload.bio);
  }
  if (payload.phone !== undefined) {
    cols.push('phone');
    vals.push(payload.phone);
  }

  const placeholders = cols.map(() => '?').join(', ');
  const sql = `INSERT INTO tb_profile (${cols.join(', ')}) VALUES (${placeholders})`;

  // Let DB generate created_at/updated_at defaults
  try {
    await db.query(sql, vals);
  } catch (err) {
    // Bubble up SQL error (caller will translate duplicate key to 409)
    throw err;
  }

  return this.getProfileByUserId(userId);
};

exports.updateProfile = async (userId, payload) => {
  const keys = Object.keys(payload);
  if (keys.length === 0) return this.getProfileByUserId(userId);

  const assignments = keys.map(k => `${k} = ?`).join(', ');
  const values = keys.map(k => payload[k]);
  const sql = `UPDATE tb_profile SET ${assignments}, updated_at = NOW() WHERE user_idx = ?`;
  await db.query(sql, [...values, userId]);

  return this.getProfileByUserId(userId);
};