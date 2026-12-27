import path from 'node:path';
import { z } from 'zod';

const flag = z.string().default('false').transform((value) => value === 'true');

const envSchema = z.object({
  PORT: z.coerce.number().int().positive().default(3001),
  WEB_ORIGIN: z.string().default('http://localhost:3000'),
  WEB_PUBLIC_URL: z.string().default('http://localhost:3000'),

  // Uploaded product photos. In Docker this is a volume.
  UPLOAD_DIR: z.string().min(1).default('uploads').transform((value) => path.resolve(value)),

  DB_HOST: z.string().default('localhost'),
  DB_PORT: z.coerce.number().int().positive().default(3306),
  DB_USER: z.string().default('daily_bread'),
  DB_PASSWORD: z.string().default('daily_bread_local'),
  DB_NAME: z.string().default('daily_bread'),
  DB_ALLOW_PUBLIC_KEY_RETRIEVAL: flag,

  ADMIN_USERNAME: z.string().min(1),
  ADMIN_PASSWORD: z.string().min(1),
  ADMIN_SESSION_SECRET: z.string().min(32),
  ADMIN_COOKIE_SECURE: flag,
  INTERNAL_API_KEY: z.string().min(24),

  // Optional: empty turns off the order sync to the spreadsheet.
  N8N_ORDERS_WEBHOOK_URL: z.string().trim().default(''),

  // Optional: without it the API still runs, only payments answer 503.
  MIDTRANS_SERVER_KEY: z.string().trim().default(''),
  MIDTRANS_IS_PRODUCTION: flag,
});

const result = envSchema.safeParse(process.env);
if (!result.success) {
  throw new Error(`Invalid environment configuration:\n${z.prettifyError(result.error)}`);
}

export const env = result.data;
