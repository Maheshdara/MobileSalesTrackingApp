'use client';

import React from 'react';
import { Calendar } from 'lucide-react';

interface SalesDatePickerProps {
  value: string;
  onChange: (val: string) => void;
  error?: string;
}

export function SalesDatePicker({
  value,
  onChange,
  error,
}: SalesDatePickerProps) {
  return (
    <div>
      <label
        htmlFor="sales-date"
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        Sales Date <span className="text-rose-500">*</span>
      </label>
      <div className="relative">
        <Calendar className="pointer-events-none absolute top-1/2 left-3 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
        <input
          id="sales-date"
          type="date"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
        />
      </div>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
