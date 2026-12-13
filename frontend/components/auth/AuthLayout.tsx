'use client';

import React from 'react';
import { TrendingUp, ShieldCheck } from 'lucide-react';

export function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col justify-center bg-gradient-to-br from-slate-900 via-indigo-950 to-slate-900 px-4 py-10 sm:px-6 lg:px-8">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-8 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-500 text-white shadow-lg shadow-indigo-500/30">
            <TrendingUp className="h-6 w-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            Sales Entry & Tracking System
          </h1>
          <p className="mt-1.5 flex items-center justify-center gap-1.5 text-sm text-indigo-200">
            <ShieldCheck className="h-4 w-4" />
            Secure Admin Portal
          </p>
        </div>

        <div className="rounded-2xl border border-white/10 bg-white p-6 shadow-2xl sm:p-8">
          {children}
        </div>
      </div>
    </div>
  );
}
