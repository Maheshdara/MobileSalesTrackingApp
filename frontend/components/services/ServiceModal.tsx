'use client';

import React from 'react';
import { X } from 'lucide-react';
import { ServiceItem } from '@/types';
import { ServiceForm } from './ServiceForm';

interface ServiceModalProps {
  open: boolean;
  editingService: ServiceItem | null;
  currency: string;
  submitting?: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    name: string;
    defaultPrice: number;
    defaultProfitPercentage: number;
    isActive: boolean;
    isDefault: boolean;
  }) => void;
}

export function ServiceModal({
  open,
  editingService,
  currency,
  submitting,
  onClose,
  onSubmit,
}: ServiceModalProps) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-lg font-semibold text-slate-900">
            {editingService ? 'Edit Service' : 'Add New Service'}
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <ServiceForm
          initialData={editingService}
          currency={currency}
          submitting={submitting}
          onCancel={onClose}
          onSubmit={onSubmit}
        />
      </div>
    </div>
  );
}
