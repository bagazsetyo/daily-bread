import type { RowDataPacket } from 'mysql2';
import type { FulfillmentStatus } from '../orders/order.types.js';

export type PaymentStatus = 'pending' | 'paid' | 'failed';

export interface PaymentRow extends RowDataPacket {
  status: PaymentStatus;
  gateway: string;
  midtrans_order_id: string | null;
  snap_token: string | null;
  redirect_url: string | null;
}

export interface PaymentAttemptRow extends RowDataPacket {
  order_id: number;
  attempt_id: number;
  /** The newest attempt; older ones may still send notifications. */
  current_midtrans_order_id: string | null;
  payment_status: PaymentStatus;
  fulfillment_status: FulfillmentStatus;
  total_amount: string;
}

export interface PaymentSession {
  redirectUrl: string;
}
