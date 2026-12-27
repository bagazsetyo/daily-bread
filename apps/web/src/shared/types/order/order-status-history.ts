import type { FulfillmentStatus } from './fulfillment-status';

export interface OrderStatusHistory {
  status: FulfillmentStatus;
  note: string | null;
  createdAt: string;
}
