import type { Connection } from 'mysql2/promise';
import { database } from '../../database/pool.js';
import type { PaymentAttemptRow, PaymentRow, PaymentStatus } from './payment.types.js';

export const paymentRepository = {
  async findByOrderId(orderId: number): Promise<PaymentRow | undefined> {
    const [rows] = await database.execute<PaymentRow[]>(
      'SELECT status, gateway, midtrans_order_id, snap_token, redirect_url FROM payments WHERE order_id = ?',
      [orderId],
    );
    return rows[0];
  },

  async create(connection: Connection, orderId: number): Promise<void> {
    await connection.execute('INSERT INTO payments (order_id, status) VALUES (?, ?)', [orderId, 'pending']);
  },

  async startAttempt(connection: Connection, orderId: number, midtransOrderId: string): Promise<void> {
    await connection.execute(
      `UPDATE payments SET gateway = ?, status = ?, midtrans_order_id = ?, snap_token = NULL, redirect_url = NULL,
        transaction_id = NULL, paid_at = NULL WHERE order_id = ?`,
      ['midtrans', 'pending', midtransOrderId, orderId],
    );
    await connection.execute(
      'INSERT INTO payment_attempts (order_id, midtrans_order_id, status) VALUES (?, ?, ?)',
      [orderId, midtransOrderId, 'pending'],
    );
  },

  async saveSession(orderId: number, midtransOrderId: string, token: string, redirectUrl: string): Promise<void> {
    const values = [token, redirectUrl, orderId, midtransOrderId];
    await database.execute(
      'UPDATE payments SET snap_token = ?, redirect_url = ? WHERE order_id = ? AND midtrans_order_id = ?', values,
    );
    await database.execute(
      'UPDATE payment_attempts SET snap_token = ?, redirect_url = ? WHERE order_id = ? AND midtrans_order_id = ?', values,
    );
  },

  async lockAttempt(connection: Connection, midtransOrderId: string): Promise<PaymentAttemptRow | undefined> {
    const [rows] = await connection.execute<PaymentAttemptRow[]>(
      `SELECT p.order_id, p.status AS payment_status, p.midtrans_order_id AS current_midtrans_order_id,
        a.id AS attempt_id, o.fulfillment_status, o.total_amount
       FROM payment_attempts a JOIN payments p ON p.order_id = a.order_id
       JOIN orders o ON o.id = p.order_id WHERE a.midtrans_order_id = ? FOR UPDATE`,
      [midtransOrderId],
    );
    return rows[0];
  },

  async updateAttempt(connection: Connection, attemptId: number, status: PaymentStatus, transactionId: string): Promise<void> {
    await connection.execute(
      'UPDATE payment_attempts SET status = ?, transaction_id = ? WHERE id = ?', [status, transactionId, attemptId],
    );
  },

  async updateStatus(connection: Connection, orderId: number, status: PaymentStatus, transactionId: string): Promise<void> {
    await connection.execute(
      'UPDATE payments SET status = ?, transaction_id = ? WHERE order_id = ?', [status, transactionId, orderId],
    );
  },

  async markPaid(connection: Connection, orderId: number, transactionId: string): Promise<void> {
    await connection.execute(
      'UPDATE payments SET status = ?, transaction_id = ?, paid_at = COALESCE(paid_at, CURRENT_TIMESTAMP) WHERE order_id = ?',
      ['paid', transactionId, orderId],
    );
  },
};
