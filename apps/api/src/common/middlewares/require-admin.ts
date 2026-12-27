import type { RequestHandler } from 'express';
import { authService } from '../../modules/auth/auth.service.js';
import { UnauthorizedError } from '../errors/http-error.js';

export const requireAdmin: RequestHandler = (req, _res, next) => {
  if (!authService.isAuthenticated(req.headers.cookie)) throw new UnauthorizedError('Login admin diperlukan.');
  next();
};
