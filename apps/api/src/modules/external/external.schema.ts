import { z } from 'zod';

const message = 'enabled harus true atau false.';

export const orderSyncSchema = z.object({ enabled: z.boolean(message) }, message);
