import { env } from '../../config/env.js';
import type { AdminOrder, OrderHistory, OrderHistoryRow, OrderItem, OrderItemRow, OrderRow } from './order.types.js';

export const orderPageUrl = (id: number): string => `${env.WEB_PUBLIC_URL.replace(/\/$/, '')}/orders/${id}`;

export const toOrderItem = (row: OrderItemRow): OrderItem => ({
  productId: row.product_id,
  name: row.product_name,
  unitPrice: Number(row.unit_price),
  quantity: row.quantity,
  subtotal: Number(row.subtotal),
});

export const toOrderHistory = (row: OrderHistoryRow): OrderHistory => ({
  status: row.status,
  note: row.note,
  createdAt: row.created_at,
});

export const toAdminOrder = (row: OrderRow): AdminOrder => ({
  id: row.id,
  customerName: row.customer_name,
  customerEmail: row.customer_email,
  status: row.status,
  paymentStatus: row.payment_status ?? 'pending',
  fulfillmentStatus: row.fulfillment_status,
  totalAmount: Number(row.total_amount),
  createdAt: row.created_at,
});
