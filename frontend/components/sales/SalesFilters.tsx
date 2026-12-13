'use client';

import React from 'react';
import { Search, ArrowUpDown, RotateCcw } from 'lucide-react';
import { ServiceItem } from '@/types';

interface SalesFiltersProps {
  search: string;
  serviceId: string;
  startDate: string;
  endDate: string;
  sortBy: 'saleDate' | 'amount';
  sortOrder: 'asc' | 'desc';
  services: ServiceItem[];
  onSearchChange: (val: string) => void;
  onServiceChange: (val: string) => void;
  onStartDateChange: (val: string) => void;
  onEndDateChange: (val: string) => void;
  onSortChange: (sortBy: 'saleDate' | 'amount', sortOrder: 'asc' | 'desc') => void;
  onReset: () => void;
}

export function SalesFilters({
  search,
  serviceId,
  startDate,
  endDate,
  sortBy,
  sortOrder,
  services,
  onSearchChange,
  onServiceChange,
  onStartDateChange,
  onEndDateChange,
  onSortChange,
  onReset,
}: SalesFiltersProps) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs">
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative lg:col-span-2">
          <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search customer, service, remarks..."
            className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          />
        </div>

        <select
          value={serviceId}
          onChange={(e) => onServiceChange(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          aria-label="Filter by service"
        >
          <option value="">All Services</option>
          {services.map((s) => (
            <option key={s._id} value={s._id}>
              {s.name}
            </option>
          ))}
        </select>

        <input
          type="date"
          value={startDate}
          onChange={(e) => onStartDateChange(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          aria-label="Start date"
        />

        <input
          type="date"
          value={endDate}
          onChange={(e) => onEndDateChange(e.target.value)}
          className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          aria-label="End date"
        />

        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <ArrowUpDown className="pointer-events-none absolute top-1/2 left-2.5 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
            <select
              value={`${sortBy}:${sortOrder}`}
              onChange={(e) => {
                const [field, order] = e.target.value.split(':') as [
                  'saleDate' | 'amount',
                  'asc' | 'desc',
                ];
                onSortChange(field, order);
              }}
              className="w-full rounded-lg border border-slate-300 bg-white py-2 pr-2 pl-8 text-sm text-slate-800 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              aria-label="Sort sales"
            >
              <option value="saleDate:desc">Newest Date</option>
              <option value="saleDate:asc">Oldest Date</option>
              <option value="amount:desc">Highest Amount</option>
              <option value="amount:asc">Lowest Amount</option>
            </select>
          </div>
          <button
            type="button"
            onClick={onReset}
            title="Reset filters"
            className="rounded-lg border border-slate-300 p-2 text-slate-600 hover:bg-slate-100"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
