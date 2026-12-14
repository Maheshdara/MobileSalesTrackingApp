export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin';
}

export interface BusinessSettings {
  businessName: string;
  currency: string;
  shopAddress?: string;
  contactNumber?: string;
  gstNumber?: string;
  shopLogo?: string;
}

export interface AuthPayload {
  user: User;
  businessSettings: BusinessSettings;
}

export interface ServiceItem {
  _id: string;
  name: string;
  defaultPrice: number;
  defaultProfitPercentage: number;
  isActive: boolean;
  isDefault?: boolean;
  salesCount?: number;
  createdAt: string;
  updatedAt: string;
}

export interface SaleItem {
  _id: string;
  serviceId: string;
  serviceName: string;
  defaultPrice: number;
  defaultProfitPercentage: number;
  amount: number;
  profitPercentage: number;
  profitAmount: number;
  customerName?: string;
  customerPhone?: string;
  remarks?: string;
  paymentDetails?: string;
  saleDate: string;
  createdAt: string;
  updatedAt: string;
}

export interface PaginationMeta {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface SalesListResponse {
  sales: SaleItem[];
  pagination: PaginationMeta;
  totalRevenue: number;
  totalProfit: number;
}

export interface DashboardSummary {
  todaySales: number;
  todayProfit: number;
  todayCount: number;
  weekSales: number;
  weekProfit: number;
  weekCount: number;
  monthSales: number;
  monthProfit: number;
  monthCount: number;
  totalSalesEntries: number;
  totalRevenueAllTime: number;
  totalProfitAllTime: number;
  filteredRevenue: number;
  filteredProfit: number;
  filteredCount: number;
}

export interface SalesTrendPoint {
  label: string;
  revenue: number;
  profit: number;
  count: number;
}

export interface ServiceRevenuePoint {
  serviceName: string;
  revenue: number;
  profit: number;
  count: number;
}

export interface SalesReportData {
  sales: SaleItem[];
  summary: {
    totalRevenue: number;
    totalProfit: number;
    profitMargin: number;
    totalTransactions: number;
    averageSale: number;
    averageProfit: number;
  };
}

export interface ServiceReportRow {
  serviceName: string;
  totalRevenue: number;
  totalProfit: number;
  transactions: number;
  averageAmount: number;
  avgProfitPercentage: number;
}

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}
