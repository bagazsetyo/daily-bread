import type { Product } from '../../types';
import { api } from '../../utils/api';

export const productService = {
  getAll: () => api.get<Product[]>('/api/products'),
};
