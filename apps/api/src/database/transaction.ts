import type { Connection } from 'mysql2/promise';
import { database } from './pool.js';

/** Commits when `work` resolves, rolls back when it throws. */
export async function withTransaction<T>(work: (connection: Connection) => Promise<T>): Promise<T> {
  const connection = await database.getConnection();
  try {
    await connection.beginTransaction();
    const result = await work(connection);
    await connection.commit();
    return result;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
