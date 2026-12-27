import MidtransClient from 'midtrans-client';
import { HttpError } from '../../common/errors/http-error.js';
import { env } from '../../config/env.js';

export function getMidtransSnap() {
  if (!env.MIDTRANS_SERVER_KEY) {
    throw new HttpError(503, 'Pembayaran Midtrans belum dikonfigurasi. Isi MIDTRANS_SERVER_KEY terlebih dahulu.');
  }
  return new MidtransClient.Snap({
    isProduction: env.MIDTRANS_IS_PRODUCTION,
    serverKey: env.MIDTRANS_SERVER_KEY,
  });
}
