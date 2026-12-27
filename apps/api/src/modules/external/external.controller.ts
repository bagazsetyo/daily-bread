import type { Request, Response } from 'express';
import { validate } from '../../common/utils/validate.js';
import { orderSyncSchema } from './external.schema.js';
import { externalService } from './external.service.js';

export const externalController = {
  async getOrderSync(_req: Request, res: Response) {
    res.json(await externalService.getOrderSync());
  },

  async setOrderSync(req: Request, res: Response) {
    const { enabled } = validate(orderSyncSchema, req.body);
    res.json(await externalService.setOrderSync(enabled));
  },
};
