import { randomUUID } from 'node:crypto';
import { mkdir, rm, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { BadRequestError } from '../../common/errors/http-error.js';
import { env } from '../../config/env.js';

const directory = path.join(env.UPLOAD_DIR, 'products');
const publicPath = '/api/uploads/products/';

/** Reads the real format from the first bytes, because the file name and Content-Type can be wrong. */
function detectExtension(file: Buffer): string | null {
  if (file.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return 'jpg';
  if (file.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return 'png';
  if (file.toString('latin1', 0, 4) === 'RIFF' && file.toString('latin1', 8, 12) === 'WEBP') return 'webp';
  return null;
}

export const productImageService = {
  async save(file: unknown): Promise<{ imageUrl: string }> {
    const extension = Buffer.isBuffer(file) ? detectExtension(file) : null;
    if (!Buffer.isBuffer(file) || !extension) throw new BadRequestError('Foto harus berupa file JPG, PNG, atau WebP.');
    const name = `${randomUUID()}.${extension}`;
    await mkdir(directory, { recursive: true });
    await writeFile(path.join(directory, name), file);
    return { imageUrl: `${publicPath}${name}` };
  },

  /** Seeded photos belong to the web app, so only uploaded files are removed. */
  async remove(imageUrl: string | null): Promise<void> {
    if (!imageUrl?.startsWith(publicPath)) return;
    try {
      await rm(path.join(directory, path.basename(imageUrl)), { force: true });
    } catch (error) {
      console.error(`Failed to remove product photo ${imageUrl}`, error);
    }
  },
};
