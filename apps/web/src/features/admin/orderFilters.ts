import type { AdminOrder } from '../../shared/types';

export const orderFilters: Record<string, { label: string; match: (order: AdminOrder) => boolean }> = {
  unpaid: { label: 'Menunggu pembayaran', match: (order) => order.fulfillmentStatus === 'awaiting_payment' },
  process: { label: 'Perlu diproses', match: (order) => ['confirmed', 'preparing', 'ready'].includes(order.fulfillmentStatus) },
  delivery: { label: 'Dalam pengiriman', match: (order) => order.fulfillmentStatus === 'in_delivery' },
  done: { label: 'Selesai', match: (order) => order.fulfillmentStatus === 'delivered' },
};
