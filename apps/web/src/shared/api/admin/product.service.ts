import type { AdminProduct, SaveProductRequest } from '../../types';
import { api } from '../../utils/api';

export const adminProductService = {
  getAll: () => api.get<AdminProduct[]>('/api/admin/products'),

  create: (model: SaveProductRequest) => api.post<AdminProduct>('/api/admin/products', model),

  update: (id: number, model: SaveProductRequest) => api.put<AdminProduct>(`/api/admin/products/${id}`, model),

  uploadImage: (file: File) => api.upload<{ imageUrl: string }>('/api/admin/products/images', file),

  delete: (id: number) => api.delete<void>(`/api/admin/products/${id}`),
};
