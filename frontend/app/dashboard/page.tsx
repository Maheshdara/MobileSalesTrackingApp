'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import toast from 'react-hot-toast';
import { ArrowRight } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { DashboardStats } from '@/components/dashboard/DashboardStats';
import {
  DateRangeFilter,
  DatePreset,
} from '@/components/dashboard/DateRangeFilter';
import {
  SalesChart,
  TrendGranularity,
} from '@/components/dashboard/SalesChart';
import { ServiceRevenueChart } from '@/components/dashboard/ServiceRevenueChart';
import { dashboardApi } from '@/services/dashboardApi';
import { extractApiError } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import {
  DashboardSummary,
  SalesTrendPoint,
  ServiceRevenuePoint,
} from '@/types';
import { formatCurrency, toInputDateValue } from '@/utils/format';

const EMPTY_SUMMARY: DashboardSummary = {
  todaySales: 0,
  todayProfit: 0,
  todayCount: 0,
  weekSales: 0,
  weekProfit: 0,
  weekCount: 0,
  monthSales: 0,
  monthProfit: 0,
  monthCount: 0,
  totalSalesEntries: 0,
  totalRevenueAllTime: 0,
  totalProfitAllTime: 0,
  filteredRevenue: 0,
  filteredProfit: 0,
  filteredCount: 0,
};

export default function DashboardPage() {
  const { businessSettings } = useAuth();
  const currency = businessSettings.currency || 'INR';

  const [preset, setPreset] = useState<DatePreset>('30d');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [granularity, setGranularity] = useState<TrendGranularity>('daily');

  useEffect(() => {
    const today = toInputDateValue();
    setStartDate(today);
    setEndDate(today);
  }, []);

  const [summary, setSummary] = useState<DashboardSummary>(EMPTY_SUMMARY);
  const [trend, setTrend] = useState<SalesTrendPoint[]>([]);
  const [serviceRevenue, setServiceRevenue] = useState<ServiceRevenuePoint[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = useCallback(async () => {
    try {
      setLoading(true);
      const filterParams =
        preset === 'custom'
          ? { startDate, endDate }
          : { range: preset };

      const [summaryRes, trendRes, serviceRes] = await Promise.all([
        dashboardApi.getSummary(filterParams),
        dashboardApi.getSalesTrend({ ...filterParams, granularity }),
        dashboardApi.getServiceRevenue(filterParams),
      ]);

      setSummary(summaryRes);
      setTrend(trendRes);
      setServiceRevenue(serviceRes);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load dashboard data'));
    } finally {
      setLoading(false);
    }
  }, [preset, startDate, endDate, granularity]);

  useEffect(() => {
    fetchDashboardData();
  }, [fetchDashboardData]);

  return (
    <AppLayout
      title="Dashboard"
      subtitle="Overview of daily, weekly, and monthly service sales"
    >
      <div className="space-y-6">
        <DashboardStats
          summary={summary}
          currency={currency}
          loading={loading}
        />

        <DateRangeFilter
          preset={preset}
          startDate={startDate}
          endDate={endDate}
          onPresetChange={setPreset}
          onCustomDateChange={(start, end) => {
            setStartDate(start);
            setEndDate(end);
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3 text-sm">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-indigo-900">
            <span>
              Filtered Period Sales:{' '}
              <span className="font-bold">
                {formatCurrency(summary.filteredRevenue, currency)}
              </span>
            </span>
            <span className="text-emerald-800">
              Filtered Period Profit:{' '}
              <span className="font-bold">
                {formatCurrency(summary.filteredProfit, currency)}
              </span>
            </span>
            <span className="text-indigo-700">
              ({summary.filteredCount}{' '}
              {summary.filteredCount === 1 ? 'transaction' : 'transactions'})
            </span>
          </div>
          <Link
            href="/sales"
            className="inline-flex items-center gap-1 font-medium text-indigo-700 hover:text-indigo-900"
          >
            View all transactions
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-6 xl:grid-cols-2">
          <SalesChart
            data={trend}
            granularity={granularity}
            onGranularityChange={setGranularity}
            currency={currency}
            loading={loading}
          />
          <ServiceRevenueChart
            data={serviceRevenue}
            currency={currency}
            loading={loading}
          />
        </div>
      </div>
    </AppLayout>
  );
}
