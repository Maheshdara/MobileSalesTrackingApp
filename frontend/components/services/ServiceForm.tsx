'use client';

import React, { useEffect, useState } from 'react';
import { z } from 'zod';
import { ServiceItem } from '@/types';
import { getCurrencySymbol } from '@/utils/format';

const serviceSchema = z.object({
  name: z.string().trim().min(2, 'Service name must be at least 2 characters'),
  defaultPrice: z.coerce
    .number()
    .min(0, 'Default price cannot be negative'),
  defaultProfitPercentage: z.coerce
    .number()
    .min(0, 'Default profit percentage cannot be negative')
    .max(100, 'Default profit percentage cannot exceed 100%'),
  isActive: z.boolean(),
  isDefault: z.boolean(),
});

interface ServiceFormProps {
  initialData?: ServiceItem | null;
  currency: string;
  submitting?: boolean;
  onCancel: () => void;
  onSubmit: (payload: {
    name: string;
    defaultPrice: number;
    defaultProfitPercentage: number;
    isActive: boolean;
    isDefault: boolean;
  }) => void;
}

export function ServiceForm({
  initialData,
  currency,
  submitting,
  onCancel,
  onSubmit,
}: ServiceFormProps) {
  const [name, setName] = useState('');
  const [defaultPrice, setDefaultPrice] = useState('');
  const [defaultProfitPercentage, setDefaultProfitPercentage] = useState('0');
  const [isActive, setIsActive] = useState(true);
  const [isDefault, setIsDefault] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialData) {
      setName(initialData.name);
      setDefaultPrice(String(initialData.defaultPrice));
      setDefaultProfitPercentage(
        String(initialData.defaultProfitPercentage ?? 0)
      );
      setIsActive(initialData.isActive);
      setIsDefault(Boolean(initialData.isDefault));
    } else {
      setName('');
      setDefaultPrice('');
      setDefaultProfitPercentage('15');
      setIsActive(true);
      setIsDefault(false);
    }
    setError(null);
  }, [initialData]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (defaultPrice.trim() === '') {
      setError('Default price is required');
      return;
    }

    if (defaultProfitPercentage.trim() === '') {
      setError('Default profit percentage is required');
      return;
    }

    const parsed = serviceSchema.safeParse({
      name,
      defaultPrice,
      defaultProfitPercentage,
      isActive: isDefault ? true : isActive,
      isDefault,
    });

    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message || 'Invalid service details');
      return;
    }

    onSubmit(parsed.data);
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {error && (
        <div className="rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div>
        <label className="mb-1.5 block text-sm font-medium text-slate-700">
          Service Name <span className="text-rose-500">*</span>
        </label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="e.g. Website Development"
          className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          required
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Default Price ({getCurrencySymbol(currency)}){' '}
            <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            step="any"
            value={defaultPrice}
            onChange={(e) => setDefaultPrice(e.target.value)}
            placeholder="15000"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            required
          />
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Default Profit Percentage (%) <span className="text-rose-500">*</span>
          </label>
          <input
            type="number"
            min="0"
            max="100"
            step="any"
            value={defaultProfitPercentage}
            onChange={(e) => setDefaultProfitPercentage(e.target.value)}
            placeholder="15"
            className="w-full rounded-lg border border-slate-300 px-3.5 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            required
          />
        </div>
      </div>

      <div className="space-y-2.5 rounded-lg border border-slate-200 bg-slate-50/70 p-3">
        <label className="flex items-center gap-2.5 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={isActive}
            onChange={(e) => {
              const checked = e.target.checked;
              setIsActive(checked);
              if (!checked) setIsDefault(false);
            }}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>Active (available in sales entry dropdown)</span>
        </label>

        <label className="flex items-center gap-2.5 text-sm text-slate-700">
          <input
            type="checkbox"
            checked={isDefault}
            onChange={(e) => {
              const checked = e.target.checked;
              setIsDefault(checked);
              if (checked) setIsActive(true);
            }}
            className="h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
          />
          <span>
            Set as Default Service{' '}
            <span className="text-xs text-slate-500">
              (auto-selected on Record New Sale)
            </span>
          </span>
        </label>
      </div>

      <div className="flex justify-end gap-2.5 pt-2">
        <button
          type="button"
          onClick={onCancel}
          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </button>
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          {submitting
            ? 'Saving...'
            : initialData
            ? 'Update Service'
            : 'Add Service'}
        </button>
      </div>
    </form>
  );
}
