import type { OrderStatusHistory } from '../order/order-status-history';
import type { AdminOrder } from './admin-order';

export interface AdminOrderDetail extends AdminOrder {
  history: OrderStatusHistory[];
}
