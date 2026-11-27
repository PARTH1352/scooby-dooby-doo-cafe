const fs = require('fs');
const path = require('path');
const { Pool } = require('pg');
const logger = require('../utils/logger');

const hasDatabaseUrl = Boolean(process.env.DATABASE_URL && process.env.DATABASE_URL.trim());
const isProduction = process.env.NODE_ENV === 'production' || Boolean(process.env.VERCEL);

if (!hasDatabaseUrl && isProduction) {
  throw new Error(
    'DATABASE_URL environment variable is required in production. Connect Supabase PostgreSQL.'
  );
}

let pgPool = null;
let sqliteDb = null;
let initPromise = null;

if (hasDatabaseUrl) {
  const connectionString = process.env.DATABASE_URL.trim();
  const isLocalPg =
    connectionString.includes('localhost') || connectionString.includes('127.0.0.1');

  pgPool = new Pool({
    connectionString,
    max: 5,
    idleTimeoutMillis: 10000,
    connectionTimeoutMillis: 10000,
    ssl: isLocalPg ? false : { rejectUnauthorized: false }
  });
} else {
  // Local-only SQLite fallback when DATABASE_URL is not configured in development
  const { DatabaseSync } = require('node:sqlite');
  const resolvedDbPath = process.env.DB_PATH
    ? path.resolve(__dirname, '..', process.env.DB_PATH)
    : path.join(__dirname, 'scooby_cafe.db');

  const dbDir = path.dirname(resolvedDbPath);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  sqliteDb = new DatabaseSync(resolvedDbPath);
  sqliteDb.exec('PRAGMA foreign_keys = ON;');
  sqliteDb.exec('PRAGMA journal_mode = WAL;');
}

/**
 * Translates PostgreSQL-style ($1, $2) queries to SQLite (?) for local dev fallback.
 */
function runSqliteQuery(sql, params = []) {
  const mappedParams = [];
  const sqliteSql = sql
    .replace(/\$(\d+)/g, (_, idx) => {
      const val = params[Number(idx) - 1];
      mappedParams.push(typeof val === 'boolean' ? (val ? 1 : 0) : val);
      return '?';
    })
    .replace(/\bNOW\(\)/gi, 'CURRENT_TIMESTAMP');

  const normalized = sqliteSql.trim().toUpperCase();
  const stmt = sqliteDb.prepare(sqliteSql);

  if (normalized.startsWith('SELECT') || /\bRETURNING\b/i.test(sqliteSql)) {
    const rows = stmt.all(...mappedParams);
    return { rows, rowCount: rows.length };
  }

  const info = stmt.run(...mappedParams);
  return { rows: [], rowCount: info.changes, lastInsertRowid: info.lastInsertRowid };
}

async function query(sql, params = []) {
  await ensureInitialized();
  if (pgPool) {
    return pgPool.query(sql, params);
  }
  return runSqliteQuery(sql, params);
}

async function withTransaction(workFn) {
  await ensureInitialized();

  if (pgPool) {
    const client = await pgPool.connect();
    try {
      await client.query('BEGIN');
      const txDb = {
        query: (sql, params = []) => client.query(sql, params)
      };
      const result = await workFn(txDb);
      await client.query('COMMIT');
      return result;
    } catch (err) {
      await client.query('ROLLBACK');
      throw err;
    } finally {
      client.release();
    }
  }

  sqliteDb.exec('BEGIN');
  try {
    const txDb = {
      query: async (sql, params = []) => runSqliteQuery(sql, params)
    };
    const result = await workFn(txDb);
    sqliteDb.exec('COMMIT');
    return result;
  } catch (err) {
    sqliteDb.exec('ROLLBACK');
    throw err;
  }
}

async function ensureInitialized() {
  if (initPromise) return initPromise;

  initPromise = (async () => {
    if (pgPool) {
      const schemaPath = path.join(__dirname, 'schema.postgres.sql');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      await pgPool.query(schemaSql);
      logger.info('DATABASE', 'Supabase PostgreSQL connected and schema verified');
    } else {
      const schemaPath = path.join(__dirname, 'schema.sql');
      const schemaSql = fs.readFileSync(schemaPath, 'utf8');
      sqliteDb.exec(schemaSql);
      logger.info('DATABASE', 'Local SQLite fallback connected (set DATABASE_URL for Supabase PostgreSQL)');
    }
  })().catch((err) => {
    initPromise = null;
    logger.error('DATABASE', `Database initialization error: ${err.message}`);
    throw err;
  });

  return initPromise;
}

module.exports = {
  isPostgres: Boolean(pgPool),
  query,
  withTransaction,
  ensureInitialized
};
