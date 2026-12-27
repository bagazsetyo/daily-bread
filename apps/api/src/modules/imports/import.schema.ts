import { z } from 'zod';
import { BadRequestError } from '../../common/errors/http-error.js';
import { validate } from '../../common/utils/validate.js';
import type { SaveProductInput } from '../products/product.schema.js';

const countMessage = 'File harus berisi 1 sampai 1000 baris produk.';
const skuMessage = 'SKU di baris Excel {row} tidak valid.';
const nameMessage = 'Nama di baris Excel {row} tidak valid.';
const priceMessage = 'Harga di baris Excel {row} harus bilangan bulat rupiah, tanpa Rp atau titik.';

const bodySchema = z.object({
  products: z.array(z.unknown(), countMessage).min(1, countMessage).max(1000, countMessage),
  sourceFile: z.string('sourceFile tidak valid.').max(255, 'sourceFile tidak valid.').optional(),
}, countMessage);

// Excel cells arrive as numbers, text or booleans depending on their format.
// Text must be digits only: Number('15.000') would silently become Rp15.
const priceCell = z.union([z.number(), z.string().trim().regex(/^\d+$/, priceMessage)], priceMessage).transform(Number)
  .pipe(z.number(priceMessage).int(priceMessage).min(0, priceMessage).max(9_999_999_999, priceMessage));
const activeCell = z.union([
  z.literal([true, 1, '1', 'TRUE', 'true']).transform(() => true),
  z.literal([false, 0, '0', 'FALSE', 'false']).transform(() => false),
], 'Kolom isActive di baris Excel {row} harus TRUE atau FALSE.');

const rowSchema = z.object({
  sku: z.string(skuMessage).trim().toUpperCase().max(64, skuMessage).regex(/^[A-Z0-9_-]+$/, skuMessage),
  name: z.string(nameMessage).trim().min(1, nameMessage).max(255, nameMessage),
  price: priceCell,
  isActive: activeCell,
}, 'Baris Excel {row} tidak valid.');

export interface ImportInput {
  products: SaveProductInput[];
  sourceFile?: string;
}

/** Reads the file name for the failure log, even when the rest of the payload is invalid. */
export function readSourceFile(value: unknown): string | null {
  const result = z.object({ sourceFile: z.string().max(255) }).safeParse(value);
  return result.success ? result.data.sourceFile : null;
}

export function parseImport(value: unknown): ImportInput {
  const body = validate(bodySchema, value);
  const seen = new Set<string>();
  const products = body.products.map((raw, index) => {
    // Row 1 in the spreadsheet is the header.
    const excelRow = String(index + 2);
    const row = rowSchema.safeParse(raw);
    if (!row.success) throw new BadRequestError(row.error.issues[0].message.replace('{row}', excelRow));
    if (seen.has(row.data.sku)) throw new BadRequestError(`SKU ${row.data.sku} muncul lebih dari sekali (baris Excel ${excelRow}).`);
    seen.add(row.data.sku);
    return row.data;
  });
  return { products, sourceFile: body.sourceFile };
}
