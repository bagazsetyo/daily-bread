import { Router } from 'express';
import { requireAdmin } from '../../common/middlewares/require-admin.js';
import { authController } from './auth.controller.js';

export const authRouter = Router();

authRouter.post('/login', authController.login);
authRouter.post('/logout', authController.logout);
authRouter.get('/session', requireAdmin, authController.session);
