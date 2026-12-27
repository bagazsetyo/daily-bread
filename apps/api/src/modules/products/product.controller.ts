import type { Request, Response } from 'express';
import { parseId } from '../../common/utils/parse-id.js';
import { validate } from '../../common/utils/validate.js';
import { saveProductSchema } from './product.schema.js';
import { productImageService } from './product-image.service.js';
import { productService } from './product.service.js';

const productId = (req: Request) => parseId(req.params.id, 'ID produk tidak valid.');

export const productController = {
  async getCatalog(_req: Request, res: Response) {
    res.json(await productService.getCatalog());
  },

  async getAll(_req: Request, res: Response) {
    res.json(await productService.getAll());
  },

  async create(req: Request, res: Response) {
    res.status(201).json(await productService.create(validate(saveProductSchema, req.body)));
  },

  async uploadImage(req: Request, res: Response) {
    res.status(201).json(await productImageService.save(req.body));
  },

  async update(req: Request, res: Response) {
    const id = productId(req);
    res.json(await productService.update(id, validate(saveProductSchema, req.body)));
  },

  async deactivate(req: Request, res: Response) {
    await productService.deactivate(productId(req));
    res.status(204).end();
  },
};
