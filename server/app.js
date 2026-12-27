import mongoose from 'mongoose';
import express from 'express';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import path from 'path';
import { fileURLToPath } from 'url';

// Import Custom Route Modules
import authRoutes from './routes/authRoutes.js';
import userRoutes from './routes/userRoutes.js';
import productRoutes from './routes/productRoutes.js';
import wishlistRoutes from './routes/wishlistRoutes.js';
import chatRoutes from './routes/chatRoutes.js';
import reviewRoutes from './routes/reviewRoutes.js';
import notificationRoutes from './routes/notificationRoutes.js';

// Import Custom Middlewares
import errorMiddleware from './middleware/errorMiddleware.js';

// Setup file paths for ES Modules
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// CORS Middleware Configuration
// Allow one or more client origins via `CLIENT_URL` or `CLIENT_URLS` env vars.
// Default to common dev ports (5173 and 5174) so hot-reloaded Vite servers work.
const configuredClientUrls = (process.env.CLIENT_URLS || process.env.CLIENT_URL || 'http://localhost:5173,http://localhost:5174')
  .split(',')
  .map((u) => u.trim())
  .filter(Boolean);

const clientUrls = Array.from(
  new Set(
    configuredClientUrls.flatMap((url) => {
      const normalizedUrl = url.replace(/\/$/, '');
      return [
        normalizedUrl,
        normalizedUrl.replace('localhost', '127.0.0.1'),
        normalizedUrl.replace('127.0.0.1', 'localhost'),
      ];
    })
  )
);

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow non-browser tools (no origin) and requests from allowed client URLs
      if (!origin) return callback(null, true);
      if (clientUrls.includes(origin)) return callback(null, true);
      return callback(new Error('CORS policy: origin not allowed'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    optionsSuccessStatus: 204,
  })
);

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Cookie Parser
app.use(cookieParser());

// Static uploads folder configuration
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Base Health Check Route
app.get('/api/health', (req, res) => {
  const ready = mongoose.connection.readyState === 1;
  res.status(ready ? 200 : 503).json({
    success: ready,
    status: ready ? 'UP' : 'DOWN',
    timestamp: new Date()
  });
});

app.use('/api', (req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ success: false, message: 'Database temporarily unavailable' });
  }
  next();
});

// REST Endpoint Routing Setup
app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/products', productRoutes);
app.use('/api/wishlist', wishlistRoutes);
app.use('/api/chat', chatRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/notifications', notificationRoutes);

// Serve the Vite build and allow direct navigation to React routes.
if (process.env.NODE_ENV === 'production') {
  const dist = path.join(__dirname, '../client/dist');
  app.use(express.static(dist));
  app.get(/^(?!\/(api|uploads|socket\.io)(\/|$)).*/, (req, res) => {
    res.sendFile(path.join(dist, 'index.html'));
  });
}

// Catch-all Route for Undefined Enpoints (404)
app.use((req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  error.statusCode = 404;
  next(error);
});

// Global Central Error Handler Middleware (must be registered last)
app.use(errorMiddleware);

export default app;
