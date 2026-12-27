import type { Request, Response } from 'express';
import { validate } from '../../common/utils/validate.js';
import { env } from '../../config/env.js';
import { loginSchema } from './auth.schema.js';
import { authService } from './auth.service.js';

export const authController = {
  login(req: Request, res: Response) {
    res.setHeader('Set-Cookie', authService.login(validate(loginSchema, req.body)));
    res.json({ username: env.ADMIN_USERNAME });
  },

  logout(_req: Request, res: Response) {
    res.setHeader('Set-Cookie', authService.expiredCookie());
    res.status(204).end();
  },

  session(_req: Request, res: Response) {
    res.json({ username: env.ADMIN_USERNAME });
  },
};
