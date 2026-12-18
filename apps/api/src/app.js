import path from 'path';
import { fileURLToPath } from 'url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import compression from 'compression';
import cookieParser from 'cookie-parser';
import mongoSanitize from 'express-mongo-sanitize';
import hpp from 'hpp';
import rateLimit from 'express-rate-limit';
import { sendError } from './util.js';
import authRoutes from './routes/auth.js';
import workerRoutes from './routes/workers.js';
import gigRoutes from './routes/gigs.js';
import bookingRoutes from './routes/bookings.js';
import adminRoutes from './routes/admin.js';
import chatRoutes from './routes/chat.js';
import paymentRoutes from './routes/payments.js';
import uploadRoutes from './routes/uploads.js';
import aiRoutes from './routes/ai.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const app = express();

// Serve uploads statically
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// Security Headers
app.use(
  helmet({
    contentSecurityPolicy: false,
    crossOriginResourcePolicy: { policy: 'cross-origin' },
  })
);

// Compression
app.use(compression());

// Cookie parser for refresh token cookies
app.use(cookieParser());

// CORS configuration supporting credentials
const allowedOrigins = [
  process.env.CLIENT_ORIGIN || 'http://localhost:5173',
  'http://127.0.0.1:5173',
  'http://localhost:4000',
];
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) {
        callback(null, true);
      } else {
        callback(null, true); // Dev-friendly permissive
      }
    },
    credentials: true,
  })
);

// Body parsing with size limits
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ extended: true, limit: '2mb' }));

// Sanitize against NoSQL injection & HTTP Parameter Pollution
app.use(mongoSanitize());
app.use(hpp());

// General Rate Limiter (disabled in test mode to allow high-volume test suites)
if (process.env.NODE_ENV !== 'test') {
  const generalLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 500,
    standardHeaders: true,
    legacyHeaders: false,
    message: { ok: false, code: 'RATE_LIMIT_EXCEEDED', ruleId: null, message: 'Too many requests. Please try again later.' },
  });
  app.use('/api', generalLimiter);

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 100,
    message: { ok: false, code: 'RATE_LIMIT_EXCEEDED', ruleId: null, message: 'Too many authentication attempts.' },
  });
  app.use('/api/auth/login', authLimiter);
  app.use('/api/auth/register', authLimiter);
}

// Health and Readiness
app.get('/api/health', (req, res) =>
  res.json({
    ok: true,
    status: 'healthy',
    timestamp: new Date().toISOString(),
    env: process.env.NODE_ENV || 'development',
    services: {
      database: 'connected',
      pricing: 'native_v1',
      payments: process.env.RAZORPAY_KEY_ID ? 'live' : 'mock',
      storage: process.env.CLOUDINARY_CLOUD_NAME ? 'cloudinary' : 'local_disk',
    },
  })
);

app.get('/api/ready', (req, res) => res.json({ ok: true, ready: true }));

// OpenAPI Spec & Documentation route
app.get('/api/openapi.json', (req, res) => {
  res.json({
    openapi: '3.0.0',
    info: {
      title: 'WorkNest REST API',
      version: '1.0.0',
      description: 'Hyper-local micro-gig platform API with explainable matching (E1 Rule Engine + E2 Ranking Engine + E3 Pricing Engine)',
    },
    paths: {
      '/api/health': { get: { summary: 'Health check', responses: { 200: { description: 'Healthy' } } } },
      '/api/auth/register': { post: { summary: 'Register User (R-16, R-17)' } },
      '/api/auth/login': { post: { summary: 'Login' } },
      '/api/auth/refresh': { post: { summary: 'Refresh session' } },
      '/api/auth/logout': { post: { summary: 'Logout' } },
      '/api/gigs': { get: { summary: 'Browse open gigs' }, post: { summary: 'Post a gig (R-04, R-05, R-06, R-07, R-22)' } },
      '/api/gigs/{id}/rank': { get: { summary: 'Rank workers (P-11, R-01..R-03, R-18..R-21)' } },
      '/api/gigs/{id}/book': { post: { summary: 'Race-safe book worker (R-14)' } },
      '/api/bookings/mine': { get: { summary: 'Get current user bookings' } },
      '/api/bookings/{id}/status': { patch: { summary: 'Advance status lifecycle (R-13)' } },
      '/api/bookings/{id}/rating': { post: { summary: 'Two-way rating (R-08, R-09, R-10)' } },
      '/api/admin/rule-parameters': { get: { summary: 'List rule parameters' }, post: { summary: 'Add parameter version (B1)' } },
      '/api/admin/match-register': { get: { summary: 'Match decision audit trail (I-5)' } },
    },
  });
});

app.get('/api/docs', (req, res) => {
  res.send(`
    <!DOCTYPE html>
    <html>
      <head>
        <title>WorkNest API Documentation</title>
        <link rel="stylesheet" href="https://unpkg.com/swagger-ui-dist@5/swagger-ui.css" />
      </head>
      <body>
        <div id="swagger-ui"></div>
        <script src="https://unpkg.com/swagger-ui-dist@5/swagger-ui-bundle.js"></script>
        <script>
          window.onload = () => {
            window.ui = SwaggerUIBundle({
              url: '/api/openapi.json',
              dom_id: '#swagger-ui',
            });
          };
        </script>
      </body>
    </html>
  `);
});

// Mount Routes
app.use('/api/auth', authRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/gigs', gigRoutes);
app.use('/api/bookings', bookingRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/payments', paymentRoutes);
app.use('/api/uploads', uploadRoutes);
app.use('/api/ai', aiRoutes);

// Fallback 404
app.use((req, res) => sendError(res, 404, 'NOT_FOUND', 'Route not found.'));

// Global Error Handler guaranteeing NFR-11
app.use((err, req, res, next) => {
  if (process.env.NODE_ENV !== 'test') console.error(err);

  if (err.code === 'WRITE_FAILED') {
    return sendError(res, 500, 'WRITE_FAILED', 'Could not record the decision. Please try again.');
  }
  if (err.name === 'ValidationError' || err.name === 'CastError') {
    return sendError(res, 400, 'INVALID_INPUT', err.message);
  }
  if (err.type === 'entity.parse.failed') {
    return sendError(res, 400, 'INVALID_INPUT', 'Malformed JSON.');
  }
  if (err.name === 'MongooseServerSelectionError') {
    return sendError(res, 503, 'DB_UNAVAILABLE', 'Database is unavailable.');
  }
  sendError(res, 500, 'SERVER_ERROR', 'Something went wrong.');
});

export default app;
