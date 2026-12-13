import { api } from './api';
import {
  ApiResponse,
  DashboardSummary,
  SalesTrendPoint,
  ServiceRevenuePoint,
} from '@/types';

export interface DashboardFilterParams {
  range?: string;
  startDate?: string;
  endDate?: string;
  granularity?: 'daily' | 'weekly' | 'monthly';
}

export const dashboardApi = {
  getSummary: async (
    params: DashboardFilterParams
  ): Promise<DashboardSummary> => {
    const res = await api.get<ApiResponse<DashboardSummary>>(
      '/dashboard/summary',
      { params }
    );
    return res.data.data;
  },

  getSalesTrend: async (
    params: DashboardFilterParams
  ): Promise<SalesTrendPoint[]> => {
    const res = await api.get<ApiResponse<SalesTrendPoint[]>>(
      '/dashboard/sales-trend',
      { params }
    );
    return res.data.data;
  },

  getServiceRevenue: async (
    params: DashboardFilterParams
  ): Promise<ServiceRevenuePoint[]> => {
    const res = await api.get<ApiResponse<ServiceRevenuePoint[]>>(
      '/dashboard/service-revenue',
      { params }
    );
    return res.data.data;
  },
};
