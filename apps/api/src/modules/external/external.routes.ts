import { Router } from 'express';
import { externalController } from './external.controller.js';

export const adminExternalRouter = Router();

adminExternalRouter.get('/order-sync', externalController.getOrderSync);
adminExternalRouter.put('/order-sync', externalController.setOrderSync);
