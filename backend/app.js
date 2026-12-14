import cors from 'cors';
import express from 'express';
import { loadServerEnv } from './config/env.js';
import { cakesRouter } from './routes/cakes.js';
import { healthRouter } from './routes/health.js';
import { ordersRouter } from './routes/orders.js';

function isSameOriginRequest(req, origin) {
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    const forwardedHost = String(req.headers['x-forwarded-host'] ?? '')
      .split(',')[0]
      .trim()
      .toLowerCase();
    const directHost = String(req.headers.host ?? '').trim().toLowerCase();
    return (
      (forwardedHost && originHost === forwardedHost) ||
      (directHost && originHost === directHost)
    );
  } catch {
    return false;
  }
}

export function createApiApp() {
  const app = express();
  const env = loadServerEnv();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  // Baseline security headers (iframe-safe for preview environments)
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()');
    next();
  });

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const normalizedOrigin = origin ? origin.trim().replace(/\/+$/, '').toLowerCase() : '';
      const isAllowed =
        !origin ||
        isSameOriginRequest(req, origin) ||
        env.allowedOrigins.includes(normalizedOrigin);

      if (isAllowed) {
        callback(null, {
          origin: true,
          methods: ['GET', 'POST', 'PATCH', 'OPTIONS'],
          allowedHeaders: ['Content-Type', 'Authorization'],
        });
        return;
      }

      callback(new Error('Origin not allowed by CORS policy'));
    })
  );

  app.use(express.json({ limit: '100kb' }));

  app.use('/api/health', healthRouter);
  app.use('/api/cakes', cakesRouter);
  app.use(
    '/api/orders',
    (_req, res, next) => {
      res.setHeader('Cache-Control', 'no-store');
      next();
    },
    ordersRouter
  );

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  app.use((err, _req, res, _next) => {
    if (err.message === 'Origin not allowed by CORS policy') {
      res.status(403).json({ error: 'Cross-origin request blocked' });
      return;
    }

    if (err.type === 'entity.parse.failed' || (err instanceof SyntaxError && err.status === 400)) {
      res.status(400).json({ error: 'Invalid JSON request body.' });
      return;
    }

    if (err.type === 'entity.too.large') {
      res.status(413).json({ error: 'Request payload is too large.' });
      return;
    }

    console.error('[API Error]', err);
    res.status(500).json({ error: 'An unexpected server error occurred' });
  });

  return app;
}
