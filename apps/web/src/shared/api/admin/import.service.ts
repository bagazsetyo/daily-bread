import type { ImportHistory } from '../../types';
import { api } from '../../utils/api';

export const adminImportService = {
  getAll: () => api.get<ImportHistory[]>('/api/admin/imports'),
};
