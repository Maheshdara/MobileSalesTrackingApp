import { api } from './api';
import { ApiResponse, SalesReportData, ServiceReportRow } from '@/types';

export interface ReportFilterParams {
  period?: string;
  startDate?: string;
  endDate?: string;
  serviceId?: string;
}

export const reportApi = {
  getSalesReport: async (
    params: ReportFilterParams
  ): Promise<SalesReportData> => {
    const res = await api.get<ApiResponse<SalesReportData>>('/reports/sales', {
      params,
    });
    return res.data.data;
  },

  getServiceSummary: async (
    params: ReportFilterParams
  ): Promise<ServiceReportRow[]> => {
    const res = await api.get<ApiResponse<ServiceReportRow[]>>(
      '/reports/service-summary',
      { params }
    );
    return res.data.data;
  },
};
