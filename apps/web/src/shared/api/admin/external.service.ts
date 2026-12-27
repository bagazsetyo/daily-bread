import type { OrderSyncSetting } from '../../types';
import { api } from '../../utils/api';

export const adminExternalService = {
  getOrderSync: () => api.get<OrderSyncSetting>('/api/admin/external/order-sync'),

  setOrderSync: (enabled: boolean) => api.put<OrderSyncSetting>('/api/admin/external/order-sync', { enabled }),
};
