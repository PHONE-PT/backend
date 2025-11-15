require('dotenv').config();
const express = require('express');
const authRoutes = require('./src/routes/auth');
const errorHandler = require('./src/middleware/errorHandler');

const app = express();
const port = process.env.PORT || 3000;

app.use(express.json());

app.get('/health', (req, res) => res.json({ status: 'ok', project: 'phonept' }));

app.use('/api/auth', authRoutes);

app.use(errorHandler);

app.listen(port, () => {
  console.log(`phonept server listening on http://localhost:${port}`);
});