import type { FulfillmentStatus } from './fulfillment-status';
import type { OrderItem } from './order-item';
import type { OrderStatusHistory } from './order-status-history';

export interface Order {
  id: number;
  status: 'pending' | 'paid' | 'payment_failed';
  paymentStatus: 'pending' | 'paid' | 'failed';
  fulfillmentStatus: FulfillmentStatus;
  totalAmount: number;
  createdAt: string;
  history: OrderStatusHistory[];
  items: OrderItem[];
}
