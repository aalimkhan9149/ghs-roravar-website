const path = require('path');
const express = require('express');
const cors = require('cors');
const env = require('./config/env');
const { UPLOAD_DIR } = require('./middleware/upload');

const authRoutes = require('./routes/authRoutes');
const noticeRoutes = require('./routes/noticeRoutes');
const topperRoutes = require('./routes/topperRoutes');
const paperRoutes = require('./routes/paperRoutes');
const staffRoutes = require('./routes/staffRoutes');
const profileRoutes = require('./routes/profileRoutes');
const admissionsRoutes = require('./routes/admissionsRoutes');
const inquiryRoutes = require('./routes/inquiryRoutes');
const uploadRoutes = require('./routes/uploadRoutes');

const app = express();

const corsOptions = {
  origin: function (origin, callback) {
    // Allow non-browser clients (curl/Postman) and same-origin requests with no Origin header
    if (!origin) return callback(null, true);
    if (env.corsOrigins.includes('*') || env.corsOrigins.includes(origin)) {
      return callback(null, true);
    }
    // Allow local dev localhost ports dynamically in development mode
    if (env.nodeEnv === 'development' && /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
      return callback(null, true);
    }
    const err = new Error('CORS origin not allowed');
    err.statusCode = 403;
    return callback(err);
  },
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
};

app.use(cors(corsOptions));
app.use(express.json({ limit: '1mb' }));
app.use('/uploads', express.static(UPLOAD_DIR));

// Health check
app.get('/api/health', (_req, res) => {
  res.json({ success: true, status: 'ok', service: 'ghs-roravar-aligarh-api' });
});

// REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/notices', noticeRoutes);
app.use('/api/toppers', topperRoutes);
app.use('/api/papers', paperRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/profile', profileRoutes);
app.use('/api/admissions-stats', admissionsRoutes);
app.use('/api/inquiries', inquiryRoutes);
app.use('/api/upload', uploadRoutes);

// Serve static frontend assets from workspace root so opening http://localhost:5000 works out of the box
const FRONTEND_ROOT = path.resolve(__dirname, '../..');
app.use(express.static(FRONTEND_ROOT, { extensions: ['html'] }));

// 404 handler for unknown API routes
app.use('/api', (_req, res) => {
  res.status(404).json({ success: false, error: 'API endpoint not found.' });
});

// Centralized error handler
app.use((err, _req, res, _next) => {
  const status = err.statusCode || 500;
  res.status(status).json({
    success: false,
    error: err.message || 'Internal server error.'
  });
});

module.exports = app;
