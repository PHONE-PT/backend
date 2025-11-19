require('dotenv').config();
const express = require('express');
const authRoutes = require('./src/routes/auth');
const errorHandler = require('./src/middleware/errorHandler');
const db = require('./src/db');

const app = express();
// 포트 고정 3001 (요청에 따라 고정)
const port = 3001;

app.use(express.json());

// health
app.get('/health', (req, res) => res.json({ status: 'ok', project: 'phonept' }));

// auth routes
app.use('/api/auth', authRoutes);

app.use(errorHandler);

// DB 체크
async function checkDatabase() {
  try {
    const rows = await db.query('SELECT 1 AS ok');
    if (Array.isArray(rows) && rows.length > 0) return { ok: true };
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err };
  }
}

(async () => {
  const dbResult = await checkDatabase();
  if (dbResult.ok) {
    console.log('DB connection: OK');
  } else {
    console.error('DB connection: FAILED -', dbResult.error && dbResult.error.message);
  }

  const server = app.listen(port, () => {
    console.log(`phonept server listening on http://localhost:${port}`);
    console.log(`DB status: ${dbResult.ok ? 'connected' : 'not connected'}`);
  });

  server.on('error', (err) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`Port ${port} is already in use. Please free the port or change port in index.js`);
      process.exit(1);
    } else {
      console.error('Server error:', err);
      process.exit(1);
    }
  });
})();