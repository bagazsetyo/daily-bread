import { Router } from 'express';
import { database } from '../../database/pool.js';

export const healthRouter = Router();

healthRouter.get('/', async (_req, res) => {
  await database.query('SELECT 1');
  res.json({ status: 'healthy' });
});
