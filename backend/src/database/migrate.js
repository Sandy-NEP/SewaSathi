import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const { Client } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runMigrations() {
  logger.info('Starting database migration...');

  const clientConfig = env.DATABASE_URL
    ? { connectionString: env.DATABASE_URL, ssl: env.DATABASE_URL.includes('supabase') ? { rejectUnauthorized: false } : false }
    : {
        host: env.PGHOST,
        port: env.PGPORT,
        database: env.PGDATABASE,
        user: env.PGUSER,
        password: env.PGPASSWORD,
        ssl: false,
      };

  const client = new Client(clientConfig);

  try {
    await client.connect();
    logger.info('Connected to PostgreSQL successfully.');

    // 1. Run Schema SQL
    const schemaSql = fs.readFileSync(path.join(__dirname, '01_schema.sql'), 'utf-8');
    logger.info('Executing 01_schema.sql...');
    await client.query(schemaSql);
    logger.info('Schema migration completed successfully.');

    // 2. Run Triggers SQL
    const triggersSql = fs.readFileSync(path.join(__dirname, '02_triggers.sql'), 'utf-8');
    logger.info('Executing 02_triggers.sql...');
    await client.query(triggersSql);
    logger.info('Triggers and functions migration completed successfully.');

    // 3. Run Supabase RLS SQL
    if (fs.existsSync(path.join(__dirname, '04_rls.sql'))) {
      const rlsSql = fs.readFileSync(path.join(__dirname, '04_rls.sql'), 'utf-8');
      logger.info('Executing 04_rls.sql (Supabase RLS & Anon Policies)...');
      await client.query(rlsSql);
      logger.info('RLS policies applied successfully.');
    }

    logger.info('All database migrations applied successfully!');
  } catch (err) {
    logger.error('Migration failed:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runMigrations();
