import 'dotenv/config';

function parseOrigins(rawOrigins, appUrl) {
  const defaults = ['http://localhost:3000', 'http://localhost:5173'];
  const configured = (rawOrigins ?? '')
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  if (appUrl && appUrl.trim()) {
    configured.push(appUrl.trim().replace(/\/$/, ''));
  }

  return Array.from(new Set([...defaults, ...configured]));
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
