import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import pg from 'pg';
import { env } from '../config/env.js';
import { logger } from '../utils/logger.js';

const { Client } = pg;
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function runSeed() {
  logger.info('Starting database seeding...');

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

    const seedSql = fs.readFileSync(path.join(__dirname, '03_seed.sql'), 'utf-8');
    logger.info('Executing 03_seed.sql...');
    await client.query(seedSql);
    logger.info('Database seeded with 11 service categories, demo admin, providers, and bookings successfully!');
  } catch (err) {
    logger.error('Seeding failed:', err.message);
    process.exit(1);
  } finally {
    await client.end();
  }
}

runSeed();
