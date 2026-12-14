import { api } from './api';
import { ApiResponse, ServiceItem } from '@/types';

export interface ServicePayload {
  name: string;
  defaultPrice: number;
  defaultProfitPercentage: number;
  isActive?: boolean;
  isDefault?: boolean;
}

export const serviceApi = {
  getAll: async (): Promise<ServiceItem[]> => {
    const res = await api.get<ApiResponse<ServiceItem[]>>('/services');
    return res.data.data;
  },

  getActive: async (): Promise<ServiceItem[]> => {
    const res = await api.get<ApiResponse<ServiceItem[]>>('/services/active');
    return res.data.data;
  },

  create: async (payload: ServicePayload): Promise<ServiceItem> => {
    const res = await api.post<ApiResponse<ServiceItem>>('/services', payload);
    return res.data.data;
  },

  update: async (id: string, payload: ServicePayload): Promise<ServiceItem> => {
    const res = await api.put<ApiResponse<ServiceItem>>(
      `/services/${id}`,
      payload
    );
    return res.data.data;
  },

  updateStatus: async (
    id: string,
    isActive: boolean
  ): Promise<ServiceItem> => {
    const res = await api.patch<ApiResponse<ServiceItem>>(
      `/services/${id}/status`,
      { isActive }
    );
    return res.data.data;
  },

  setDefault: async (id: string): Promise<ServiceItem> => {
    const res = await api.patch<ApiResponse<ServiceItem>>(
      `/services/${id}/default`
    );
    return res.data.data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/services/${id}`);
  },
};
