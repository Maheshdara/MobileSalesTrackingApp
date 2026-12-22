'use client';

import React from 'react';
import Link from 'next/link';
import { Pencil, Trash2, Printer } from 'lucide-react';
import { SaleItem } from '@/types';
import {
  formatCurrency,
  formatDateDisplay,
  formatTimeIST,
} from '@/utils/format';

interface SalesTableProps {
  sales: SaleItem[];
  currency: string;
  selectedIds: string[];
  loading?: boolean;
  onToggleSelect: (id: string) => void;
  onToggleSelectAll: () => void;
  onEdit: (sale: SaleItem) => void;
  onDelete: (sale: SaleItem) => void;
}

export function SalesTable({
  sales,
  currency,
  selectedIds,
  loading,
  onToggleSelect,
  onToggleSelectAll,
  onEdit,
  onDelete,
}: SalesTableProps) {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
        Loading sales transactions...
      </div>
    );
  }

  if (sales.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-xs">
        <p className="text-sm font-medium text-slate-700">
          No sales transactions match your filters.
        </p>
        <p className="mt-1 text-xs text-slate-500">
          Try clearing the search or date range, or record a new sale.
        </p>
      </div>
    );
  }

  const allSelected =
    sales.length > 0 && sales.every((s) => selectedIds.includes(s._id));

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="w-10 px-4 py-3.5">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={onToggleSelectAll}
                  className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                  aria-label="Select all rows"
                />
              </th>
              <th className="px-4 py-3.5">Date &amp; Time (IST)</th>
              <th className="px-4 py-3.5">Service</th>
              <th className="px-4 py-3.5">Customer</th>
              <th className="px-4 py-3.5 text-right">Sales Amount</th>
              <th className="px-4 py-3.5 text-right">Profit (%)</th>
              <th className="px-4 py-3.5">Remarks</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {sales.map((sale) => {
              const isSelected = selectedIds.includes(sale._id);
              return (
                <tr
                  key={sale._id}
                  className={`hover:bg-slate-50/80 ${
                    isSelected ? 'bg-indigo-50/40' : ''
                  }`}
                >
                  <td className="px-4 py-3.5">
                    <input
                      type="checkbox"
                      checked={isSelected}
                      onChange={() => onToggleSelect(sale._id)}
                      className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
                      aria-label={`Select ${sale.serviceName}`}
                    />
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-700">
                    <div className="font-medium text-slate-900">
                      {formatDateDisplay(sale.saleDate)}
                    </div>
                    <div className="text-xs text-slate-500">
                      {formatTimeIST(sale.createdAt)}
                    </div>
                  </td>
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    {sale.serviceName}
                  </td>
                  <td className="px-4 py-3.5 text-slate-600">
                    {sale.customerName || (
                      <span className="text-slate-400">—</span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-slate-900">
                    {formatCurrency(sale.amount, currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium text-emerald-700">
                    {formatCurrency(sale.profitAmount ?? 0, currency)}{' '}
                    <span className="text-xs text-slate-500">
                      ({sale.profitPercentage ?? 0}%)
                    </span>
                  </td>
                  <td className="max-w-[180px] truncate px-4 py-3.5 text-slate-500">
                    {sale.remarks || <span className="text-slate-400">—</span>}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1">
                      <Link
                        href={`/invoices?saleIds=${sale._id}`}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-sky-50 hover:text-sky-600"
                        title="Print invoice"
                      >
                        <Printer className="h-4 w-4" />
                      </Link>
                      <button
                        type="button"
                        onClick={() => onEdit(sale)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                        title="Edit sale"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(sale)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-rose-50 hover:text-rose-600"
                        title="Delete sale"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
