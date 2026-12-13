'use client';

import React from 'react';
import {
  Calendar,
  TrendingUp,
  CalendarRange,
  Receipt,
  Wallet,
} from 'lucide-react';
import { DashboardSummary } from '@/types';
import { formatCurrency } from '@/utils/format';

interface DashboardStatsProps {
  summary: DashboardSummary;
  currency: string;
  loading?: boolean;
}

export function DashboardStats({
  summary,
  currency,
  loading,
}: DashboardStatsProps) {
  const cards = [
    {
      title: "Today's Sales",
      value: formatCurrency(summary.todaySales, currency),
      profitText: `Profit: ${formatCurrency(summary.todayProfit, currency)}`,
      subtext: `${summary.todayCount} ${
        summary.todayCount === 1 ? 'entry' : 'entries'
      } today`,
      icon: Calendar,
      accent: 'bg-indigo-50 text-indigo-600',
    },
    {
      title: "This Week's Sales",
      value: formatCurrency(summary.weekSales, currency),
      profitText: `Profit: ${formatCurrency(summary.weekProfit, currency)}`,
      subtext: `${summary.weekCount} ${
        summary.weekCount === 1 ? 'entry' : 'entries'
      } this week`,
      icon: TrendingUp,
      accent: 'bg-sky-50 text-sky-600',
    },
    {
      title: "This Month's Sales",
      value: formatCurrency(summary.monthSales, currency),
      profitText: `Profit: ${formatCurrency(summary.monthProfit, currency)}`,
      subtext: `${summary.monthCount} ${
        summary.monthCount === 1 ? 'entry' : 'entries'
      } this month`,
      icon: CalendarRange,
      accent: 'bg-amber-50 text-amber-600',
    },
    {
      title: 'Total Profit (All Time)',
      value: formatCurrency(summary.totalProfitAllTime, currency),
      profitText: `From ${formatCurrency(
        summary.totalRevenueAllTime,
        currency
      )} sales`,
      subtext: `${summary.totalSalesEntries.toLocaleString()} total entries`,
      icon: Wallet,
      accent: 'bg-emerald-50 text-emerald-600',
    },
    {
      title: 'Total Sales Entries',
      value: summary.totalSalesEntries.toLocaleString(),
      profitText: `Total Sales: ${formatCurrency(
        summary.totalRevenueAllTime,
        currency
      )}`,
      subtext: `Total Profit: ${formatCurrency(
        summary.totalProfitAllTime,
        currency
      )}`,
      icon: Receipt,
      accent: 'bg-violet-50 text-violet-600',
    },
  ];

  return (
    <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-5">
      {cards.map((card) => {
        const Icon = card.icon;
        return (
          <div
            key={card.title}
            className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  {card.title}
                </p>
                {loading ? (
                  <div className="mt-2 h-7 w-28 animate-pulse rounded bg-slate-200" />
                ) : (
                  <p className="mt-1.5 text-xl font-bold text-slate-900">
                    {card.value}
                  </p>
                )}
                <p className="mt-1 text-xs font-semibold text-emerald-700">
                  {card.profitText}
                </p>
                <p className="mt-0.5 text-xs text-slate-500">{card.subtext}</p>
              </div>
              <div
                className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${card.accent}`}
              >
                <Icon className="h-4.5 w-4.5" />
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
