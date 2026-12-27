import type { ImportLog } from './import-log';

export interface ImportHistory extends ImportLog {
  status: 'success' | 'failed';
  message: string | null;
}
