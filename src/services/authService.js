
const db = require('../db');
const bcrypt = require('bcrypt');

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS) || 10;

exports.findByEmail = async (email) => {
  const rows = await db.query('SELECT id, email, name, password, created_at, updated_at FROM tb_user WHERE email = ? LIMIT 1', [email]);
  return Array.isArray(rows) && rows.length ? rows[0] : null;
};

exports.createUser = async ({ email, password, name }) => {
  if (!email || !password) {
    const e = new Error('Email and password are required');
    e.status = 400;
    throw e;
  }

  // check existing
  const existing = await this.findByEmail(email);
  if (existing) {
    const e = new Error('Email already registered');
    e.status = 409;
    throw e;
  }

  const hashed = await bcrypt.hash(password, SALT_ROUNDS);

  const sql = 'INSERT INTO tb_user (email, password, name, created_at, updated_at) VALUES (?, ?, ?, NOW(), NOW())';
  try {
    const result = await db.query(sql, [email, hashed, name || null]);
    const insertId = result && result.insertId ? result.insertId : null;
    if (!insertId) {
      // Fallback: try to fetch by email
      const user = await this.findByEmail(email);
      if (!user) throw new Error('Failed to create user');
      return user;
    }
    const rows = await db.query('SELECT id, email, name, created_at, updated_at FROM tb_user WHERE id = ? LIMIT 1', [insertId]);
    return Array.isArray(rows) && rows.length ? rows[0] : null;
  } catch (err) {
    // bubble up DB errors (duplicate entry will have code ER_DUP_ENTRY)
    throw err;
  }
};