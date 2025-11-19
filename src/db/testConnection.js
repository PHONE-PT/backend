// 간단 DB 연결/쿼리 테스트 스크립트
require('dotenv').config();
const mysql = require('mysql2/promise');

async function test() {
  const pool = mysql.createPool({
    host: process.env.DB_HOST || '127.0.0.1',
    port: Number(process.env.DB_PORT) || 3306,
    user: process.env.DB_USER || 'root',
    password: process.env.DB_PASSWORD || process.env.DB_PASS || '',
    database: process.env.DB_NAME || process.env.DB || '',
    waitForConnections: true,
    connectionLimit: 2
  });

  try {
    // 풀에서 연결 하나 얻어서 ping 또는 간단 쿼리 실행
    const conn = await pool.getConnection();
    try {
      await conn.ping(); // 연결 확인
      const [rows] = await conn.query('SELECT 1 AS ok');
      console.log('DB ping/쿼리 OK:', rows);
    } finally {
      conn.release();
    }
    await pool.end();
    process.exit(0);
  } catch (err) {
    console.error('DB 연결/쿼리 실패:', err.message);
    console.error(err);
    process.exit(1);
  }
}

test();