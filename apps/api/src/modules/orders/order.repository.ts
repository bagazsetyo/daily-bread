import type { ResultSetHeader } from 'mysql2';
import type { Connection } from 'mysql2/promise';
import { database } from '../../database/pool.js';
import type { ExportOrderItemRow, ExportOrderRow, FulfillmentStatus, NewOrder, OrderHistoryRow, OrderItem, OrderItemRow, OrderRow } from './order.types.js';

const selectOrder = `SELECT o.id, o.customer_name, o.customer_email, o.status, p.status AS payment_status,
  o.fulfillment_status, o.total_amount, o.created_at
  FROM orders o LEFT JOIN payments p ON p.order_id = o.id`;

// Queries that can run inside a transaction take the connection to use.
export const orderRepository = {
  async findLatest(): Promise<OrderRow[]> {
    const [rows] = await database.query<OrderRow[]>(`${selectOrder} ORDER BY o.id DESC LIMIT 100`);
    return rows;
  },

  async findById(id: number): Promise<OrderRow | undefined> {
    const [rows] = await database.execute<OrderRow[]>(`${selectOrder} WHERE o.id = ?`, [id]);
    return rows[0];
  },

  async lockById(connection: Connection, id: number): Promise<OrderRow | undefined> {
    const [rows] = await connection.execute<OrderRow[]>(`${selectOrder} WHERE o.id = ? FOR UPDATE`, [id]);
    return rows[0];
  },

  async findItems(orderId: number): Promise<OrderItemRow[]> {
    const [rows] = await database.execute<OrderItemRow[]>(
      'SELECT product_id, product_name, unit_price, quantity, subtotal FROM order_items WHERE order_id = ? ORDER BY id',
      [orderId],
    );
    return rows;
  },

  async findUpdatedSince(days: number): Promise<ExportOrderRow[]> {
    const [rows] = await database.query<ExportOrderRow[]>(
      `SELECT o.id, o.customer_name, o.customer_email, o.status, p.status AS payment_status,
        o.fulfillment_status, o.total_amount, o.created_at, o.updated_at
       FROM orders o LEFT JOIN payments p ON p.order_id = o.id
       WHERE o.updated_at >= NOW() - INTERVAL ? DAY ORDER BY o.id`,
      [days],
    );
    return rows;
  },

  async findItemsByOrderIds(orderIds: number[]): Promise<ExportOrderItemRow[]> {
    if (orderIds.length === 0) return [];
    const [rows] = await database.query<ExportOrderItemRow[]>(
      `SELECT order_id, product_id, product_name, unit_price, quantity, subtotal
       FROM order_items WHERE order_id IN (?) ORDER BY id`,
      [orderIds],
    );
    return rows;
  },

  async findHistory(orderId: number): Promise<OrderHistoryRow[]> {
    const [rows] = await database.execute<OrderHistoryRow[]>(
      'SELECT status, note, created_at FROM order_status_history WHERE order_id = ? ORDER BY id',
      [orderId],
    );
    return rows;
  },

  async create(connection: Connection, order: NewOrder): Promise<number> {
    const [result] = await connection.execute<ResultSetHeader>(
      'INSERT INTO orders (customer_name, customer_email, status, total_amount) VALUES (?, ?, ?, ?)',
      [order.customerName, order.customerEmail, 'pending', order.totalAmount.toFixed(2)],
    );
    return result.insertId;
  },

  async addItem(connection: Connection, orderId: number, item: OrderItem): Promise<void> {
    await connection.execute(
      'INSERT INTO order_items (order_id, product_id, product_name, unit_price, quantity, subtotal) VALUES (?, ?, ?, ?, ?, ?)',
      [orderId, item.productId, item.name, item.unitPrice.toFixed(2), item.quantity, item.subtotal.toFixed(2)],
    );
  },

  async addHistory(connection: Connection, orderId: number, status: FulfillmentStatus, note: string): Promise<void> {
    await connection.execute(
      'INSERT INTO order_status_history (order_id, status, note) VALUES (?, ?, ?)',
      [orderId, status, note],
    );
  },

  async updateStatus(connection: Connection, id: number, status: string): Promise<void> {
    await connection.execute('UPDATE orders SET status = ? WHERE id = ?', [status, id]);
  },

  async updateFulfillmentStatus(connection: Connection, id: number, status: FulfillmentStatus): Promise<void> {
    await connection.execute('UPDATE orders SET fulfillment_status = ? WHERE id = ?', [status, id]);
  },
};
