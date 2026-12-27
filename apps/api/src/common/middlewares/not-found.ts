import type { RequestHandler } from 'express';
import { NotFoundError } from '../errors/http-error.js';

export const notFoundHandler: RequestHandler = () => {
  throw new NotFoundError('Endpoint tidak ditemukan.');
};
