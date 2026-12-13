'use client';

import React from 'react';
import { CalendarDays } from 'lucide-react';

export type ReportPeriod = 'daily' | 'weekly' | 'monthly' | 'custom';

interface ReportFiltersProps {
  period: ReportPeriod;
  startDate: string;
  endDate: string;
  onPeriodChange: (period: ReportPeriod) => void;
  onCustomDateChange: (start: string, end: string) => void;
}

const PERIODS: { key: ReportPeriod; label: string }[] = [
  { key: 'daily', label: 'Daily (Today)' },
  { key: 'weekly', label: 'Weekly (7 Days)' },
  { key: 'monthly', label: 'Monthly (30 Days)' },
  { key: 'custom', label: 'Custom Range' },
];

export function ReportFilters({
  period,
  startDate,
  endDate,
  onPeriodChange,
  onCustomDateChange,
}: ReportFiltersProps) {
  return (
    <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:flex-row lg:items-center lg:justify-between">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 inline-flex items-center gap-1.5 text-sm font-medium text-slate-600">
          <CalendarDays className="h-4 w-4 text-slate-400" />
          Report Period:
        </span>
        {PERIODS.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => onPeriodChange(p.key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition sm:text-sm ${
              period === p.key
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {period === 'custom' && (
        <div className="flex flex-wrap items-center gap-2">
          <input
            type="date"
            value={startDate}
            onChange={(e) => onCustomDateChange(e.target.value, endDate)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-800 outline-none focus:border-indigo-500"
          />
          <span className="text-xs text-slate-500">to</span>
          <input
            type="date"
            value={endDate}
            onChange={(e) => onCustomDateChange(startDate, e.target.value)}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm text-slate-800 outline-none focus:border-indigo-500"
          />
        </div>
      )}
    </div>
  );
}
