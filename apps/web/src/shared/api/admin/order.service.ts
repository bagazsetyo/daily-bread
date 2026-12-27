import type { AdminOrder, AdminOrderDetail, FulfillmentStatus, OrderStatusResponse } from '../../types';
import { api } from '../../utils/api';

export const adminOrderService = {
  getAll: () => api.get<AdminOrder[]>('/api/admin/orders'),

  getById: (id: number) => api.get<AdminOrderDetail>(`/api/admin/orders/${id}`),

  updateStatus: (id: number, status: FulfillmentStatus) =>
    api.patch<OrderStatusResponse>(`/api/admin/orders/${id}/status`, { status }),
};
