const express = require('express');
require('dotenv').config();
const app = express();

app.use(express.json());

// users 라우트가 src/routes/users.js에 있다면
const usersRouter = require('./src/routes/users');
app.use('/api/users', usersRouter);

// health 라우트 등록 (추가)
const healthRouter = require('./src/routes/health');
app.use('/health', healthRouter);

// 에러핸들러(있다면)
const errorHandler = require('./src/middleware/errorHandler');
app.use(errorHandler);

const port = Number(process.env.PORT) || 3000;
const server = app.listen(port, () => {
  console.log(`Server listening on ${port}`);
});

// 디버그: 등록된 라우트 출력 (선택)
function printRoutes(app) {
  const routes = [];
  app._router.stack.forEach(mw => {
    if (mw.route && mw.route.path) {
      const methods = Object.keys(mw.route.methods).join(',').toUpperCase();
      routes.push(`${methods} ${mw.route.path}`);
    } else if (mw.name === 'router' && mw.handle && mw.handle.stack) {
      mw.handle.stack.forEach(r => {
        if (r.route && r.route.path) {
          const methods = Object.keys(r.route.methods).join(',').toUpperCase();
          routes.push(`${methods} ${r.route.path}`);
        }
      });
    }
  });
  console.log('Registered routes:\n' + routes.join('\n'));
}
printRoutes(app);

module.exports = app;