import { HttpError } from '../../common/errors/http-error.js';
import { withTransaction } from '../../database/transaction.js';
import { productRepository } from '../products/product.repository.js';
import { importRepository } from './import.repository.js';
import { parseImport, readSourceFile } from './import.schema.js';
import type { ImportLog, ImportResult } from './import.types.js';

async function recordFailure(payload: unknown, error: unknown): Promise<void> {
  const message = error instanceof HttpError ? error.message : 'Terjadi kesalahan di server saat menyimpan produk.';
  try {
    await importRepository.logFailure(readSourceFile(payload), message);
  } catch (logError) {
    // The caller still needs the original import error.
    console.error('Failed to record import failure', logError);
  }
}

export const importService = {
  /** All rows are saved, or none. Failed imports are recorded with their reason. */
  async importProducts(payload: unknown): Promise<ImportResult> {
    try {
      const { products, sourceFile } = parseImport(payload);
      return await withTransaction(async (connection) => {
        for (const product of products) await productRepository.upsertBySku(connection, product);
        const importId = await importRepository.logSuccess(connection, sourceFile ?? null, products.length);
        return { importedCount: products.length, importId };
      });
    } catch (error) {
      await recordFailure(payload, error);
      throw error;
    }
  },

  async getLatest(): Promise<ImportLog[]> {
    const rows = await importRepository.findLatest();
    return rows.map((row) => ({
      id: row.id,
      sourceFile: row.source_file,
      importedCount: row.imported_count,
      status: row.status,
      message: row.message,
      createdAt: row.created_at,
    }));
  },
};
