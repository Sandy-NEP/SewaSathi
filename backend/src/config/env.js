import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Load .env from backend root or project root
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

export const env = {
  NODE_ENV: process.env.NODE_ENV || 'development',
  PORT: parseInt(process.env.PORT || '5000', 10),
  CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
  
  // JWT Configuration
  JWT_SECRET: process.env.JWT_SECRET || 'super-secret-handypro-jwt-key-change-in-production-12345!',
  JWT_EXPIRES_IN: process.env.JWT_EXPIRES_IN || '24h',
  
  // PostgreSQL Database
  DATABASE_URL: process.env.DATABASE_URL || process.env.SUPABASE_DB_URL || '',
  PGHOST: process.env.PGHOST || 'localhost',
  PGPORT: parseInt(process.env.PGPORT || '5432', 10),
  PGDATABASE: process.env.PGDATABASE || 'postgres',
  PGUSER: process.env.PGUSER || 'postgres',
  PGPASSWORD: process.env.PGPASSWORD || '',
  
  // Supabase Configuration
  SUPABASE_URL: process.env.SUPABASE_URL || 'https://example-project.supabase.co',
  SUPABASE_ANON_KEY: process.env.SUPABASE_ANON_KEY || 'example-anon-key',
  SUPABASE_SERVICE_ROLE_KEY: process.env.SUPABASE_SERVICE_ROLE_KEY || '',
  
  // Storage Buckets
  STORAGE_BUCKETS: {
    PROFILE_IMAGES: process.env.BUCKET_PROFILE_IMAGES || 'images',
    BOOKING_ISSUES: process.env.BUCKET_BOOKING_ISSUES || 'images',
    PROVIDER_DOCUMENTS: process.env.BUCKET_PROVIDER_DOCUMENTS || 'images',
    SERVICE_IMAGES: process.env.BUCKET_SERVICE_IMAGES || 'images',
  },
  
  // Upload limits
  MAX_FILE_SIZE_MB: parseInt(process.env.MAX_FILE_SIZE_MB || '10', 10),
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'image/gif'],
  ALLOWED_DOC_TYPES: ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'],
};
