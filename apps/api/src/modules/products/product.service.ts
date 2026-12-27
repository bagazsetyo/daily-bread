import { ConflictError, NotFoundError } from '../../common/errors/http-error.js';
import { isDuplicateEntry } from '../../database/errors.js';
import { productImageService } from './product-image.service.js';
import { productRepository } from './product.repository.js';
import type { SaveProductInput } from './product.schema.js';
import type { AdminProduct, Product } from './product.types.js';

async function rejectDuplicateSku<T>(save: Promise<T>): Promise<T> {
  try {
    return await save;
  } catch (error) {
    if (isDuplicateEntry(error)) throw new ConflictError('SKU sudah dipakai produk lain.');
    throw error;
  }
}

export const productService = {
  async getCatalog(): Promise<Product[]> {
    const rows = await productRepository.findActive();
    return rows.map((row) => ({
      id: row.id, sku: row.sku, name: row.name, price: Number(row.price), imageUrl: row.image_url,
    }));
  },

  async getAll(): Promise<AdminProduct[]> {
    const rows = await productRepository.findAll();
    return rows.map((row) => ({
      id: row.id,
      sku: row.sku,
      name: row.name,
      price: Number(row.price),
      imageUrl: row.image_url,
      isActive: Boolean(row.is_active),
      updatedAt: row.updated_at,
    }));
  },

  async create(input: SaveProductInput): Promise<AdminProduct> {
    const imageUrl = input.imageUrl ?? null;
    const id = await rejectDuplicateSku(productRepository.create(input, imageUrl));
    return { id, ...input, imageUrl, updatedAt: new Date() };
  },

  async update(id: number, input: SaveProductInput): Promise<AdminProduct> {
    const current = await productRepository.findById(id);
    if (!current) throw new NotFoundError('Produk tidak ditemukan.');
    const imageUrl = input.imageUrl === undefined ? current.image_url : input.imageUrl;
    await rejectDuplicateSku(productRepository.update(id, input, imageUrl));
    if (imageUrl !== current.image_url) await productImageService.remove(current.image_url);
    return { id, ...input, imageUrl, updatedAt: new Date() };
  },

  /** Products stay in the database because past orders refer to them. */
  async deactivate(id: number): Promise<void> {
    if (!(await productRepository.deactivate(id))) throw new NotFoundError('Produk tidak ditemukan.');
  },
};
