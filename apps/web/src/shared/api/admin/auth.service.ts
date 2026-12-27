import type { AdminSession, LoginRequest } from '../../types';
import { api } from '../../utils/api';

export const adminAuthService = {
  login: (model: LoginRequest) => api.post<AdminSession>('/api/admin/login', model),

  logout: () => api.post<void>('/api/admin/logout'),

  session: () => api.get<AdminSession>('/api/admin/session'),
};
