/**
 * Simple MySQL wrapper using mysql2/promise
 * Exports:
 *  - pool: the mysql2 promise pool
 *  - query(sql, params): returns rows or OkPacket (depending on query)
 *
 * Expects .env with DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME
 */
const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: process.env.DB_PORT ? Number(process.env.DB_PORT) : 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '1234',
  database: process.env.DB_NAME || 'phone_pt',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0,
});

async function query(sql, params = []) {
  // mysql2/promise pool.query returns [rows, fields]
  const [rows] = await pool.query(sql, params);
  return rows;
}

module.exports = {
  pool,
  query,
};