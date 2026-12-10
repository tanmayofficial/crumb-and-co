import { drizzle } from 'drizzle-orm/node-postgres';
import { Pool } from 'pg';
import * as schema from './schema.js';

function stripOuterQuotes(value) {
  const trimmed = (value ?? '').trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function safeDecode(value) {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function parseDatabaseUrl(rawUrl) {
  const cleaned = stripOuterQuotes(rawUrl);
  const schemeIdx = cleaned.indexOf('://');
  if (schemeIdx === -1) {
    return null;
  }

  const rest = cleaned.slice(schemeIdx + 3);
  const atIdx = rest.lastIndexOf('@');
  if (atIdx === -1) {
    return null;
  }

  const userInfo = rest.slice(0, atIdx);
  const hostAndPath = rest.slice(atIdx + 1);

  const colonIdx = userInfo.indexOf(':');
  const rawUser = colonIdx === -1 ? userInfo : userInfo.slice(0, colonIdx);
  const rawPassword = colonIdx === -1 ? '' : userInfo.slice(colonIdx + 1);

  const slashIdx = hostAndPath.indexOf('/');
  const hostPort = slashIdx === -1 ? hostAndPath : hostAndPath.slice(0, slashIdx);
  const pathAndQuery = slashIdx === -1 ? '' : hostAndPath.slice(slashIdx + 1);
  const queryIdx = pathAndQuery.indexOf('?');
  const database = (queryIdx === -1 ? pathAndQuery : pathAndQuery.slice(0, queryIdx)) || 'postgres';

  const portColonIdx = hostPort.lastIndexOf(':');
  const host = portColonIdx === -1 ? hostPort : hostPort.slice(0, portColonIdx);
  const port = portColonIdx === -1 ? 5432 : Number.parseInt(hostPort.slice(portColonIdx + 1), 10);

  if (!host || !rawUser) {
    return null;
  }

  return {
    host,
    port: Number.isInteger(port) ? port : 5432,
    user: safeDecode(rawUser),
    password: safeDecode(rawPassword),
    database: safeDecode(database),
  };
}

function isPlaceholderPassword(password) {
  return /^\[.*PASSWORD.*\]$/i.test((password ?? '').trim());
}

export function resolvePoolConfig({ preferAdmin = false } = {}) {
  const rawDatabaseUrl = stripOuterQuotes(process.env.DATABASE_URL);
  const sqlHost = stripOuterQuotes(process.env.SQL_HOST);

  if (rawDatabaseUrl) {
    const parsed = parseDatabaseUrl(rawDatabaseUrl);
    if (parsed && !isPlaceholderPassword(parsed.password)) {
      const isLocalDb = /^(localhost|127\.0\.0\.1)$/i.test(parsed.host);
      return {
        mode: isLocalDb ? 'DATABASE_URL (local)' : 'DATABASE_URL (remote TLS)',
        config: {
          host: parsed.host,
          port: parsed.port,
          user: parsed.user,
          password: parsed.password,
          database: parsed.database,
          ...(process.env.SQL_SSL === 'false' || isLocalDb
            ? {}
            : { ssl: { rejectUnauthorized: false } }),
          max: preferAdmin ? 4 : 10,
          idleTimeoutMillis: 30000,
          connectionTimeoutMillis: 15000,
        },
      };
    }

    if (parsed && isPlaceholderPassword(parsed.password)) {
      console.warn(
        'DATABASE_URL still contains a placeholder password; falling back to SQL_* if configured.'
      );
    } else {
      console.warn(
        'DATABASE_URL could not be parsed cleanly; falling back to SQL_* if configured.'
      );
    }
  }

  if (sqlHost) {
    const isUnixSocket = sqlHost.startsWith('/');
    const parsedPort = process.env.SQL_PORT
      ? Number.parseInt(stripOuterQuotes(process.env.SQL_PORT), 10)
      : undefined;
    const sslEnabled = stripOuterQuotes(process.env.SQL_SSL) === 'true';

    const user = preferAdmin
      ? stripOuterQuotes(process.env.SQL_ADMIN_USER) || stripOuterQuotes(process.env.SQL_USER)
      : stripOuterQuotes(process.env.SQL_USER);
    const password = preferAdmin
      ? stripOuterQuotes(process.env.SQL_ADMIN_PASSWORD) ||
        stripOuterQuotes(process.env.SQL_PASSWORD)
      : stripOuterQuotes(process.env.SQL_PASSWORD);

    return {
      mode: isUnixSocket ? 'SQL_HOST (Cloud SQL Unix socket)' : 'SQL_HOST (TCP)',
      config: {
        host: sqlHost,
        // Cloud SQL Unix sockets always listen on .s.PGSQL.5432 without TLS,
        // even if SQL_PORT, PGPORT, or SQL_SSL are set for external databases.
        ...(isUnixSocket
          ? { port: 5432 }
          : {
              ...(Number.isInteger(parsedPort) ? { port: parsedPort } : {}),
              ...(sslEnabled ? { ssl: { rejectUnauthorized: false } } : {}),
            }),
        user,
        password,
        database: stripOuterQuotes(process.env.SQL_DB_NAME),
        max: preferAdmin ? 4 : 10,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 15000,
      },
    };
  }

  return {
    mode: 'unconfigured',
    config: {
      max: preferAdmin ? 4 : 10,
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 15000,
    },
  };
}

export function getDbConnectionMode() {
  return resolvePoolConfig().mode;
}

export function createPool() {
  if (!globalThis._postgresPool) {
    const { mode, config } = resolvePoolConfig();
    console.log(
      `[db] Pool initialized via ${mode} (host=${config.host ?? 'unset'}, port=${config.port ?? 'default'}, user=${config.user ?? 'unset'}, db=${config.database ?? 'unset'})`
    );

    globalThis._postgresPool = new Pool(config);

    globalThis._postgresPool.on('error', (err) => {
      console.error('Unexpected error on idle SQL pool client:', err);
    });
  }
  return globalThis._postgresPool;
}

const pool = createPool();
export const db = drizzle(pool, { schema });
