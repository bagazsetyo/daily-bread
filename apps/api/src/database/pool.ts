import mysql from 'mysql2/promise';
import { env } from '../config/env.js';

export const database = mysql.createPool({
  host: env.DB_HOST,
  port: env.DB_PORT,
  user: env.DB_USER,
  password: env.DB_PASSWORD,
  database: env.DB_NAME,
  allowPublicKeyRetrieval: env.DB_ALLOW_PUBLIC_KEY_RETRIEVAL,
  waitForConnections: true,
  connectionLimit: 10,
});
