'use client';

import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { AppLayout } from '@/components/layout/AppLayout';
import {
  ReportFilters,
  ReportPeriod,
} from '@/components/reports/ReportFilters';
import { ReportSummary } from '@/components/reports/ReportSummary';
import { ReportTable } from '@/components/reports/ReportTable';
import { ExportButton } from '@/components/reports/ExportButton';
import { reportApi } from '@/services/reportApi';
import { extractApiError } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { SaleItem, ServiceReportRow } from '@/types';
import { toInputDateValue } from '@/utils/format';

export default function ReportsPage() {
  const { businessSettings } = useAuth();
  const currency = businessSettings.currency || 'INR';

  const [period, setPeriod] = useState<ReportPeriod>('monthly');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');

  useEffect(() => {
    const today = toInputDateValue();
    setStartDate(today);
    setEndDate(today);
  }, []);

  const [sales, setSales] = useState<SaleItem[]>([]);
  const [summary, setSummary] = useState({
    totalRevenue: 0,
    totalProfit: 0,
    profitMargin: 0,
    totalTransactions: 0,
    averageSale: 0,
    averageProfit: 0,
  });
  const [serviceSummary, setServiceSummary] = useState<ServiceReportRow[]>([]);
  const [loading, setLoading] = useState(true);

  const loadReports = useCallback(async () => {
    try {
      setLoading(true);
      const params =
        period === 'custom'
          ? { startDate, endDate }
          : { period };

      const [salesRes, serviceRes] = await Promise.all([
        reportApi.getSalesReport(params),
        reportApi.getServiceSummary(params),
      ]);

      setSales(salesRes.sales);
      setSummary({
        totalRevenue: salesRes.summary.totalRevenue,
        totalProfit: salesRes.summary.totalProfit ?? 0,
        profitMargin: salesRes.summary.profitMargin ?? 0,
        totalTransactions: salesRes.summary.totalTransactions,
        averageSale: salesRes.summary.averageSale,
        averageProfit: salesRes.summary.averageProfit ?? 0,
      });
      setServiceSummary(serviceRes);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load reports'));
    } finally {
      setLoading(false);
    }
  }, [period, startDate, endDate]);

  useEffect(() => {
    loadReports();
  }, [loadReports]);

  return (
    <AppLayout
      title="Sales & Profit Reports"
      subtitle="Analyze revenue and profit performance and export CSV or Excel reports"
    >
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex-1">
            <ReportFilters
              period={period}
              startDate={startDate}
              endDate={endDate}
              onPeriodChange={setPeriod}
              onCustomDateChange={(s, e) => {
                setStartDate(s);
                setEndDate(e);
              }}
            />
          </div>
        </div>

        <div className="flex items-center justify-end">
          <ExportButton
            sales={sales}
            filenamePrefix={`sales-profit-report-${period}`}
          />
        </div>

        <ReportSummary
          totalRevenue={summary.totalRevenue}
          totalProfit={summary.totalProfit}
          profitMargin={summary.profitMargin}
          totalTransactions={summary.totalTransactions}
          averageSale={summary.averageSale}
          averageProfit={summary.averageProfit}
          serviceSummary={serviceSummary}
          currency={currency}
        />

        <ReportTable sales={sales} currency={currency} loading={loading} />
      </div>
    </AppLayout>
  );
}
