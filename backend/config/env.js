import 'dotenv/config';

export function normalizeOrigin(rawOrigin) {
  const trimmed = String(rawOrigin ?? '').trim();
  if (!trimmed) return '';
  if (trimmed.startsWith('*.')) return trimmed.toLowerCase();

  try {
    const url = new URL(trimmed);
    return `${url.protocol}//${url.host}`.toLowerCase();
  } catch {
    return trimmed.replace(/\/$/, '').toLowerCase();
  }
}

function parseOrigins(rawOrigins, appUrl) {
  const defaults = [
    'http://localhost:3000',
    'http://localhost:5173',
    'https://crumb-and-co-frontend.vercel.app',
  ];
  const configured = (rawOrigins ?? '')
    .split(',')
    .map(normalizeOrigin)
    .filter(Boolean);

  if (appUrl) {
    configured.push(normalizeOrigin(appUrl));
  }

  return Array.from(
    new Set([...defaults, ...configured].map(normalizeOrigin).filter(Boolean))
  );
}

export function loadServerEnv() {
  const port = Number.parseInt(process.env.PORT ?? '3000', 10);
  const apiPort = Number.parseInt(process.env.API_PORT ?? '4000', 10);

  return {
    nodeEnv: process.env.NODE_ENV ?? 'development',
    port: Number.isNaN(port) ? 3000 : port,
    apiPort: Number.isNaN(apiPort) ? 4000 : apiPort,
    allowedOrigins: parseOrigins(process.env.CLIENT_ORIGIN, process.env.APP_URL),
  };
}
