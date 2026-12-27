import axios from 'axios';

export function apiErrorMessage(error: unknown): string {
  if (axios.isAxiosError<{ message?: string }>(error)) {
    return error.response?.data?.message ?? 'Koneksi ke server gagal. Silakan coba lagi.';
  }
  return 'Terjadi kesalahan. Silakan coba lagi.';
}
