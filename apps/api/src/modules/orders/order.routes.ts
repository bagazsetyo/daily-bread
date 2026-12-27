import { Router } from 'express';
import { paymentController } from '../payments/payment.controller.js';
import { orderController } from './order.controller.js';

export const orderRouter = Router();
orderRouter.post('/', orderController.create);
orderRouter.get('/:id', orderController.getById);
orderRouter.post('/:id/payment/session', paymentController.createSession);

export const internalOrderRouter = Router();
internalOrderRouter.get('/', orderController.getForExport);

export const adminOrderRouter = Router();
adminOrderRouter.get('/', orderController.getLatest);
adminOrderRouter.get('/:id', orderController.getAdminDetail);
adminOrderRouter.patch('/:id/status', orderController.updateStatus);
