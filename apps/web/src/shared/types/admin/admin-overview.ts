import type { ImportLog } from './import-log';

export interface AdminOverview {
  productCount: number;
  orderCount: number;
  lastSync: ImportLog | null;
}
