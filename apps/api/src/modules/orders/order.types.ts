import type { RowDataPacket } from 'mysql2';
import type { fulfillmentStatuses } from './order.constants.js';

export type FulfillmentStatus = (typeof fulfillmentStatuses)[number];

export interface OrderRow extends RowDataPacket {
  id: number;
  customer_name: string;
  customer_email: string;
  status: string;
  /** Null when the order has no payment row. */
  payment_status: string | null;
  fulfillment_status: FulfillmentStatus;
  total_amount: string;
  created_at: Date;
}

export interface OrderItemRow extends RowDataPacket {
  product_id: number;
  product_name: string;
  unit_price: string;
  quantity: number;
  subtotal: string;
}

export interface OrderHistoryRow extends RowDataPacket {
  status: FulfillmentStatus;
  note: string | null;
  created_at: Date;
}

export interface ExportOrderRow extends OrderRow {
  updated_at: Date;
}

export interface ExportOrderItemRow extends OrderItemRow {
  order_id: number;
}

export interface NewOrder {
  customerName: string;
  customerEmail: string;
  totalAmount: number;
}

export interface OrderItem {
  productId: number;
  name: string;
  unitPrice: number;
  quantity: number;
  subtotal: number;
}

export interface OrderHistory {
  status: FulfillmentStatus;
  note: string | null;
  createdAt: Date;
}

export interface Order {
  id: number;
  status: string;
  fulfillmentStatus: FulfillmentStatus;
  paymentStatus: string;
  totalAmount: number;
  createdAt: Date;
  history: OrderHistory[];
  items: OrderItem[];
}

export interface AdminOrder {
  id: number;
  customerName: string;
  customerEmail: string;
  status: string;
  paymentStatus: string;
  fulfillmentStatus: FulfillmentStatus;
  totalAmount: number;
  createdAt: Date;
}

/** One spreadsheet row. The customer's email is left out on purpose: sheets are easily shared. */
export interface ExportOrder {
  id: number;
  customerName: string;
  items: { name: string; quantity: number }[];
  totalAmount: number;
  paymentStatus: string;
  fulfillmentStatus: FulfillmentStatus;
  createdAt: Date;
  updatedAt: Date;
  /** The customer's order status page. */
  url: string;
}

export interface AdminOrderDetail extends AdminOrder {
  history: OrderHistory[];
}
