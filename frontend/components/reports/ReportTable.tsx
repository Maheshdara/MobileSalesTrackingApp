'use client';

import React from 'react';
import { SaleItem } from '@/types';
import { formatCurrency, formatDateDisplay } from '@/utils/format';

interface ReportTableProps {
  sales: SaleItem[];
  currency: string;
  loading?: boolean;
}

export function ReportTable({ sales, currency, loading }: ReportTableProps) {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
        Generating report...
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="border-b border-slate-200 px-4 py-3">
        <h3 className="text-sm font-semibold text-slate-900">
          Detailed Sales & Profit Transactions ({sales.length})
        </h3>
      </div>
      {sales.length === 0 ? (
        <div className="p-8 text-center text-sm text-slate-400">
          No transactions recorded for this period.
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
            <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Service</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3 text-right">Sales Amount</th>
                <th className="px-4 py-3 text-right">Profit %</th>
                <th className="px-4 py-3 text-right">Profit Amount</th>
                <th className="px-4 py-3">Remarks</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {sales.map((sale) => (
                <tr key={sale._id} className="hover:bg-slate-50">
                  <td className="whitespace-nowrap px-4 py-3 text-slate-700">
                    {formatDateDisplay(sale.saleDate)}
                  </td>
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {sale.serviceName}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {sale.customerName || '—'}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">
                    {formatCurrency(sale.amount, currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right text-slate-600">
                    {sale.profitPercentage ?? 0}%
                  </td>
                  <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-emerald-700">
                    {formatCurrency(sale.profitAmount ?? 0, currency)}
                  </td>
                  <td className="max-w-[200px] truncate px-4 py-3 text-slate-500">
                    {sale.remarks || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
