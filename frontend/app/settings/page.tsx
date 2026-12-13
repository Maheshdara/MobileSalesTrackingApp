'use client';

import React from 'react';
import { LogOut } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ProfileForm } from '@/components/settings/ProfileForm';
import { ChangePasswordForm } from '@/components/settings/ChangePasswordForm';
import { BusinessSettings } from '@/components/settings/BusinessSettings';
import { useAuth } from '@/hooks/useAuth';

export default function SettingsPage() {
  const { logout } = useAuth();

  return (
    <AppLayout
      title="Settings"
      subtitle="Manage your profile, password, and business configuration"
    >
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <ProfileForm />
          <ChangePasswordForm />
        </div>

        <BusinessSettings />

        <div className="flex items-center justify-between rounded-xl border border-rose-200 bg-rose-50/70 p-5">
          <div>
            <h3 className="text-sm font-semibold text-rose-900">
              Sign Out of Session
            </h3>
            <p className="text-xs text-rose-700">
              Clear your secure authentication cookie and return to login.
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
          >
            <LogOut className="h-4 w-4" />
            Logout
          </button>
        </div>
      </div>
    </AppLayout>
  );
}
