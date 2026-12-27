import { z } from 'zod';

const skuMessage = 'SKU wajib diisi (maksimal 64 karakter).';
const nameMessage = 'Nama wajib diisi (maksimal 255 karakter).';
const priceMessage = 'Harga harus berupa bilangan bulat positif.';

const imageMessage = 'Alamat foto tidak valid.';

export const saveProductSchema = z.object({
  sku: z.string(skuMessage).trim().toUpperCase().min(1, skuMessage).max(64, skuMessage),
  name: z.string(nameMessage).trim().min(1, nameMessage).max(255, nameMessage),
  price: z.coerce.number(priceMessage).int(priceMessage).min(1, priceMessage).max(9_999_999_999, priceMessage),
  /** Left out: keep the current photo. Null: no photo. */
  imageUrl: z.string(imageMessage).max(255, imageMessage)
    .regex(/^\/(images|api\/uploads)\/products\/[\w-]+\.(jpg|png|webp)$/, imageMessage).nullable().optional(),
  isActive: z.boolean('Status aktif tidak valid.').default(true),
}, 'Data produk tidak valid.');

export type SaveProductInput = z.infer<typeof saveProductSchema>;
