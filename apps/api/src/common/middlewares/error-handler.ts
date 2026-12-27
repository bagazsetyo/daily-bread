import { randomUUID } from 'node:crypto';
import type { ErrorRequestHandler } from 'express';
import { HttpError } from '../errors/http-error.js';

/** Errors from express.json() carry a `type` and a 4xx `status`. */
function toHttpError(error: unknown): HttpError {
  if (error instanceof HttpError) return error;
  if (error instanceof Error && 'type' in error && 'status' in error) {
    if (error.type === 'entity.parse.failed') return new HttpError(400, 'Format JSON tidak valid.');
    if (error.type === 'entity.too.large') return new HttpError(413, 'Data yang dikirim terlalu besar.');
    if (typeof error.status === 'number' && error.status >= 400 && error.status < 500) {
      return new HttpError(error.status, 'Permintaan tidak valid.');
    }
  }
  return new HttpError(500, 'Internal server error');
}

export const errorHandler: ErrorRequestHandler = (error, req, res, next) => {
  if (res.headersSent) {
    next(error);
    return;
  }
  const { status, message } = toHttpError(error);
  const traceId = randomUUID();
  if (status >= 500) console.error(`Unhandled error ${traceId}`, error);
  res.status(status).json({
    success: false,
    message,
    traceId,
    timestamp: new Date().toISOString(),
    path: req.originalUrl,
  });
};
