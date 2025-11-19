const db = require('../db'); // db는 mysql2/promise pool 객체로 가정

/**
 * tb_user 칼럼 예시: id, email, name, role, password, created_at, updated_at
 */

exports.getUserById = async (id) => {
  const sql = 'SELECT id, email, name, role, created_at, updated_at FROM tb_user WHERE id = ? LIMIT 1';
  const [rows] = await db.query(sql, [id]);
  return rows[0] || null;
};

exports.listUsers = async ({ page = 1, limit = 20 }) => {
  const offset = (page - 1) * limit;
  const [countRows] = await db.query('SELECT COUNT(*) as total FROM tb_user');
  const total = countRows[0].total || 0;

  const sql = `SELECT id, email, name, role, created_at, updated_at
               FROM tb_user
               ORDER BY id DESC
               LIMIT ? OFFSET ?`;
  const [rows] = await db.query(sql, [Number(limit), Number(offset)]);
  return {
    total,
    page,
    limit,
    users: rows
  };
};

exports.updateUser = async (id, payload, actor) => {
  if ('role' in payload && actor.role !== 'admin') {
    delete payload.role;
  }

  const keys = Object.keys(payload);
  if (keys.length === 0) {
    return this.getUserById(id);
  }

  const assignments = keys.map(k => `${k} = ?`).join(', ');
  const values = keys.map(k => payload[k]);
  const sql = `UPDATE tb_user SET ${assignments}, updated_at = NOW() WHERE id = ?`;
  const params = [...values, id];
  await db.query(sql, params);

  return this.getUserById(id);
};

exports.deleteUser = async (id, actor) => {
  if (actor.role !== 'admin' && actor.id !== Number(id)) {
    const err = new Error('Forbidden');
    err.status = 403;
    throw err;
  }
  const sql = 'DELETE FROM tb_user WHERE id = ?';
  const [result] = await db.query(sql, [id]);
  return result.affectedRows > 0;
};