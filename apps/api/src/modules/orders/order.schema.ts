import { z } from 'zod';
import { fulfillmentStatuses } from './order.constants.js';

const nameMessage = 'Nama wajib diisi, maksimal 120 karakter.';
const emailMessage = 'Email tidak valid.';
const itemsMessage = 'Keranjang harus berisi 1 sampai 50 produk.';
const itemMessage = 'ID produk atau jumlah item tidak valid.';

const orderItemSchema = z.object({
  productId: z.number(itemMessage).int(itemMessage).min(1, itemMessage),
  quantity: z.number(itemMessage).int(itemMessage).min(1, itemMessage).max(99, itemMessage),
}, 'Item keranjang tidak valid.');

export const createOrderSchema = z.object({
  name: z.string(nameMessage).trim().min(1, nameMessage).max(120, nameMessage),
  email: z.string(emailMessage).max(254, emailMessage).regex(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, emailMessage),
  items: z.array(orderItemSchema, itemsMessage).min(1, itemsMessage).max(50, itemsMessage)
    .refine((items) => new Set(items.map((item) => item.productId)).size === items.length, 'Produk duplikat dalam keranjang.'),
}, 'Data checkout tidak valid.');

export const updateStatusSchema = z.object({
  status: z.enum(fulfillmentStatuses, 'Status pesanan tidak valid.'),
}, 'Status pesanan tidak valid.');

const daysMessage = 'days harus bilangan bulat 1 sampai 3650.';

export const exportOrdersSchema = z.object({
  days: z.coerce.number(daysMessage).int(daysMessage).min(1, daysMessage).max(3650, daysMessage).default(30),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
