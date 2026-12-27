import type { RequestHandler } from 'express';
import { env } from '../../config/env.js';
import { UnauthorizedError } from '../errors/http-error.js';
import { secureCompare } from '../utils/secure-compare.js';

export const requireInternalKey: RequestHandler = (req, _res, next) => {
  if (!secureCompare(req.get('x-internal-api-key') ?? '', env.INTERNAL_API_KEY)) {
    throw new UnauthorizedError('Kunci API internal tidak valid.');
  }
  next();
};
