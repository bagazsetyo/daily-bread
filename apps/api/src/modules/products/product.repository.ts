import type { ResultSetHeader } from 'mysql2';
import type { Connection } from 'mysql2/promise';
import { database } from '../../database/pool.js';
import type { SaveProductInput } from './product.schema.js';
import type { ProductRow } from './product.types.js';

const columns = 'id, sku, name, price, image_url, is_active, updated_at';

export const productRepository = {
  async findAll(): Promise<ProductRow[]> {
    const [rows] = await database.query<ProductRow[]>(`SELECT ${columns} FROM products ORDER BY id`);
    return rows;
  },

  async findActive(): Promise<ProductRow[]> {
    const [rows] = await database.query<ProductRow[]>(`SELECT ${columns} FROM products WHERE is_active = 1 ORDER BY id`);
    return rows;
  },

  async findById(id: number): Promise<ProductRow | undefined> {
    const [rows] = await database.execute<ProductRow[]>(`SELECT ${columns} FROM products WHERE id = ?`, [id]);
    return rows[0];
  },

  async lockActiveByIds(connection: Connection, ids: number[]): Promise<ProductRow[]> {
    const placeholders = ids.map(() => '?').join(',');
    const [rows] = await connection.execute<ProductRow[]>(
      `SELECT ${columns} FROM products WHERE is_active = 1 AND id IN (${placeholders}) FOR UPDATE`,
      ids,
    );
    return rows;
  },

  async create(product: SaveProductInput, imageUrl: string | null): Promise<number> {
    const [result] = await database.execute<ResultSetHeader>(
      'INSERT INTO products (sku, name, price, image_url, is_active) VALUES (?, ?, ?, ?, ?)',
      [product.sku, product.name, product.price, imageUrl, product.isActive],
    );
    return result.insertId;
  },

  async update(id: number, product: SaveProductInput, imageUrl: string | null): Promise<void> {
    await database.execute<ResultSetHeader>(
      'UPDATE products SET sku = ?, name = ?, price = ?, image_url = ?, is_active = ? WHERE id = ?',
      [product.sku, product.name, product.price, imageUrl, product.isActive, id],
    );
  },

  /** Returns false when the product does not exist. */
  async deactivate(id: number): Promise<boolean> {
    const [result] = await database.execute<ResultSetHeader>('UPDATE products SET is_active = 0 WHERE id = ?', [id]);
    return result.affectedRows > 0;
  },

  /** Used by the catalogue import, which has no photo column, so the photo stays as it is. */
  async upsertBySku(connection: Connection, product: SaveProductInput): Promise<void> {
    await connection.query(
      `INSERT INTO products (sku, name, price, is_active) VALUES (?, ?, ?, ?)
       ON DUPLICATE KEY UPDATE name = VALUES(name), price = VALUES(price), is_active = VALUES(is_active)`,
      [product.sku, product.name, product.price, product.isActive],
    );
  },
};
