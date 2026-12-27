import type { AdminOverview } from '../../types';
import { api } from '../../utils/api';

export const adminDashboardService = {
  getOverview: () => api.get<AdminOverview>('/api/admin/overview'),
};
