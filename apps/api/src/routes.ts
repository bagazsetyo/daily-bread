import { Router } from 'express';
import { requireAdmin } from './common/middlewares/require-admin.js';
import { requireInternalKey } from './common/middlewares/require-internal-key.js';
import { authRouter } from './modules/auth/auth.routes.js';
import { dashboardRouter } from './modules/dashboard/dashboard.routes.js';
import { adminExternalRouter } from './modules/external/external.routes.js';
import { healthRouter } from './modules/health/health.routes.js';
import { adminImportRouter, importRouter } from './modules/imports/import.routes.js';
import { adminOrderRouter, internalOrderRouter, orderRouter } from './modules/orders/order.routes.js';
import { paymentRouter } from './modules/payments/payment.routes.js';
import { adminProductRouter, productRouter } from './modules/products/product.routes.js';

const adminRouter = Router();
adminRouter.use(authRouter);
// Every admin route below this line requires a login.
adminRouter.use(requireAdmin);
adminRouter.use('/overview', dashboardRouter);
adminRouter.use('/products', adminProductRouter);
adminRouter.use('/orders', adminOrderRouter);
adminRouter.use('/imports', adminImportRouter);
adminRouter.use('/external', adminExternalRouter);

// Called by n8n, protected by INTERNAL_API_KEY.
const internalRouter = Router();
internalRouter.use(requireInternalKey);
internalRouter.use('/orders', internalOrderRouter);
internalRouter.use(importRouter);

export const apiRouter = Router();
apiRouter.use('/health', healthRouter);
apiRouter.use('/products', productRouter);
apiRouter.use('/orders', orderRouter);
apiRouter.use('/payments', paymentRouter);
apiRouter.use('/admin', adminRouter);
apiRouter.use('/internal', internalRouter);
