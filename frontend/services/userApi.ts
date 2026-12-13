import { api } from './api';
import { ApiResponse, AuthPayload, BusinessSettings, User } from '@/types';

export const userApi = {
  getProfile: async (): Promise<AuthPayload> => {
    const res = await api.get<ApiResponse<AuthPayload>>('/users/profile');
    return res.data.data;
  },

  updateProfile: async (name: string, email: string): Promise<User> => {
    const res = await api.put<ApiResponse<User>>('/users/profile', {
      name,
      email,
    });
    return res.data.data;
  },

  changePassword: async (
    currentPassword: string,
    newPassword: string
  ): Promise<void> => {
    await api.put('/users/change-password', {
      currentPassword,
      newPassword,
    });
  },

  updateBusinessSettings: async (
    payload: BusinessSettings
  ): Promise<BusinessSettings> => {
    const res = await api.put<ApiResponse<BusinessSettings>>(
      '/users/business-settings',
      payload
    );
    return res.data.data;
  },
};
