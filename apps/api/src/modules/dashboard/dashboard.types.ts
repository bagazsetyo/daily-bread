import type { RowDataPacket } from 'mysql2';

export interface CountRow extends RowDataPacket {
  total: number;
}

export interface Overview {
  productCount: number;
  orderCount: number;
  lastSync: { id: number; sourceFile: string | null; importedCount: number; createdAt: Date } | null;
}
