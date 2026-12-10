const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const path = require('path');
const fs = require('fs');

// Load environment variables before initializing middleware
dotenv.config();

const healthRoutes = require('./routes/health.routes');
const authRoutes = require('./routes/auth.routes');
const profileRoutes = require('./routes/profile.routes');
const verificationRoutes = require('./routes/verification.routes');
const projectRoutes = require('./routes/project.routes');
const applicationRoutes = require('./routes/application.routes');
const engagementRoutes = require('./routes/engagement.routes');
const milestoneRoutes = require('./routes/milestone.routes');
const taskRoutes = require('./routes/task.routes');
const deliverableRoutes = require('./routes/deliverable.routes');
const notificationRoutes = require('./routes/notification.routes');
const adminRoutes = require('./routes/admin.routes');
const cookieParser = require('./middleware/cookieParser');
const {
  resolveTrustProxy,
  apiLimiter,
  loginLimiter,
  registerLimiter,
  refreshLimiter,
} = require('./middleware/rateLimiter');
const errorHandler = require('./middleware/errorHandler');
const notFoundHandler = require('./middleware/notFoundHandler');
const { validateJwtConfig } = require('./utils/jwt');

// Fail fast in production if required JWT secrets are missing
validateJwtConfig();

const app = express();

// Trust the immediate reverse proxy hop (Render / Railway / Nginx) without
// blindly trusting arbitrary client-supplied X-Forwarded-For proxy chains.
app.set('trust proxy', resolveTrustProxy());

// CORS configuration
const normalizeOrigin = (value) => value.trim().replace(/\/+$/, '');

const getConfiguredOrigins = () => {
  const raw = process.env.CLIENT_URL;
  if (!raw || !raw.trim()) {
    return process.env.NODE_ENV === 'production' ? [] : ['http://localhost:5173'];
  }
  return raw
    .split(',')
    .map(normalizeOrigin)
    .filter((origin) => origin && origin !== '*');
};

const corsOptions = {
  origin: (origin, callback) => {
    // Allow non-browser agents (no origin header, e.g. curl/Postman/Render health checks)
    if (!origin) {
      return callback(null, true);
    }

    const normalizedOrigin = normalizeOrigin(origin);
    const allowedOrigins = getConfiguredOrigins();

    // Match configured CLIENT_URL origin(s)
    if (allowedOrigins.includes(normalizedOrigin)) {
      return callback(null, true);
    }

    // In non-production, allow local development frontend ports
    if (
      process.env.NODE_ENV !== 'production' &&
      (normalizedOrigin.startsWith('http://localhost:') ||
        normalizedOrigin.startsWith('http://127.0.0.1:'))
    ) {
      return callback(null, true);
    }

    const corsError = new Error(`CORS policy violation: Origin ${origin} not permitted`);
    corsError.statusCode = 403;
    return callback(corsError);
  },
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'Accept', 'X-Requested-With'],
};

app.use(cors(corsOptions));
app.options('*', cors(corsOptions));

// Built-in body parsing middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie parser middleware (for secure HttpOnly JWT authentication)
app.use(cookieParser);

// Root info route
app.get('/', (req, res) => {
  res.status(200).json({
    name: 'TalentGrid API',
    description: 'University–Industry Freelance & Project Collaboration Marketplace API',
    status: 'online',
    healthCheck: '/api/health',
  });
});

// Mount health endpoint before rate limiters so monitoring remains accessible
app.use('/api', healthRoutes);

// Mount strict authentication rate limiters before general API limiter & auth routes
app.use('/api/auth/login', loginLimiter);
app.use('/api/auth/register', registerLimiter);
app.use('/api/auth/refresh', refreshLimiter);

// General API rate limiter for all other /api/* endpoints
app.use('/api', apiLimiter);

// Mount API feature routes
app.use('/api/auth', authRoutes);
app.use('/api/profiles', profileRoutes);
app.use('/api/verification', verificationRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/applications', applicationRoutes);
app.use('/api/engagements', engagementRoutes);
app.use('/api/milestones', milestoneRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/deliverables', deliverableRoutes);
app.use('/api/notifications', notificationRoutes);
app.use('/api/admin', adminRoutes);

// In production, serve frontend SPA production build if present
const frontendDistPath = path.join(__dirname, '../../frontend/dist');
if (process.env.NODE_ENV === 'production' && fs.existsSync(frontendDistPath)) {
  app.use(express.static(frontendDistPath));
  app.get('*', (req, res, next) => {
    if (req.originalUrl.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(frontendDistPath, 'index.html'));
  });
}

// Catch 404 for unknown routes
app.use(notFoundHandler);

// Centralized error handling
app.use(errorHandler);

module.exports = app;
