
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

// Import routes
const authRoutes = require('./routes/authRoutes');
const complaintRoutes = require('./routes/complaintRoutes');
const adminRoutes = require('./routes/adminRoutes');
const staffRoutes = require('./routes/staffRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const feedbackRoutes = require('./routes/feedbackRoutes');
const announcementRoutes = require('./routes/announcementRoutes');

// ======================================
// CORS CONFIGURATION
// ======================================

const configuredOrigins = (process.env.CLIENT_URL || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const allowedOrigins = new Set([
  // Kubernetes frontend
  'http://127.0.0.1:62129',
  'http://localhost:62129',

  // Local development
  'http://localhost:5173',
  'http://127.0.0.1:5173',

  // Additional configured frontend origins
  ...configuredOrigins,
]);

// ======================================
// SECURITY MIDDLEWARE
// ======================================

app.use(
  helmet({
    crossOriginResourcePolicy: {
      policy: 'cross-origin',
    },
  })
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests without an Origin header
      // (such as curl and internal health checks)
      if (!origin || allowedOrigins.has(origin)) {
        return callback(null, true);
      }

      console.error('Blocked CORS origin:', origin);

      const error = new Error('Origin not allowed by CORS');
      error.status = 403;

      return callback(error);
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

// ======================================
// BODY PARSING
// ======================================

app.use(express.json({ limit: '1mb' }));
app.use(express.urlencoded({ extended: true }));

// ======================================
// LOGGING
// ======================================

if (process.env.NODE_ENV !== 'test') {
  app.use(morgan('dev'));
}

// ======================================
// STATIC FILES
// ======================================

// Uploaded complaint images
app.use(
  '/uploads',
  express.static(path.join(__dirname, '..', 'uploads'))
);

// ======================================
// HEALTH CHECK
// ======================================

app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'HostelCare API',
    uptime: process.uptime(),
    timestamp: new Date().toISOString(),
  });
});

// ======================================
// API ROUTES
// ======================================

app.use('/api/auth', authRoutes);
app.use('/api/complaints', complaintRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/feedback', feedbackRoutes);
app.use('/api/announcements', announcementRoutes);

// ======================================
// ERROR HANDLING
// ======================================

app.use(notFound);
app.use(errorHandler);

// ======================================
// EXPORT APP
// ======================================

module.exports = app;
