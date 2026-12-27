/**
 * Message and stack only. Midtrans errors also carry the raw request, and logging the
 * whole object would write the Server Key (in the Authorization header) to the log.
 */
export function errorText(error: unknown): string {
  return error instanceof Error ? error.stack ?? error.message : String(error);
}
