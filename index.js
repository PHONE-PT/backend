require('dotenv').config();
const express = require('express');
const authRoutes = require('./src/routes/auth');
const errorHandler = require('./src/middleware/errorHandler');
const db = require('./src/db'); // 기존에 만든 db 풀

const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());

// health
app.get('/health', (req, res) => res.json({ status: 'ok', project: 'phonept' }));

app.use('/api/auth', authRoutes);

app.use(errorHandler);

// DB 체크 함수: db.query가 rows 또는 OkPacket 을 반환하므로 이에 맞춰 처리
async function checkDatabase() {
  try {
    const rows = await db.query('SELECT 1 AS ok');
    // SELECT 쿼리면 rows는 배열
    if (Array.isArray(rows) && rows.length > 0) {
      return { ok: true, info: rows[0] };
    }
    // 어떤 드라이버는 다른 형태를 반환할 수 있으므로 기본 성공 처리
    return { ok: true, info: rows };
  } catch (err) {
    return { ok: false, error: err };
  }
}

// 즉시 실행해서 DB 상태 확인 후 서버 시작
(async () => {
  const dbResult = await checkDatabase();

  if (dbResult.ok) {
    console.log(`DB connection: OK`);
  } else {
    console.error(`DB connection: FAILED - ${dbResult.error && dbResult.error.message ? dbResult.error.message : dbResult.error}`);
  }

  if (!dbResult.ok && process.env.DB_CHECK_STRICT === 'true') {
    console.error('DB_CHECK_STRICT is true -> exiting due to DB connection failure');
    process.exit(1);
  }

  app.listen(port, () => {
    console.log(`phonept server listening on http://localhost:${port}`);
    console.log(`DB status: ${dbResult.ok ? 'connected' : 'not connected'}`);
    if (!dbResult.ok) console.log('Check your .env DB settings and ensure MySQL is running.');
  });
})();