require('dotenv').config();
const express = require('express');
const authRoutes = require('./src/routes/auth');
const errorHandler = require('./src/middleware/errorHandler');
const db = require('./src/db'); // 기존에 만든 db 풀

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

// health
app.get('/health', (req, res) => res.json({ status: 'ok', project: 'phonept' }));

app.use('/api/auth', authRoutes);

app.use(errorHandler);

// DB 체크 함수: 간단한 쿼리로 연결 여부 확인
async function checkDatabase() {
  try {
    // 간단한 쿼리(데이터베이스에 따라 변경 가능)
    const [rows] = await db.query('SELECT 1 AS ok');
    return { ok: true, info: rows[0] };
  } catch (err) {
    return { ok: false, error: err };
  }
}

// 즉시 실행해서 DB 상태 확인 후 서버 시작 (DB 실패시에도 계속 시작하거나, 엄격 모드면 종료)
(async () => {
  const dbResult = await checkDatabase();

  if (dbResult.ok) {
    console.log(`DB connection: OK`);
  } else {
    console.error(`DB connection: FAILED - ${dbResult.error && dbResult.error.message ? dbResult.error.message : dbResult.error}`);
  }

  // 엄격 모드: DB 연결 실패 시 프로세스 종료 (원하면 활성화)
  // .env에 DB_CHECK_STRICT=true 로 설정하면 실패 시 종료합니다.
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