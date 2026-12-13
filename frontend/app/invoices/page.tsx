'use client';

import React, { Suspense } from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { InvoiceBuilder } from '@/components/invoices/InvoiceBuilder';

export default function InvoicesPage() {
  return (
    <AppLayout
      title="Invoice Print"
      subtitle="Generate, preview, and print customer-facing invoices from recorded sales"
    >
      <Suspense
        fallback={
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
            Loading invoice builder...
          </div>
        }
      >
        <InvoiceBuilder />
      </Suspense>
    </AppLayout>
  );
}
