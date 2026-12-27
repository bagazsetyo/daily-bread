import type { Request, Response } from 'express';
import { importService } from './import.service.js';

export const importController = {
  async importProducts(req: Request, res: Response) {
    res.json(await importService.importProducts(req.body));
  },

  async getLatest(_req: Request, res: Response) {
    res.json(await importService.getLatest());
  },
};
