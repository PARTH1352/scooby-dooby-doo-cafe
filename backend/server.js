require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');

const logger = require('./utils/logger');
const db = require('./database/db');

const authRoutes = require('./routes/authRoutes');
const menuRoutes = require('./routes/menuRoutes');
const orderRoutes = require('./routes/orderRoutes');
const reservationRoutes = require('./routes/reservationRoutes');
const contactRoutes = require('./routes/contactRoutes');
const adminRoutes = require('./routes/adminRoutes');

const app = express();
const PORT = Number(process.env.PORT) || 5000;
const HOST = process.env.HOST || '0.0.0.0';
const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

// Strict CORS configuration for local development and production Vercel frontend
const configuredOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((o) => o.trim().replace(/\/+$/, ''))
  .filter(Boolean);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow server-to-server requests (curl, health checks, same-origin)
      if (!origin) {
        return callback(null, true);
      }

      const normalizedOrigin = origin.replace(/\/+$/, '');
      if (configuredOrigins.includes(normalizedOrigin)) {
        return callback(null, true);
      }

      // Allow localhost ports only during local development
      if (
        !isProduction &&
        (/^http:\/\/localhost:\d+$/.test(normalizedOrigin) ||
          /^http:\/\/127\.0\.0\.1:\d+$/.test(normalizedOrigin))
      ) {
        return callback(null, true);
      }

      logger.error('CORS', `Blocked request from unauthorized origin: ${origin}`);
      return callback(new Error('Not allowed by CORS policy'));
    },
    credentials: true
  })
);

app.use(express.json({ limit: '1mb' }));

// Ensure database connection & schema exist (important on Vercel serverless cold starts)
app.use(async (req, res, next) => {
  try {
    await db.ensureInitialized();
    next();
  } catch (err) {
    next(err);
  }
});

// Health & Root Info Endpoints
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    service: 'SCOOBY DOOBY DOO Cafe & Coffee House API',
    database: db.isPostgres ? 'PostgreSQL (Supabase)' : 'SQLite (Local Fallback)',
    environment: isProduction ? 'production' : 'development',
    timestamp: new Date().toISOString()
  });
});

// Mount REST API routes
app.use('/api/auth', authRoutes);
app.use('/api/menu', menuRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/contact', contactRoutes);
app.use('/api/admin', adminRoutes);

// 404 handler for unknown API routes
app.use('/api/*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`
  });
});

// Serve built React frontend locally when frontend/dist exists (skip in Vercel backend deployment)
const frontendDistPath = path.resolve(__dirname, '..', 'frontend', 'dist');
if (!process.env.VERCEL && fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res) => {
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
} else {
  app.get('/', (req, res) => {
    res.json({
      success: true,
      message: 'SCOOBY DOOBY DOO Backend API is running.',
      health: '/api/health'
    });
  });
}

// Global JSON error handler
app.use((err, req, res, next) => {
  logger.error('SERVER', `${err.message}`);
  const status = err.message === 'Not allowed by CORS policy' ? 403 : err.status || 500;
  res.status(status).json({
    success: false,
    message: err.message || 'Internal server error.'
  });
});

// Start HTTP listener when run directly (local dev/node server.js), not when imported by Vercel
if (require.main === module) {
  db.ensureInitialized()
    .then(() => {
      app.listen(PORT, HOST, () => {
        logger.info('SERVER', `Server started on http://localhost:${PORT} (bound to ${HOST})`);
      });
    })
    .catch((err) => {
      logger.error('SERVER', `Startup failed: ${err.message}`);
      process.exit(1);
    });
}

module.exports = app;
