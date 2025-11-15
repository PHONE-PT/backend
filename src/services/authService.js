const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const db = require('../db');

const SALT_ROUNDS = parseInt(process.env.SALT_ROUNDS || '12', 10);
const JWT_SECRET = process.env.JWT_SECRET || 'replace_me';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '1h';

async function findUserByUserId(user_id) {
  const [rows] = await db.query('SELECT * FROM tb_user WHERE user_id = ? LIMIT 1', [user_id]);
  return rows[0];
}

async function register({ user_id, user_pw, email, nickname }) {
  if (!user_id || !user_pw) {
    const err = new Error('user_id and user_pw are required');
    err.status = 400;
    throw err;
  }

  const existing = await findUserByUserId(user_id);
  if (existing) {
    const err = new Error('user_id already exists');
    err.status = 409;
    throw err;
  }

  const hashed = await bcrypt.hash(user_pw, SALT_ROUNDS);
  const [result] = await db.query(
    'INSERT INTO tb_user (user_id, user_pw, email, nickname) VALUES (?, ?, ?, ?)',
    [user_id, hashed, email || null, nickname || null]
  );

  return { idx: result.insertId, user_id, email, nickname };
}

async function login({ user_id, user_pw }) {
  if (!user_id || !user_pw) {
    const err = new Error('user_id and user_pw are required');
    err.status = 400;
    throw err;
  }

  const user = await findUserByUserId(user_id);
  if (!user) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  const ok = await bcrypt.compare(user_pw, user.user_pw);
  if (!ok) {
    const err = new Error('Invalid credentials');
    err.status = 401;
    throw err;
  }

  const payload = { sub: user.idx, role: user.role || 'member' };
  const accessToken = jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });

  return {
    accessToken,
    user: { idx: user.idx, user_id: user.user_id, role: user.role }
  };
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (e) {
    const err = new Error('Invalid token');
    err.status = 401;
    throw err;
  }
}

module.exports = {
  register,
  login,
  verifyToken
};