/**
 * Auth service (adapted to your schema)
 * - tb_user uses: idx (PK), user_id, user_pw, email, nickname, created_at
 * - This file assumes tb_user has a 'refresh_token' TEXT column. If not, see SQL below to add it.
 */
const db = require('../db');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
require('dotenv').config();

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;
const JWT_SECRET = process.env.JWT_SECRET || 'dev_secret';
const JWT_EXPIRES_IN = process.env.JWT_EXPIRES_IN || '15m';
const JWT_REFRESH_EXPIRES_IN = process.env.JWT_REFRESH_EXPIRES_IN || '7d';

async function findByUserId(user_id) {
  const rows = await db.query(
    // map DB columns to code-friendly names (idx -> id, user_pw -> password)
    'SELECT idx AS id, user_id, email, nickname, user_pw AS password, refresh_token, created_at FROM tb_user WHERE user_id = ? LIMIT 1',
    [user_id]
  );
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

async function findByRefreshToken(token) {
  const rows = await db.query(
    'SELECT idx AS id, user_id, email, nickname, user_pw AS password, refresh_token FROM tb_user WHERE refresh_token = ? LIMIT 1',
    [token]
  );
  return Array.isArray(rows) && rows.length ? rows[0] : null;
}

function signAccessToken(user) {
  const payload = { id: user.id, user_id: user.user_id };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_EXPIRES_IN });
}

function signRefreshToken(user) {
  const payload = { id: user.id, user_id: user.user_id, t: Date.now() };
  return jwt.sign(payload, JWT_SECRET, { expiresIn: JWT_REFRESH_EXPIRES_IN });
}

exports.register = async ({ user_id, user_pw, email, nickname }) => {
  if (!user_id || !user_pw || !email) {
    const e = new Error('user_id, user_pw and email are required');
    e.status = 400;
    throw e;
  }

  // check existing user_id
  const existing = await findByUserId(user_id);
  if (existing) {
    const e = new Error('User already exists');
    e.status = 409;
    throw e;
  }

  const hashed = await bcrypt.hash(user_pw, SALT_ROUNDS);

  const sql = 'INSERT INTO tb_user (user_id, user_pw, email, nickname, created_at) VALUES (?, ?, ?, ?, NOW())';
  const result = await db.query(sql, [user_id, hashed, email, nickname || null]);

  // result should be OkPacket (insertId)
  const insertId = result && (result.insertId || result.insert_id) ? (result.insertId || result.insert_id) : null;
  if (!insertId) {
    // fallback: try find by user_id
    const u = await findByUserId(user_id);
    if (!u) throw new Error('Failed to create user');
    return u;
  }

  // return the created row (map idx to id)
  const rows = await db.query('SELECT idx AS id, user_id, email, nickname, created_at FROM tb_user WHERE idx = ? LIMIT 1', [insertId]);
  return Array.isArray(rows) && rows.length ? rows[0] : null;
};

exports.login = async ({ user_id, user_pw }) => {
  if (!user_id || !user_pw) {
    const e = new Error('user_id and user_pw required');
    e.status = 400;
    throw e;
  }

  const user = await findByUserId(user_id);
  if (!user) {
    const e = new Error('Invalid credentials');
    e.status = 401;
    throw e;
  }

  const ok = await bcrypt.compare(user_pw, user.password);
  if (!ok) {
    const e = new Error('Invalid credentials');
    e.status = 401;
    throw e;
  }

  const accessToken = signAccessToken(user);
  const refreshToken = signRefreshToken(user);

  // persist refreshToken (requires refresh_token column)
  await db.query('UPDATE tb_user SET refresh_token = ? WHERE idx = ?', [refreshToken, user.id]);

  return { accessToken, refreshToken, expiresIn: JWT_EXPIRES_IN };
};

exports.refresh = async (refreshToken) => {
  if (!refreshToken) {
    const e = new Error('refreshToken required');
    e.status = 400;
    throw e;
  }

  let payload;
  try {
    payload = jwt.verify(refreshToken, JWT_SECRET);
  } catch (err) {
    const e = new Error('Invalid refresh token');
    e.status = 401;
    throw e;
  }

  // find in DB to ensure it's still valid
  const user = await findByRefreshToken(refreshToken);
  if (!user) {
    const e = new Error('Refresh token not recognized');
    e.status = 401;
    throw e;
  }

  const accessToken = signAccessToken(user);
  const newRefreshToken = signRefreshToken(user);

  await db.query('UPDATE tb_user SET refresh_token = ? WHERE idx = ?', [newRefreshToken, user.id]);

  return { accessToken, refreshToken: newRefreshToken, expiresIn: JWT_EXPIRES_IN };
};

exports.logout = async (refreshToken) => {
  if (!refreshToken) {
    const e = new Error('refreshToken required');
    e.status = 400;
    throw e;
  }
  // clear refresh token if exists
  await db.query('UPDATE tb_user SET refresh_token = NULL WHERE refresh_token = ?', [refreshToken]);
  return true;
};

exports.findByUserId = findByUserId;