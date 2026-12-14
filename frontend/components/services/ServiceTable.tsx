'use client';

import React from 'react';
import { Pencil, Power, Star, Trash2 } from 'lucide-react';
import { ServiceItem } from '@/types';
import { formatCurrency, formatDateDisplay } from '@/utils/format';

interface ServiceTableProps {
  services: ServiceItem[];
  currency: string;
  loading?: boolean;
  onEdit: (service: ServiceItem) => void;
  onToggleStatus: (service: ServiceItem) => void;
  onToggleDefault: (service: ServiceItem) => void;
  onDelete: (service: ServiceItem) => void;
}

export function ServiceTable({
  services,
  currency,
  loading,
  onEdit,
  onToggleStatus,
  onToggleDefault,
  onDelete,
}: ServiceTableProps) {
  if (loading) {
    return (
      <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 shadow-xs">
        Loading services...
      </div>
    );
  }

  if (services.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-xs">
        <p className="text-sm font-medium text-slate-700">No services yet.</p>
        <p className="mt-1 text-xs text-slate-500">
          Add your first service to start recording sales.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-500">
            <tr>
              <th className="px-4 py-3.5">Service Name</th>
              <th className="px-4 py-3.5 text-right">Default Price</th>
              <th className="px-4 py-3.5 text-right">Default Profit %</th>
              <th className="px-4 py-3.5 text-center">Sales Count</th>
              <th className="px-4 py-3.5 text-center">Status</th>
              <th className="px-4 py-3.5">Created</th>
              <th className="px-4 py-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {services.map((service) => {
              const referenced = (service.salesCount ?? 0) > 0;
              return (
                <tr key={service._id} className="hover:bg-slate-50/80">
                  <td className="px-4 py-3.5 font-medium text-slate-900">
                    <div className="flex flex-wrap items-center gap-2">
                      <span>{service.name}</span>
                      {service.isDefault && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                          <Star className="h-3 w-3 fill-indigo-600" />
                          Default
                        </span>
                      )}
                    </div>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-semibold text-slate-800">
                    {formatCurrency(service.defaultPrice, currency)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right font-medium text-emerald-700">
                    {service.defaultProfitPercentage ?? 0}%
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-center text-slate-600">
                    {service.salesCount ?? 0}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-center">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium ${
                        service.isActive
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-slate-200 text-slate-600'
                      }`}
                    >
                      {service.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-slate-500">
                    {formatDateDisplay(service.createdAt)}
                  </td>
                  <td className="whitespace-nowrap px-4 py-3.5 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onToggleDefault(service)}
                        className={`rounded-lg p-1.5 ${
                          service.isDefault
                            ? 'bg-indigo-50 text-indigo-600 hover:bg-indigo-100'
                            : 'text-slate-400 hover:bg-indigo-50 hover:text-indigo-600'
                        }`}
                        title={
                          service.isDefault
                            ? 'Remove as default service'
                            : 'Set as default service for new sales'
                        }
                      >
                        <Star
                          className={`h-4 w-4 ${
                            service.isDefault ? 'fill-indigo-600' : ''
                          }`}
                        />
                      </button>
                      <button
                        type="button"
                        onClick={() => onEdit(service)}
                        className="rounded-lg p-1.5 text-slate-500 hover:bg-indigo-50 hover:text-indigo-600"
                        title="Edit service"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onToggleStatus(service)}
                        className={`rounded-lg p-1.5 ${
                          service.isActive
                            ? 'text-amber-600 hover:bg-amber-50'
                            : 'text-emerald-600 hover:bg-emerald-50'
                        }`}
                        title={
                          service.isActive
                            ? 'Deactivate service'
                            : 'Activate service'
                        }
                      >
                        <Power className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onDelete(service)}
                        className={`rounded-lg p-1.5 ${
                          referenced
                            ? 'cursor-not-allowed text-slate-300'
                            : 'text-slate-500 hover:bg-rose-50 hover:text-rose-600'
                        }`}
                        title={
                          referenced
                            ? 'Referenced by sales entries — deactivate instead'
                            : 'Delete unused service'
                        }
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
