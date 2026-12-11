import cors from 'cors';
import express from 'express';
import { loadServerEnv, normalizeOrigin } from './config/env.js';
import { cakesRouter } from './routes/cakes.js';
import { healthRouter } from './routes/health.js';
import { ordersRouter } from './routes/orders.js';

function isAllowedConfiguredOrigin(origin, allowedOrigins) {
  const normalizedOrigin = normalizeOrigin(origin);

  return allowedOrigins.some((allowedOrigin) => {
    const normalizedAllowedOrigin = normalizeOrigin(allowedOrigin);
    if (normalizedAllowedOrigin === normalizedOrigin) return true;

    if (normalizedAllowedOrigin.startsWith('*.')) {
      try {
        const wildcardHost = normalizedAllowedOrigin.slice(2);
        const requestHost = new URL(normalizedOrigin).host.toLowerCase();
        return requestHost === wildcardHost || requestHost.endsWith(`.${wildcardHost}`);
      } catch {
        return false;
      }
    }

    return false;
  });
}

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

  app.set('trust proxy', 1);

  app.use(
    cors((req, callback) => {
      const origin = req.headers.origin;
      const isAllowed =
        !origin ||
        isSameOriginRequest(req, origin) ||
        isAllowedConfiguredOrigin(origin, env.allowedOrigins);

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
  app.use('/api/orders', ordersRouter);

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: 'API route not found' });
  });

  app.use((err, _req, res, _next) => {
    if (err.message === 'Origin not allowed by CORS policy') {
      res.status(403).json({ error: 'Cross-origin request blocked' });
      return;
    }

    console.error('[API Error]', err);
    res.status(500).json({ error: 'An unexpected server error occurred' });
  });

  return app;
}
