import type { FulfillmentStatus } from '../order/fulfillment-status';

export interface AdminOrder {
  id: number;
  customerName: string;
  customerEmail: string;
  status: string;
  paymentStatus: string;
  fulfillmentStatus: FulfillmentStatus;
  totalAmount: number;
  createdAt: string;
}
