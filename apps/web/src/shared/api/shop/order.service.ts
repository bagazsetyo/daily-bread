import type { CreateOrderRequest, Order, PaymentSession } from '../../types';
import { api } from '../../utils/api';

export const orderService = {
  getById: (id: number) => api.get<Order>(`/api/orders/${id}`),

  create: (model: CreateOrderRequest) => api.post<Order>('/api/orders', model),

  createPaymentSession: (id: number) => api.post<PaymentSession>(`/api/orders/${id}/payment/session`),
};
