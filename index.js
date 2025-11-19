const fs = require('fs');
const path = require('path');
const express = require('express');
require('dotenv').config();

const app = express();

// --- 보안 / 퍼포먼스 / 로깅 미들웨어 ---
try {
  const helmet = require('helmet');
  app.use(helmet());
} catch (e) {
  // optional dependency
  console.warn('helmet not installed — skipping');
}

try {
  const cors = require('cors');
  const corsOrigin = process.env.CORS_ORIGIN || (process.env.NODE_ENV === 'production' ? '' : '*');
  app.use(cors({ origin: corsOrigin, credentials: true }));
} catch (e) {
  console.warn('cors not installed — skipping');
}

try {
  const rateLimit = require('express-rate-limit');
  const limiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15분
    max: 200, // IP 당 허용 요청 수(환경에 맞게 조정)
    standardHeaders: true,
    legacyHeaders: false,
  });
  app.use(limiter);
} catch (e) {
  console.warn('express-rate-limit not installed — skipping');
}

app.use(express.json());

try {
  const morgan = require('morgan');
  const logFormat = process.env.NODE_ENV === 'production' ? 'combined' : 'dev';
  app.use(morgan(logFormat));
} catch (e) {
  console.warn('morgan not installed — skipping request logging');
}

// --- DB 초기화(있으면 require) ---
let db;
try {
  // src/db/index.js 가 'pool' 또는 'query' 를 export 하는 형태여야 함
  db = require('./src/db');
  console.log('DB module loaded');
} catch (err) {
  console.warn('DB module not found or failed to load:', err.message);
  db = null;
}

// --- 안전한 require 헬퍼 ---
function safeRequire(relPath) {
  try {
    const fullPath = path.join(__dirname, relPath);
    if (fs.existsSync(fullPath) || fs.existsSync(fullPath + '.js')) {
      return require(fullPath);
    }
  } catch (e) {
    // ignore
  }
  return null;
}

// --- 라우트 마운트(있으면 mount, 없으면 경고 및 대체 제공) ---
const usersRouter = safeRequire('./src/routes/users');
if (usersRouter) {
  app.use('/api/users', usersRouter);
  console.log('Mounted /api/users');
} else {
  console.warn('Warning: /api/users route not found. Create src/routes/users.js to enable it.');
}

let healthRouter = safeRequire('./src/routes/health');
if (healthRouter) {
  app.use('/health', healthRouter);
  console.log('Mounted /health');
} else {
  console.warn('Warning: /health route not found — mounting default health endpoints.');
  // 기본 헬스 라우트(간단)
  const expressHealth = express.Router();
  expressHealth.get('/', (req, res) => res.json({ ok: true, route: '/health' }));
  expressHealth.get('/db', async (req, res) => {
    if (!db || !db.query) return res.status(503).json({ db: 'unavailable' });
    try {
      const rows = await db.query('SELECT 1 AS ok');
      res.json({ db: 'ok', rows });
    } catch (err) {
      console.error('health db check failed:', err);
      res.status(500).json({ db: 'error', message: err.message });
    }
  });
  app.use('/health', expressHealth);
}

const profileRouter = safeRequire('./src/routes/profile');
if (profileRouter) {
  app.use('/api/profile', profileRouter);
  console.log('Mounted /api/profile');
} else {
  console.warn('Warning: /api/profile route not found. Create src/routes/profile.js to enable it.');
}

// --- 에러 핸들러(있으면 사용, 없으면 기본 제공) ---
let errorHandler = safeRequire('./src/middleware/errorHandler');
if (errorHandler && typeof errorHandler === 'function') {
  app.use(errorHandler);
  console.log('Custom errorHandler mounted');
} else {
  // 기본 에러핸들러
  app.use((err, req, res, next) => {
    console.error(err);
    const isProd = process.env.NODE_ENV === 'production';
    res.status(err && err.status ? err.status : 500).json({
      message: isProd ? 'Internal Server Error' : (err && err.message ? err.message : 'Internal Server Error'),
      ...(isProd ? {} : { stack: err && err.stack ? err.stack : undefined }),
    });
  });
  console.log('Default errorHandler mounted');
}

// --- 서버 시작 / graceful shutdown ---
const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, () => {
  console.log(`Server listening on ${port}`);
  printRoutes(app);
});

server.on('error', (err) => {
  if (err.code === 'EADDRINUSE') {
    console.error(`Port ${port} is already in use.`);
    process.exit(1);
  } else {
    console.error('Server error:', err);
    process.exit(1);
  }
});

async function shutdown(signal) {
  console.log(`Received ${signal}. Shutting down gracefully...`);
  server.close((err) => {
    if (err) {
      console.error('Error during server close:', err);
      process.exit(1);
    }
    // DB pool 있으면 종료 시도
    if (db && db.pool && typeof db.pool.end === 'function') {
      db.pool.end().then(() => {
        console.log('DB pool closed.');
        process.exit(0);
      }).catch((e) => {
        console.error('Error closing DB pool:', e);
        process.exit(1);
      });
    } else {
      process.exit(0);
    }
  });

  // 강제 종료 타임아웃(예: 10초)
  setTimeout(() => {
    console.warn('Forcing exit after timeout');
    process.exit(1);
  }, 10 * 1000).unref();
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

// --- (디버그용) 등록된 라우트 출력: 개발 중 라우트가 잘 등록되었는지 확인할 때 유용 ---
function printRoutes(app) {
  try {
    const routes = [];
    if (!app || !app._router) {
      console.log('No routes registered (app._router not found).');
      return;
    }
    app._router.stack.forEach((layer) => {
      if (!layer) return;
      // route 레벨 (app.use('/path', router))
      if (layer.route && layer.route.path) {
        const methods = Object.keys(layer.route.methods).map(m => m.toUpperCase()).join(',');
        routes.push(`${methods} ${layer.route.path}`);
      } else if (layer.name === 'router' && layer.handle && layer.handle.stack) {
        // mounted router 내부 경로 표시
        const mountPath = layer.regexp && layer.regexp.fast_slash ? '' : (layer.regexp && layer.regexp.source ? layer.regexp.source : '');
        layer.handle.stack.forEach((r) => {
          if (r.route && r.route.path) {
            const methods = Object.keys(r.route.methods).map(m => m.toUpperCase()).join(',');
            // 경로 표시: (mountPath) + r.route.path  — mountPath가 regexp 형태일 수 있어 대략 표시
            routes.push(`${methods} ${r.route.path}`);
          }
        });
      }
    });
    if (routes.length === 0) {
      console.log('No routes discovered by printRoutes');
    } else {
      console.log('Registered routes:\n' + routes.join('\n'));
    }
  } catch (e) {
    console.debug('Failed to print routes:', e && e.message ? e.message : e);
  }
}

module.exports = app;