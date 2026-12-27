import { raw, Router } from 'express';
import { productController } from './product.controller.js';

export const productRouter = Router();
productRouter.get('/', productController.getCatalog);

export const adminProductRouter = Router();
adminProductRouter.get('/', productController.getAll);
adminProductRouter.post('/', productController.create);
adminProductRouter.post('/images', raw({ type: 'image/*', limit: '5mb' }), productController.uploadImage);
adminProductRouter.put('/:id', productController.update);
adminProductRouter.delete('/:id', productController.deactivate);
