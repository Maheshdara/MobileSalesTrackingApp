import { api } from './api';
import { ApiResponse, AuthPayload } from '@/types';

export const authApi = {
  login: async (email: string, password: string): Promise<AuthPayload> => {
    const res = await api.post<ApiResponse<AuthPayload>>('/auth/login', {
      email,
      password,
    });
    return res.data.data;
  },

  logout: async (): Promise<void> => {
    await api.post('/auth/logout');
  },

  me: async (): Promise<AuthPayload> => {
    const res = await api.get<ApiResponse<AuthPayload>>('/auth/me');
    return res.data.data;
  },
};
