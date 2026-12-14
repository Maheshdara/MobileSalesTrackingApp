'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { z } from 'zod';
import toast from 'react-hot-toast';
import {
  CheckCircle2,
  RotateCcw,
  User,
  Phone,
  FileText,
  Percent,
  CreditCard,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { serviceApi } from '@/services/serviceApi';
import { salesApi } from '@/services/salesApi';
import { extractApiError } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { ServiceItem } from '@/types';
import {
  formatCurrency,
  getCurrencySymbol,
  toInputDateValue,
} from '@/utils/format';
import { ServiceDropdown } from './ServiceDropdown';
import { AmountInput } from './AmountInput';
import { SalesDatePicker } from './SalesDatePicker';

const salesFormSchema = z.object({
  serviceId: z.string().min(1, 'Please select a service'),
  amount: z.coerce.number().min(0, 'Sales amount must be 0 or greater'),
  profitPercentage: z.coerce
    .number()
    .min(0, 'Profit percentage cannot be negative'),
  profitAmount: z.coerce.number().min(0, 'Profit amount cannot be negative'),
  saleDate: z.string().min(1, 'Please select a sales date'),
  customerName: z.string().trim().optional(),
  customerPhone: z.string().trim().optional(),
  remarks: z.string().trim().optional(),
  paymentDetails: z.string().trim().optional(),
});

const computeProfitAmount = (amountStr: string, pctStr: string): string => {
  if (amountStr.trim() === '') return '';
  const amt = Number(amountStr);
  const pct = Number(pctStr || '0');
  if (Number.isNaN(amt) || Number.isNaN(pct)) return '';
  return String(Math.round(((amt * pct) / 100) * 100) / 100);
};

const computeProfitPercentage = (
  amountStr: string,
  profitAmtStr: string
): string => {
  if (profitAmtStr.trim() === '') return '0';
  const amt = Number(amountStr);
  const profitAmt = Number(profitAmtStr);
  if (Number.isNaN(amt) || amt <= 0 || Number.isNaN(profitAmt)) return '0';
  return String(Math.round(((profitAmt / amt) * 100) * 100) / 100);
};

export function SalesEntryForm() {
  const { businessSettings } = useAuth();
  const currency = businessSettings.currency || 'INR';
  const currencySymbol = getCurrencySymbol(currency);

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loadingServices, setLoadingServices] = useState(true);

  const [serviceId, setServiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [profitPercentage, setProfitPercentage] = useState('0');
  const [profitAmount, setProfitAmount] = useState('');
  const [saleDate, setSaleDate] = useState('');
  const [showMore, setShowMore] = useState(false);
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [remarks, setRemarks] = useState('');
  const [paymentDetails, setPaymentDetails] = useState('');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setSaleDate(toInputDateValue());
  }, []);

  const applyServiceDefaults = (found?: ServiceItem) => {
    if (found) {
      const nextAmt =
        found.defaultPrice > 0 ? String(found.defaultPrice) : '';
      const nextPct = String(found.defaultProfitPercentage ?? 0);
      setServiceId(found._id);
      setAmount(nextAmt);
      setProfitPercentage(nextPct);
      setProfitAmount(computeProfitAmount(nextAmt, nextPct));
      setErrors((prev) => ({
        ...prev,
        serviceId: '',
        amount: '',
        profitPercentage: '',
        profitAmount: '',
      }));
    } else {
      setServiceId('');
      setAmount('');
      setProfitPercentage('0');
      setProfitAmount('');
    }
  };

  useEffect(() => {
    const loadServices = async () => {
      try {
        setLoadingServices(true);
        const list = await serviceApi.getActive();
        setServices(list);
        const defaultService = list.find((s) => s.isDefault);
        if (defaultService) {
          applyServiceDefaults(defaultService);
        }
      } catch (error) {
        toast.error(extractApiError(error, 'Failed to load active services'));
      } finally {
        setLoadingServices(false);
      }
    };
    loadServices();
  }, []);

  const selectedService = services.find((s) => s._id === serviceId);

  const handleServiceChange = (nextServiceId: string) => {
    const found = services.find((s) => s._id === nextServiceId);
    applyServiceDefaults(found);
  };

  const handleAmountChange = (nextAmount: string) => {
    setAmount(nextAmount);
    setProfitAmount(computeProfitAmount(nextAmount, profitPercentage));
    setErrors((prev) => ({ ...prev, amount: '', profitAmount: '' }));
  };

  const handleProfitPercentageChange = (nextPct: string) => {
    setProfitPercentage(nextPct);
    setProfitAmount(computeProfitAmount(amount, nextPct));
    setErrors((prev) => ({ ...prev, profitPercentage: '', profitAmount: '' }));
  };

  const handleProfitAmountChange = (nextProfitAmt: string) => {
    setProfitAmount(nextProfitAmt);
    setProfitPercentage(computeProfitPercentage(amount, nextProfitAmt));
    setErrors((prev) => ({ ...prev, profitPercentage: '', profitAmount: '' }));
  };

  const resetForm = () => {
    const defaultService = services.find((s) => s.isDefault);
    applyServiceDefaults(defaultService);
    setSaleDate(toInputDateValue());
    setCustomerName('');
    setCustomerPhone('');
    setRemarks('');
    setPaymentDetails('');
    setErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});

    if (amount.trim() === '') {
      setErrors({ amount: 'Sales amount is required' });
      return;
    }

    const parsed = salesFormSchema.safeParse({
      serviceId,
      amount,
      profitPercentage: profitPercentage.trim() === '' ? 0 : profitPercentage,
      profitAmount: profitAmount.trim() === '' ? 0 : profitAmount,
      saleDate,
      customerName,
      customerPhone,
      remarks,
      paymentDetails,
    });

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] || 'form');
        if (!nextErrors[key]) nextErrors[key] = issue.message;
      });
      setErrors(nextErrors);
      toast.error(parsed.error.issues[0]?.message || 'Please check form inputs');
      return;
    }

    try {
      setSubmitting(true);
      await salesApi.create(parsed.data);
      toast.success('Sales entry saved successfully!');
      resetForm();
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to save sales entry'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="mx-auto max-w-2xl">
      <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-xs sm:p-8">
        <div className="mb-6 flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Record New Sale
            </h2>
            <p className="text-sm text-slate-500">
              Select a service, enter amount or profit, and save your sale.
            </p>
          </div>
          <Link
            href="/services"
            className="text-xs font-medium text-indigo-600 hover:text-indigo-800"
          >
            Manage Services →
          </Link>
        </div>

        {!loadingServices && services.length === 0 ? (
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-5 text-center">
            <p className="text-sm font-medium text-amber-900">
              No active services found.
            </p>
            <p className="mt-1 text-xs text-amber-700">
              Add or activate a service first before recording sales.
            </p>
            <Link
              href="/services"
              className="mt-3 inline-flex rounded-lg bg-amber-600 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-700"
            >
              Go to Service Management
            </Link>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-5" noValidate>
            <ServiceDropdown
              services={services}
              value={serviceId}
              onChange={handleServiceChange}
              currency={currency}
              disabled={loadingServices}
              error={errors.serviceId}
            />

            {selectedService && (
              <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-indigo-100 bg-indigo-50/70 px-4 py-2.5 text-xs text-indigo-900">
                <span>
                  Selected: <strong>{selectedService.name}</strong>
                </span>
                <span>
                  Default Price:{' '}
                  <strong>
                    {selectedService.defaultPrice > 0
                      ? formatCurrency(selectedService.defaultPrice, currency)
                      : 'Custom (Enter Amount)'}
                  </strong>{' '}
                  · Default Profit:{' '}
                  <strong>{selectedService.defaultProfitPercentage ?? 0}%</strong>
                </span>
              </div>
            )}

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
              <AmountInput
                value={amount}
                onChange={handleAmountChange}
                defaultPrice={selectedService?.defaultPrice}
                currency={currency}
                error={errors.amount}
              />

              <SalesDatePicker
                value={saleDate}
                onChange={(val) => {
                  setSaleDate(val);
                  setErrors((prev) => ({ ...prev, saleDate: '' }));
                }}
                error={errors.saleDate}
              />
            </div>

            <div className="grid grid-cols-1 gap-5 rounded-xl border border-emerald-100 bg-emerald-50/50 p-4 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 flex items-center justify-between gap-2">
                  <label
                    htmlFor="profit-percentage"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Profit Percentage (%)
                  </label>
                  {selectedService && (
                    <span className="text-xs text-slate-500">
                      Default: {selectedService.defaultProfitPercentage ?? 0}%
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Percent className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    id="profit-percentage"
                    type="number"
                    min="0"
                    step="any"
                    value={profitPercentage}
                    onChange={(e) => handleProfitPercentageChange(e.target.value)}
                    placeholder="15"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-9 text-sm font-medium text-slate-900 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                {errors.profitPercentage && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.profitPercentage}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profit-amount"
                  className="mb-1.5 block text-sm font-medium text-slate-700"
                >
                  Calculated Profit Amount ({currencySymbol})
                </label>
                <div className="relative">
                  <span className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-sm font-semibold text-emerald-700">
                    {currencySymbol}
                  </span>
                  <input
                    id="profit-amount"
                    type="number"
                    min="0"
                    step="any"
                    value={profitAmount}
                    onChange={(e) => handleProfitAmountChange(e.target.value)}
                    placeholder="0"
                    className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-9 text-sm font-semibold text-emerald-800 outline-none transition focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20"
                  />
                </div>
                {errors.profitAmount && (
                  <p className="mt-1 text-xs text-rose-600">
                    {errors.profitAmount}
                  </p>
                )}
              </div>
            </div>

            {showMore && (
              <div className="space-y-4 rounded-xl border border-slate-200 bg-slate-50/70 p-4">
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="customer-name"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Customer Name{' '}
                      <span className="text-xs text-slate-400">(Optional)</span>
                    </label>
                    <div className="relative">
                      <User className="pointer-events-none absolute top-1/2 left-3 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                      <input
                        id="customer-name"
                        type="text"
                        value={customerName}
                        onChange={(e) => setCustomerName(e.target.value)}
                        placeholder="e.g. ABC Company"
                        className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>

                  <div>
                    <label
                      htmlFor="customer-phone"
                      className="mb-1.5 block text-sm font-medium text-slate-700"
                    >
                      Customer Phone{' '}
                      <span className="text-xs text-slate-400">(Optional)</span>
                    </label>
                    <div className="relative">
                      <Phone className="pointer-events-none absolute top-1/2 left-3 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                      <input
                        id="customer-phone"
                        type="tel"
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="e.g. +91 98765 43210"
                        className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="payment-details"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Payment Details{' '}
                    <span className="text-xs text-slate-400">(Optional)</span>
                  </label>
                  <div className="relative">
                    <CreditCard className="pointer-events-none absolute top-1/2 left-3 h-4.5 w-4.5 -translate-y-1/2 text-slate-400" />
                    <input
                      id="payment-details"
                      type="text"
                      value={paymentDetails}
                      onChange={(e) => setPaymentDetails(e.target.value)}
                      placeholder="e.g. UPI - Paid in full"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="remarks"
                    className="mb-1.5 block text-sm font-medium text-slate-700"
                  >
                    Remarks{' '}
                    <span className="text-xs text-slate-400">(Optional)</span>
                  </label>
                  <div className="relative">
                    <FileText className="pointer-events-none absolute top-3 left-3 h-4.5 w-4.5 text-slate-400" />
                    <textarea
                      id="remarks"
                      rows={2}
                      value={remarks}
                      onChange={(e) => setRemarks(e.target.value)}
                      placeholder="e.g. Advance payment"
                      className="w-full rounded-lg border border-slate-300 bg-white py-2.5 pr-3.5 pl-10 text-sm text-slate-900 outline-none transition focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/20"
                    />
                  </div>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
              <button
                type="button"
                onClick={() => setShowMore((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-slate-50 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 sm:text-sm"
              >
                {showMore ? (
                  <>
                    <ChevronUp className="h-4 w-4" />
                    View Less
                  </>
                ) : (
                  <>
                    <ChevronDown className="h-4 w-4" />
                    View More
                  </>
                )}
              </button>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={resetForm}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  <RotateCcw className="h-4 w-4" />
                  Reset
                </button>
                <button
                  type="submit"
                  disabled={submitting || loadingServices}
                  className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <CheckCircle2 className="h-4 w-4" />
                  <span>{submitting ? 'Saving...' : 'Save Sales Entry'}</span>
                </button>
              </div>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
