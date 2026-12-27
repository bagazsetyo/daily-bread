import { database } from '../../database/pool.js';
import type { CountRow } from './dashboard.types.js';

export const dashboardRepository = {
  async countProducts(): Promise<number> {
    const [rows] = await database.query<CountRow[]>('SELECT COUNT(*) AS total FROM products');
    return rows[0].total;
  },

  async countOrders(): Promise<number> {
    const [rows] = await database.query<CountRow[]>('SELECT COUNT(*) AS total FROM orders');
    return rows[0].total;
  },
};
