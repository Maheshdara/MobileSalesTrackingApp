'use client';

import React from 'react';
import { IndianRupee, Receipt, TrendingUp, Wallet } from 'lucide-react';
import { ServiceReportRow } from '@/types';
import { formatCurrency } from '@/utils/format';

interface ReportSummaryProps {
  totalRevenue: number;
  totalProfit: number;
  profitMargin: number;
  totalTransactions: number;
  averageSale: number;
  averageProfit: number;
  serviceSummary: ServiceReportRow[];
  currency: string;
}

export function ReportSummary({
  totalRevenue,
  totalProfit,
  profitMargin,
  totalTransactions,
  averageSale,
  averageProfit,
  serviceSummary,
  currency,
}: ReportSummaryProps) {
  return (
    <div className="space-y-5">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Total Sales
            </span>
            <IndianRupee className="h-5 w-5 text-indigo-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(totalRevenue, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Avg sale: {formatCurrency(averageSale, currency)}
          </p>
        </div>

        <div className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-emerald-800">
              Total Profit
            </span>
            <Wallet className="h-5 w-5 text-emerald-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-900">
            {formatCurrency(totalProfit, currency)}
          </p>
          <p className="mt-1 text-xs text-emerald-700">
            Margin: {profitMargin}% · Avg profit:{' '}
            {formatCurrency(averageProfit, currency)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Total Transactions
            </span>
            <Receipt className="h-5 w-5 text-sky-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {totalTransactions.toLocaleString()}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Recorded entries in period
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium text-slate-500">
              Average Profit / Sale
            </span>
            <TrendingUp className="h-5 w-5 text-amber-600" />
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {formatCurrency(averageProfit, currency)}
          </p>
          <p className="mt-1 text-xs text-slate-500">
            Effective margin: {profitMargin}%
          </p>
        </div>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
        <div className="border-b border-slate-200 px-4 py-3">
          <h3 className="text-sm font-semibold text-slate-900">
            Service-wise Sales & Profit Summary
          </h3>
        </div>
        {serviceSummary.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-400">
            No service breakdown available for this period.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3">Service</th>
                  <th className="px-4 py-3 text-right">Transactions</th>
                  <th className="px-4 py-3 text-right">Avg Sale</th>
                  <th className="px-4 py-3 text-right">Avg Profit %</th>
                  <th className="px-4 py-3 text-right">Total Sales</th>
                  <th className="px-4 py-3 text-right">Total Profit</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {serviceSummary.map((row) => (
                  <tr key={row.serviceName} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {row.serviceName}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {row.transactions}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {formatCurrency(row.averageAmount, currency)}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-600">
                      {row.avgProfitPercentage ?? 0}%
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-slate-900">
                      {formatCurrency(row.totalRevenue, currency)}
                    </td>
                    <td className="px-4 py-3 text-right font-semibold text-emerald-700">
                      {formatCurrency(row.totalProfit ?? 0, currency)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
