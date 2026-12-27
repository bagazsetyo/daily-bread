import type { RowDataPacket } from 'mysql2';

export type ImportStatus = 'success' | 'failed';

export interface ImportLogRow extends RowDataPacket {
  id: number;
  source_file: string | null;
  imported_count: number;
  status: ImportStatus;
  /** Why the import failed; null when it succeeded. */
  message: string | null;
  created_at: Date;
}

export interface ImportLog {
  id: number;
  sourceFile: string | null;
  importedCount: number;
  status: ImportStatus;
  message: string | null;
  createdAt: Date;
}

export interface ImportResult {
  importedCount: number;
  importId: number;
}
