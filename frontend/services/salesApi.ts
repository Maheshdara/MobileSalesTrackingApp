import { api } from './api';
import { ApiResponse, SaleItem, SalesListResponse } from '@/types';

export interface CreateSalePayload {
  serviceId: string;
  amount: number;
  profitPercentage: number;
  profitAmount: number;
  saleDate: string;
  customerName?: string;
  customerPhone?: string;
  remarks?: string;
  paymentDetails?: string;
}

export interface SalesQueryParams {
  search?: string;
  serviceId?: string;
  startDate?: string;
  endDate?: string;
  sortBy?: 'saleDate' | 'amount' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}

export const salesApi = {
  create: async (payload: CreateSalePayload): Promise<SaleItem> => {
    const res = await api.post<ApiResponse<SaleItem>>('/sales', payload);
    return res.data.data;
  },

  getAll: async (params: SalesQueryParams): Promise<SalesListResponse> => {
    const res = await api.get<ApiResponse<SalesListResponse>>('/sales', {
      params,
    });
    return res.data.data;
  },

  getById: async (id: string): Promise<SaleItem> => {
    const res = await api.get<ApiResponse<SaleItem>>(`/sales/${id}`);
    return res.data.data;
  },

  update: async (
    id: string,
    payload: CreateSalePayload
  ): Promise<SaleItem> => {
    const res = await api.put<ApiResponse<SaleItem>>(`/sales/${id}`, payload);
    return res.data.data;
  },

  remove: async (id: string): Promise<void> => {
    await api.delete(`/sales/${id}`);
  },

  bulkRemove: async (ids: string[]): Promise<{ deletedCount: number }> => {
    const res = await api.post<ApiResponse<{ deletedCount: number }>>(
      '/sales/bulk-delete',
      { ids }
    );
    return res.data.data;
  },
};
