import { createClient } from '@supabase/supabase-js';
import pg from 'pg';
import { env } from './env.js';
import { logger } from '../utils/logger.js';

const { Pool } = pg;

let pool = null;
let supabaseClient = null;

// Initialize Supabase Client using the ANON key from .env
export const getSupabase = () => {
  if (!supabaseClient) {
    if (!env.SUPABASE_URL || !env.SUPABASE_ANON_KEY) {
      throw new Error('SUPABASE_URL and SUPABASE_ANON_KEY must be defined in environment configuration.');
    }
    supabaseClient = createClient(env.SUPABASE_URL, env.SUPABASE_ANON_KEY, {
      auth: {
        persistSession: false,
        autoRefreshToken: false,
      },
    });
  }
  return supabaseClient;
};

// Initialize connection
export const initDb = async () => {
  // If a PostgreSQL connection string is provided, initialize pg pool as well
  if (env.DATABASE_URL) {
    try {
      pool = new Pool({
        connectionString: env.DATABASE_URL,
        ssl: env.DATABASE_URL.includes('supabase') ? { rejectUnauthorized: false } : false,
        max: 20,
        idleTimeoutMillis: 30000,
        connectionTimeoutMillis: 5000,
      });

      const client = await pool.connect();
      const res = await client.query('SELECT NOW()');
      client.release();
      logger.info('Connected to PostgreSQL / Supabase pool successfully at', res.rows[0].now);
    } catch (err) {
      logger.warn('Direct PostgreSQL pool connection not established, using Supabase REST API via anon key:', err.message);
    }
  }

  // Verify Supabase client with anon key
  try {
    const supabase = getSupabase();
    logger.info(`Initialized Supabase connection to: ${env.SUPABASE_URL}`);
  } catch (err) {
    logger.error('Failed to initialize Supabase client:', err.message);
  }

  return true;
};

// Database Query Runner (Supports both Supabase JS and direct PG query when available)
export const db = {
  isMock: () => false,
  getSupabase,
  getPool: () => pool,
  query: async (text, params = []) => {
    if (pool) {
      const start = Date.now();
      const res = await pool.query(text, params);
      const duration = Date.now() - start;
      logger.debug('Executed SQL query', { text, duration, rows: res.rowCount });
      return res;
    }
    return { rows: [], rowCount: 0 };
  },
};
