require('dotenv').config();
const mysql = require('mysql2/promise');

const pool = mysql.createPool({
  host: process.env.DB_HOST || '127.0.0.1',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || process.env.DB_PASS || '1234',
  database: process.env.DB_NAME || 'phone_pt',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
});

// 개발 환경에서 시작 시 간단히 연결 확인
(async () => {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log('DB connection OK');
  } catch (err) {
    console.error('DB initial connection failed:', err.message);
    // 개발 중이라면 프로세스 종료하도록 해서 문제를 바로 알게 할 수 있음
    // process.exit(1);
  }
})();

module.exports = pool;