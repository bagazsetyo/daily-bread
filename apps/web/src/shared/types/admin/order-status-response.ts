import type { FulfillmentStatus } from '../order/fulfillment-status';

export interface OrderStatusResponse {
  id: number;
  fulfillmentStatus: FulfillmentStatus;
}
