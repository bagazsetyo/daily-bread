import type { Request, Response } from 'express';
import { parseId } from '../../common/utils/parse-id.js';
import { validate } from '../../common/utils/validate.js';
import { createOrderSchema, exportOrdersSchema, updateStatusSchema } from './order.schema.js';
import { orderService } from './order.service.js';

const orderId = (req: Request) => parseId(req.params.id, 'ID pesanan tidak valid.');

export const orderController = {
  async create(req: Request, res: Response) {
    res.status(201).json(await orderService.create(validate(createOrderSchema, req.body)));
  },

  async getById(req: Request, res: Response) {
    res.json(await orderService.getById(orderId(req)));
  },

  async getLatest(_req: Request, res: Response) {
    res.json(await orderService.getLatest());
  },

  async getForExport(req: Request, res: Response) {
    const { days } = validate(exportOrdersSchema, req.query);
    res.json(await orderService.getForExport(days));
  },

  async getAdminDetail(req: Request, res: Response) {
    res.json(await orderService.getAdminDetail(orderId(req)));
  },

  async updateStatus(req: Request, res: Response) {
    const id = orderId(req);
    const { status } = validate(updateStatusSchema, req.body);
    await orderService.advanceStatus(id, status);
    res.json({ id, fulfillmentStatus: status });
  },
};
