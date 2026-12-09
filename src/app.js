const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const errorHandler = require('./middleware/errorHandler');
const notFound = require('./middleware/notFound');
const reportRoutes = require('./modules/reports/report.routes');
const matchingRoutes = require('./modules/matching/matching.routes');

const app = express();

// Middleware
app.use(cors({ origin: env.CORS_ORIGIN }));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.status(200).json({
    success: true,
    status: 200,
    message: 'Server is healthy',
  });
});

// API Routes
app.use('/api/reports', reportRoutes);
app.use('/api/matching', matchingRoutes);

// 404 handler
app.use(notFound);

// Error handler (must be last)
app.use(errorHandler);

module.exports = app;
