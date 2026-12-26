import crypto from 'node:crypto';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config();

const optionalBool = z
  .string()
  .optional()
  .transform((v) => v === 'true');

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().positive().default(5001),
  MONGODB_URI: z.string().min(1).default('mongodb://127.0.0.1:27017/arabeiq_restaurant'),
  JWT_SECRET: z.string().optional(),
  JWT_EXPIRES_IN: z.string().default('7d'),
  COOKIE_NAME: z.string().min(1).default('arabeiq_session'),
  COOKIE_SECURE: optionalBool,
  COOKIE_SAME_SITE: z.enum(['lax', 'strict', 'none']).default('lax'),
  BCRYPT_ROUNDS: z.coerce.number().int().min(4).max(15).default(12),
  CORS_ORIGINS: z
    .string()
    .default('http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173'),
  PAYMENT_MODE: z.enum(['demo', 'live']).default('demo'),
  ALLOW_DEMO_SEED: optionalBool,
  SEED_ADMIN_EMAIL: z.string().email().optional().or(z.literal('')),
  SEED_ADMIN_PASSWORD: z.string().min(12).optional().or(z.literal('')),
  SEED_CUSTOMER_EMAIL: z.string().email().optional().or(z.literal('')),
  SEED_CUSTOMER_PASSWORD: z.string().min(12).optional().or(z.literal('')),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('Invalid environment configuration:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

const raw = parsed.data;
const isProd = raw.NODE_ENV === 'production';

// Never ship or fall back to a hardcoded JWT secret in production/staging
if (isProd) {
  if (!raw.JWT_SECRET || raw.JWT_SECRET.trim().length < 32) {
    throw new Error('JWT_SECRET must be set to at least 32 random characters when NODE_ENV=production.');
  }
  if (/change|replace|dev-only|example|secret/i.test(raw.JWT_SECRET)) {
    throw new Error('JWT_SECRET contains an insecure placeholder value. Provide a cryptographically random secret.');
  }
  if (raw.MONGODB_URI.includes('127.0.0.1') || raw.MONGODB_URI.includes('localhost')) {
    console.warn('Warning: MONGODB_URI points to localhost in production mode.');
  }
}

// In dev/test only, generate an ephemeral per-process secret if unset (no static secret in source)
const resolvedJwtSecret =
  raw.JWT_SECRET && raw.JWT_SECRET.trim().length >= 16
    ? raw.JWT_SECRET.trim()
    : crypto.randomBytes(48).toString('hex');

const cookieSameSite = isProd && raw.COOKIE_SAME_SITE === 'lax' ? 'none' : raw.COOKIE_SAME_SITE;
const cookieSecure = isProd || cookieSameSite === 'none' ? true : raw.COOKIE_SECURE;

export const env = {
  ...raw,
  JWT_SECRET: resolvedJwtSecret,
  isProd,
  isTest: raw.NODE_ENV === 'test',
  cookieSecure,
  cookieSameSite,
  corsOrigins: raw.CORS_ORIGINS.split(',')
    .map((s) => s.trim())
    .filter(Boolean),
};
