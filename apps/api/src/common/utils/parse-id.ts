import { BadRequestError } from '../errors/http-error.js';

export function parseId(value: unknown, message: string): number {
  const id = Number(value);
  if (!Number.isSafeInteger(id) || id < 1) throw new BadRequestError(message);
  return id;
}
