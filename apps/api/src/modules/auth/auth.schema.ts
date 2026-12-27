import { z } from 'zod';

// Wrong types fall back to '' so they fail as a wrong login, not as a validation error.
export const loginSchema = z
  .object({ username: z.string().catch(''), password: z.string().catch('') })
  .catch({ username: '', password: '' });

export type LoginInput = z.infer<typeof loginSchema>;
