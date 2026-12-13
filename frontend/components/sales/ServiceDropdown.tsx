'use client';

import React from 'react';
import { Briefcase } from 'lucide-react';
import { ServiceItem } from '@/types';
import { formatCurrency } from '@/utils/format';

interface ServiceDropdownProps {
  services: ServiceItem[];
  value: string;
  onChange: (serviceId: string) => void;
  currency: string;
  disabled?: boolean;
  error?: string;
}

export function ServiceDropdown({
  services,
  value,
  onChange,
  currency,
  disabled,
  error,
}: ServiceDropdownProps) {
  return (
    <div>
      <label
        htmlFor="service-select"
        className="mb-1.5 block text-sm font-medium text-slate-700"
      >
        Service <span className="text-rose-500">*</span>
      </label>
      <div className="relative">
        <Briefcase className="pointer-events-none absolute top-1/2 left-3 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
        <select
          id="service-select"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          disabled={disabled}
          className="w-full appearance-none rounded-lg border border-slate-300 bg-white py-2.5 pr-9 pl-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20 disabled:bg-slate-100"
        >
          <option value="">Select a service...</option>
          {services.map((service) => (
            <option key={service._id} value={service._id}>
              {service.name} ({formatCurrency(service.defaultPrice, currency)})
            </option>
          ))}
        </select>
      </div>
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}
