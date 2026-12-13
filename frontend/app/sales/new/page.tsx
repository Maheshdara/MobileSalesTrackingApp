'use client';

import React from 'react';
import { AppLayout } from '@/components/layout/AppLayout';
import { SalesEntryForm } from '@/components/sales/SalesEntryForm';

export default function NewSalePage() {
  return (
    <AppLayout
      title="New Sales Entry"
      subtitle="Primary entry workflow for recording service transactions"
    >
      <SalesEntryForm />
    </AppLayout>
  );
}
