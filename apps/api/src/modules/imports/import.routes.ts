import { Router } from 'express';
import { importController } from './import.controller.js';

export const importRouter = Router();
importRouter.post('/products/import', importController.importProducts);

export const adminImportRouter = Router();
adminImportRouter.get('/', importController.getLatest);
