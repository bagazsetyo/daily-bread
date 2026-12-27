import { randomUUID } from 'node:crypto';
import { BadRequestError, ConflictError, HttpError, NotFoundError } from '../../common/errors/http-error.js';
import { errorText } from '../../common/utils/error-text.js';
import { withTransaction } from '../../database/transaction.js';
import { getMidtransSnap } from '../../integrations/midtrans/midtrans.client.js';
import { externalService } from '../external/external.service.js';
import { orderPageUrl } from '../orders/order.mapper.js';
import { orderRepository } from '../orders/order.repository.js';
import type { OrderItemRow, OrderRow } from '../orders/order.types.js';
import { paymentRepository } from './payment.repository.js';
import type { PaymentSession, PaymentStatus } from './payment.types.js';

function toSnapTransaction(order: OrderRow, items: OrderItemRow[], midtransOrderId: string) {
  const orderPage = orderPageUrl(order.id);
  return {
    transaction_details: { order_id: midtransOrderId, gross_amount: Number(order.total_amount) },
    item_details: items.map((item) => ({
      id: String(item.product_id),
      price: Number(item.unit_price),
      quantity: item.quantity,
      name: item.product_name.slice(0, 50),
    })),
    customer_details: { first_name: order.customer_name, email: order.customer_email },
    callbacks: { finish: orderPage, error: orderPage },
  };
}

/** Null means the notification does not change anything on our side. */
function toPaymentStatus(transactionStatus: string, fraudStatus?: string): PaymentStatus | null {
  if (transactionStatus === 'settlement') return 'paid';
  if (transactionStatus === 'capture' && fraudStatus === 'accept') return 'paid';
  if (['cancel', 'expire', 'failure'].includes(transactionStatus)) return 'failed';
  if (transactionStatus === 'pending') return 'pending';
  return null;
}

async function verifyNotification(payload: Record<string, unknown>) {
  const snap = getMidtransSnap();
  try {
    return await snap.transaction.notification(payload);
  } catch (error) {
    console.error('Midtrans notification verification failed', errorText(error));
    throw new BadRequestError('Notifikasi pembayaran Midtrans tidak valid.');
  }
}

export const paymentService = {
  async createSession(orderId: number): Promise<PaymentSession> {
    const order = await orderRepository.findById(orderId);
    if (!order) throw new NotFoundError('Pesanan tidak ditemukan.');
    if (order.status === 'paid') throw new ConflictError('Pesanan ini sudah dibayar.');
    const payment = await paymentRepository.findByOrderId(orderId);
    if (!payment) throw new NotFoundError('Data pembayaran tidak ditemukan.');

    const snap = getMidtransSnap();
    if (payment.gateway === 'midtrans' && payment.status === 'pending' && payment.snap_token && payment.redirect_url) {
      return { redirectUrl: payment.redirect_url };
    }

    const midtransOrderId = `DB-${orderId}-${randomUUID().slice(0, 8)}`;
    await withTransaction(async (connection) => {
      await paymentRepository.startAttempt(connection, orderId, midtransOrderId);
      await orderRepository.updateStatus(connection, orderId, 'pending');
    });
    externalService.syncOrders();

    const items = await orderRepository.findItems(orderId);
    try {
      const transaction = await snap.createTransaction(toSnapTransaction(order, items, midtransOrderId));
      if (!transaction.token || !transaction.redirect_url) throw new Error('Midtrans tidak mengembalikan token pembayaran.');
      await paymentRepository.saveSession(orderId, midtransOrderId, transaction.token, transaction.redirect_url);
      return { redirectUrl: transaction.redirect_url };
    } catch (error) {
      console.error(`Midtrans session creation failed for order ${orderId}`, errorText(error));
      throw new HttpError(502, 'Sesi pembayaran Midtrans gagal dibuat. Coba lagi beberapa saat.');
    }
  },

  /** The SDK asks Midtrans for the real transaction status, so the request body is never trusted. */
  async handleNotification(payload: Record<string, unknown>): Promise<void> {
    const notification = await verifyNotification(payload);
    const { order_id: midtransOrderId, transaction_id: transactionId } = notification;

    await withTransaction(async (connection) => {
      const attempt = await paymentRepository.lockAttempt(connection, midtransOrderId);
      if (!attempt) throw new NotFoundError('Referensi pembayaran tidak ditemukan.');
      if (Number(notification.gross_amount) !== Number(attempt.total_amount)) {
        throw new BadRequestError('Nominal notifikasi pembayaran tidak cocok dengan pesanan.');
      }

      const status = toPaymentStatus(notification.transaction_status, notification.fraud_status);
      if (status === null) return;

      if (status === 'paid') {
        await paymentRepository.updateAttempt(connection, attempt.attempt_id, 'paid', transactionId);
        await paymentRepository.markPaid(connection, attempt.order_id, transactionId);
        await orderRepository.updateStatus(connection, attempt.order_id, 'paid');
        if (attempt.fulfillment_status === 'awaiting_payment') {
          await orderRepository.updateFulfillmentStatus(connection, attempt.order_id, 'confirmed');
          await orderRepository.addHistory(
            connection, attempt.order_id, 'confirmed', 'Pembayaran Midtrans berhasil, pesanan dikonfirmasi',
          );
        }
        return;
      }

      // A late "failed" or "pending" must not undo a payment that already succeeded.
      if (attempt.payment_status === 'paid') return;
      await paymentRepository.updateAttempt(connection, attempt.attempt_id, status, transactionId);
      if (attempt.current_midtrans_order_id !== midtransOrderId) return;
      await paymentRepository.updateStatus(connection, attempt.order_id, status, transactionId);
      await orderRepository.updateStatus(connection, attempt.order_id, status === 'failed' ? 'payment_failed' : 'pending');
    });
    externalService.syncOrders();
  },
};
