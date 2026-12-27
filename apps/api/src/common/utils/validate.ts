import type { z } from 'zod';
import { BadRequestError } from '../errors/http-error.js';

/** Returns the parsed value, or answers 400 with the first problem found. */
export function validate<T extends z.ZodType>(schema: T, value: unknown): z.output<T> {
  const result = schema.safeParse(value);
  if (!result.success) throw new BadRequestError(result.error.issues[0].message);
  return result.data;
}
