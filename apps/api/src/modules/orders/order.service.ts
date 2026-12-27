import { BadRequestError, ConflictError, NotFoundError } from '../../common/errors/http-error.js';
import { withTransaction } from '../../database/transaction.js';
import { externalService } from '../external/external.service.js';
import { paymentRepository } from '../payments/payment.repository.js';
import { productRepository } from '../products/product.repository.js';
import type { ProductRow } from '../products/product.types.js';
import { fulfillmentStatuses } from './order.constants.js';
import { orderPageUrl, toAdminOrder, toOrderHistory, toOrderItem } from './order.mapper.js';
import { orderRepository } from './order.repository.js';
import type { CreateOrderInput } from './order.schema.js';
import type { AdminOrder, AdminOrderDetail, ExportOrder, FulfillmentStatus, Order, OrderItem } from './order.types.js';

/** Prices always come from the database, never from the customer's request. */
function priceItems(items: CreateOrderInput['items'], products: ProductRow[]): OrderItem[] {
  const productById = new Map(products.map((product) => [product.id, product]));
  return items.map(({ productId, quantity }) => {
    const product = productById.get(productId);
    if (!product) throw new BadRequestError('Ada produk yang tidak tersedia.');
    const unitPrice = Number(product.price);
    if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) throw new Error('Harga produk di database tidak valid.');
    return { productId, name: product.name, unitPrice, quantity, subtotal: unitPrice * quantity };
  });
}

export const orderService = {
  async getById(id: number): Promise<Order> {
    const order = await orderRepository.findById(id);
    if (!order) throw new NotFoundError('Pesanan tidak ditemukan.');
    const [items, history] = await Promise.all([orderRepository.findItems(id), orderRepository.findHistory(id)]);
    return {
      id: order.id,
      status: order.status,
      fulfillmentStatus: order.fulfillment_status,
      paymentStatus: order.payment_status ?? 'pending',
      totalAmount: Number(order.total_amount),
      createdAt: order.created_at,
      history: history.map(toOrderHistory),
      items: items.map(toOrderItem),
    };
  },

  async create(input: CreateOrderInput): Promise<Order> {
    const orderId = await withTransaction(async (connection) => {
      const products = await productRepository.lockActiveByIds(connection, input.items.map((item) => item.productId));
      const items = priceItems(input.items, products);
      const totalAmount = items.reduce((sum, item) => sum + item.subtotal, 0);
      if (!Number.isSafeInteger(totalAmount) || totalAmount > 9_999_999_999) {
        throw new BadRequestError('Total pesanan terlalu besar.');
      }

      const id = await orderRepository.create(connection, { customerName: input.name, customerEmail: input.email, totalAmount });
      for (const item of items) await orderRepository.addItem(connection, id, item);
      await paymentRepository.create(connection, id);
      await orderRepository.addHistory(connection, id, 'awaiting_payment', 'Pesanan dibuat, menunggu pembayaran');
      return id;
    });
    externalService.syncOrders();
    return this.getById(orderId);
  },

  async getLatest(): Promise<AdminOrder[]> {
    return (await orderRepository.findLatest()).map(toAdminOrder);
  },

  /** Orders created or changed in the last `days` days. */
  async getForExport(days: number): Promise<ExportOrder[]> {
    const orders = await orderRepository.findUpdatedSince(days);
    const items = await orderRepository.findItemsByOrderIds(orders.map((order) => order.id));
    const itemsByOrder = new Map<number, ExportOrder['items']>(orders.map((order) => [order.id, []]));
    for (const item of items) itemsByOrder.get(item.order_id)?.push({ name: item.product_name, quantity: item.quantity });
    return orders.map((order) => ({
      id: order.id,
      customerName: order.customer_name,
      items: itemsByOrder.get(order.id) ?? [],
      totalAmount: Number(order.total_amount),
      paymentStatus: order.payment_status ?? 'pending',
      fulfillmentStatus: order.fulfillment_status,
      createdAt: order.created_at,
      updatedAt: order.updated_at,
      url: orderPageUrl(order.id),
    }));
  },

  async getAdminDetail(id: number): Promise<AdminOrderDetail> {
    const order = await orderRepository.findById(id);
    if (!order) throw new NotFoundError('Pesanan tidak ditemukan.');
    const history = await orderRepository.findHistory(id);
    return { ...toAdminOrder(order), history: history.map(toOrderHistory) };
  },

  /** A paid order moves forward one step at a time; repeating the current status is a no-op. */
  async advanceStatus(id: number, nextStatus: FulfillmentStatus): Promise<void> {
    await withTransaction(async (connection) => {
      const order = await orderRepository.lockById(connection, id);
      if (!order) throw new NotFoundError('Pesanan tidak ditemukan.');
      if (order.fulfillment_status === nextStatus) return;

      const currentIndex = fulfillmentStatuses.indexOf(order.fulfillment_status);
      if (order.status !== 'paid' || currentIndex < 1 || fulfillmentStatuses[currentIndex + 1] !== nextStatus) {
        throw new ConflictError('Pesanan harus sudah dibayar dan status hanya dapat maju satu tahap.');
      }
      await orderRepository.updateFulfillmentStatus(connection, id, nextStatus);
      await orderRepository.addHistory(connection, id, nextStatus, 'Status diperbarui oleh admin');
    });
    externalService.syncOrders();
  },
};
