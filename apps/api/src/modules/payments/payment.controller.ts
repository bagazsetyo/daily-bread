import type { Request, Response } from 'express';
import { parseId } from '../../common/utils/parse-id.js';
import { paymentService } from './payment.service.js';

export const paymentController = {
  async createSession(req: Request, res: Response) {
    res.json(await paymentService.createSession(parseId(req.params.id, 'ID pesanan tidak valid.')));
  },

  async handleNotification(req: Request, res: Response) {
    await paymentService.handleNotification(req.body);
    res.json({ received: true });
  },
};
