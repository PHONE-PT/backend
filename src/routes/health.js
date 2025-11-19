const express = require('express');
const router = express.Router();
const db = require('../db'); // src/db/index.js가 pool을 export 한다고 가정

// GET /health/db
router.get('/db', async (req, res) => {
  try {
    const [rows] = await db.query('SELECT 1 AS ok');
    res.json({ db: 'ok', rows });
  } catch (err) {
    console.error('Health DB check error:', err);
    res.status(500).json({ db: 'error', message: err.message });
  }
});

module.exports = router;