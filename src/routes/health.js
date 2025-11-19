const express = require('express');
const router = express.Router();

// GET /health/db - DB 헬스체크(예시)
router.get('/db', async (req, res) => {
  try {
    // db 모듈이 exports.query 또는 pool.query 형태인지에 따라 수정하세요
    const db = require('../db');
    const rows = await db.query('SELECT 1 AS ok');
    res.json({ db: 'ok', rows });
  } catch (err) {
    console.error('Health DB check error:', err);
    res.status(500).json({ db: 'error', message: err.message });
  }
});

// 기본 헬스 체크
router.get('/', (req, res) => {
  res.json({ ok: true, route: '/health' });
});

module.exports = router;