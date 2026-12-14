'use client';

import React from 'react';
import { getCurrencySymbol } from '@/utils/format';

interface AmountInputProps {
  value: string;
  onChange: (val: string) => void;
  defaultPrice?: number;
  currency: string;
  error?: string;
}

export function AmountInput({
  value,
  onChange,
  defaultPrice,
  currency,
  error,
}: AmountInputProps) {
  const symbol = getCurrencySymbol(currency);

  return (
    <div>
      <div className="mb-1.5 flex items-center justify-between gap-2">
        <label
          htmlFor="sales-amount"
          className="block text-sm font-medium text-slate-700"
        >
          Sales Amount <span className="text-rose-500">*</span>
        </label>
        {defaultPrice !== undefined && defaultPrice > 0 && (
          <span className="text-xs text-slate-500">
            Default: {symbol}
            {defaultPrice.toLocaleString('en-IN')}
          </span>
        )}
      </div>
      <div className="relative">
        <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-slate-500">
          {symbol}
        </span>
        <input
          id="sales-amount"
          type="number"
          min="0"
          step="any"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Enter amount"
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-9 text-sm font-medium text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>
      <p className="mt-1 text-xs text-slate-500">
        Auto-filled from service default price; you may adjust this amount for this transaction.
      </p>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
