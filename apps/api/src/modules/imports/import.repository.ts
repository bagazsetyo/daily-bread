import type { ResultSetHeader } from 'mysql2';
import type { Connection } from 'mysql2/promise';
import { database } from '../../database/pool.js';
import type { ImportLogRow } from './import.types.js';

const columns = 'id, source_file, imported_count, status, message, created_at';

export const importRepository = {
  async findLatest(): Promise<ImportLogRow[]> {
    const [rows] = await database.query<ImportLogRow[]>(`SELECT ${columns} FROM import_logs ORDER BY id DESC LIMIT 100`);
    return rows;
  },

  async findLastSuccess(): Promise<ImportLogRow | undefined> {
    const [rows] = await database.query<ImportLogRow[]>(
      `SELECT ${columns} FROM import_logs WHERE status = 'success' ORDER BY id DESC LIMIT 1`,
    );
    return rows[0];
  },

  async logSuccess(connection: Connection, sourceFile: string | null, importedCount: number): Promise<number> {
    const [result] = await connection.query<ResultSetHeader>(
      "INSERT INTO import_logs (source_file, imported_count, status) VALUES (?, ?, 'success')",
      [sourceFile, importedCount],
    );
    return result.insertId;
  },

  /** Runs outside the import transaction, so the log survives the rollback. */
  async logFailure(sourceFile: string | null, message: string): Promise<void> {
    await database.execute(
      "INSERT INTO import_logs (source_file, imported_count, status, message) VALUES (?, 0, 'failed', ?)",
      [sourceFile, message],
    );
  },
};
