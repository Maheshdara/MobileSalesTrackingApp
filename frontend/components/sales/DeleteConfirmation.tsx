'use client';

import React from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { SaleItem } from '@/types';
import { formatCurrency, formatDateDisplay } from '@/utils/format';

interface DeleteConfirmationProps {
  sale: SaleItem | null;
  bulkCount?: number;
  currency: string;
  deleting?: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function DeleteConfirmation({
  sale,
  bulkCount = 0,
  currency,
  deleting,
  onCancel,
  onConfirm,
}: DeleteConfirmationProps) {
  const isBulk = !sale && bulkCount > 0;
  if (!sale && !isBulk) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-rose-100 text-rose-600">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-base font-semibold text-slate-900">
                {isBulk
                  ? `Delete ${bulkCount} Selected ${
                      bulkCount === 1 ? 'Entry' : 'Entries'
                    }`
                  : 'Delete Sales Entry'}
              </h3>
              <p className="text-xs text-slate-500">
                This action cannot be undone.
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onCancel}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {isBulk ? (
          <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50/70 p-3.5 text-sm text-rose-900">
            Are you sure you want to permanently delete{' '}
            <strong>{bulkCount}</strong> selected sales{' '}
            {bulkCount === 1 ? 'entry' : 'entries'}?
          </div>
        ) : (
          sale && (
            <div className="mt-4 rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-700">
              <p>
                <strong>Service:</strong> {sale.serviceName}
              </p>
              <p>
                <strong>Amount:</strong> {formatCurrency(sale.amount, currency)}
              </p>
              <p>
                <strong>Date:</strong> {formatDateDisplay(sale.saleDate)}
              </p>
              {sale.customerName && (
                <p>
                  <strong>Customer:</strong> {sale.customerName}
                </p>
              )}
            </div>
          )
        )}

        <div className="mt-5 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            disabled={deleting}
            className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={deleting}
            className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700 disabled:opacity-60"
          >
            {deleting
              ? 'Deleting...'
              : isBulk
              ? `Delete All (${bulkCount})`
              : 'Delete Entry'}
          </button>
        </div>
      </div>
    </div>
  );
}
