'use client';

import React, { useEffect, useState } from 'react';
import { z } from 'zod';
import toast from 'react-hot-toast';
import { Building2, MapPin, Phone, FileBadge, Image as ImageIcon, Save } from 'lucide-react';
import { userApi } from '@/services/userApi';
import { extractApiError } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';

const businessSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, 'Business name must be at least 2 characters'),
  currency: z.string().min(1, 'Currency is required'),
  shopAddress: z.string().trim().optional().default(''),
  contactNumber: z.string().trim().optional().default(''),
  gstNumber: z.string().trim().optional().default(''),
  shopLogo: z.string().trim().optional().default(''),
});

export function BusinessSettings() {
  const { businessSettings, updateBusinessSettings } = useAuth();
  const [businessName, setBusinessName] = useState(
    businessSettings.businessName || ''
  );
  const [currency, setCurrency] = useState(
    businessSettings.currency || 'INR'
  );
  const [shopAddress, setShopAddress] = useState(
    businessSettings.shopAddress || ''
  );
  const [contactNumber, setContactNumber] = useState(
    businessSettings.contactNumber || ''
  );
  const [gstNumber, setGstNumber] = useState(businessSettings.gstNumber || '');
  const [shopLogo, setShopLogo] = useState(businessSettings.shopLogo || '');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setBusinessName(businessSettings.businessName || '');
    setCurrency(businessSettings.currency || 'INR');
    setShopAddress(businessSettings.shopAddress || '');
    setContactNumber(businessSettings.contactNumber || '');
    setGstNumber(businessSettings.gstNumber || '');
    setShopLogo(businessSettings.shopLogo || '');
  }, [businessSettings]);

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      toast.error('Please choose a logo image smaller than 512 KB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setShopLogo(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = businessSchema.safeParse({
      businessName,
      currency,
      shopAddress,
      contactNumber,
      gstNumber,
      shopLogo,
    });
    if (!parsed.success) {
      toast.error(
        parsed.error.issues[0]?.message || 'Invalid business settings'
      );
      return;
    }

    try {
      setSaving(true);
      const updated = await userApi.updateBusinessSettings(parsed.data);
      updateBusinessSettings(updated);
      toast.success('Business & shop details saved');
    } catch (error) {
      toast.error(
        extractApiError(error, 'Failed to update business settings')
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
    >
      <h2 className="text-base font-semibold text-slate-900">
        Business & Invoice Shop Details
      </h2>
      <p className="mt-0.5 text-xs text-slate-500">
        Configure your shop details, default currency, GST number, and logo for invoices.
      </p>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Shop / Business Name
          </label>
          <div className="relative">
            <Building2 className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
              required
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Currency
          </label>
          <select
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
          </select>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Contact Number
          </label>
          <div className="relative">
            <Phone className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={contactNumber}
              onChange={(e) => setContactNumber(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div>
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            GST Number <span className="text-xs text-slate-400">(Optional)</span>
          </label>
          <div className="relative">
            <FileBadge className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={gstNumber}
              onChange={(e) => setGstNumber(e.target.value)}
              placeholder="29ABCDE1234F1Z5"
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Shop Address
          </label>
          <div className="relative">
            <MapPin className="pointer-events-none absolute top-3 left-3 h-4 w-4 text-slate-400" />
            <textarea
              rows={2}
              value={shopAddress}
              onChange={(e) => setShopAddress(e.target.value)}
              placeholder="123 Main Street, City, State - PIN"
              className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
            />
          </div>
        </div>

        <div className="sm:col-span-2">
          <label className="mb-1.5 block text-sm font-medium text-slate-700">
            Shop Logo <span className="text-xs text-slate-400">(Optional URL or upload)</span>
          </label>
          <div className="flex flex-wrap items-center gap-3">
            <div className="relative flex-1 min-w-[200px]">
              <ImageIcon className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={shopLogo}
                onChange={(e) => setShopLogo(e.target.value)}
                placeholder="https://example.com/logo.png or upload image"
                className="w-full rounded-lg border border-slate-300 py-2 pr-3 pl-9 text-sm text-slate-900 outline-none focus:border-indigo-500"
              />
            </div>
            <label className="cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100">
              Upload Logo
              <input
                type="file"
                accept="image/*"
                onChange={handleLogoFileChange}
                className="hidden"
              />
            </label>
            {shopLogo && (
              <button
                type="button"
                onClick={() => setShopLogo('')}
                className="text-xs font-medium text-rose-600 hover:underline"
              >
                Remove
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="mt-5 flex justify-end">
        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          <span>{saving ? 'Saving...' : 'Save Business Settings'}</span>
        </button>
      </div>
    </form>
  );
}
