import axios from 'axios';

// Adapted from skeleton-microservice/frontend/react/src/shared/utils/api.ts.
// Vite proxies /api to Express, so all services share one same-origin client.
const instance = axios.create({ withCredentials: true });

export const api = {
  get: async <T>(path: string): Promise<T> => (await instance.get<T>(path)).data,
  post: async <T>(path: string, data?: unknown): Promise<T> => (await instance.post<T>(path, data)).data,
  upload: async <T>(path: string, file: File): Promise<T> => (await instance.post<T>(path, file, { headers: { 'Content-Type': file.type } })).data,
  put: async <T>(path: string, data?: unknown): Promise<T> => (await instance.put<T>(path, data)).data,
  patch: async <T>(path: string, data?: unknown): Promise<T> => (await instance.patch<T>(path, data)).data,
  delete: async <T>(path: string): Promise<T> => (await instance.delete<T>(path)).data,
};
