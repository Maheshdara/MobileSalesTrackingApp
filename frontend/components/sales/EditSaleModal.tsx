'use client';

import React, { useEffect, useState } from 'react';
import { X } from 'lucide-react';
import { SaleItem, ServiceItem } from '@/types';
import {
  formatCurrency,
  getCurrencySymbol,
  toInputDateValue,
} from '@/utils/format';

interface EditSaleModalProps {
  sale: SaleItem | null;
  services: ServiceItem[];
  currency: string;
  saving?: boolean;
  onClose: () => void;
  onSave: (
    id: string,
    payload: {
      serviceId: string;
      amount: number;
      profitPercentage: number;
      profitAmount: number;
      saleDate: string;
      customerName: string;
      customerPhone: string;
      remarks: string;
      paymentDetails: string;
    }
  ) => void;
}

const calcProfit = (amtStr: string, pctStr: string): string => {
  if (amtStr.trim() === '') return '';
  const amt = Number(amtStr);
  const pct = Number(pctStr || '0');
  if (Number.isNaN(amt) || Number.isNaN(pct)) return '';
  return String(Math.round(((amt * pct) / 100) * 100) / 100);
};

const calcProfitPct = (amtStr: string, profitAmtStr: string): string => {
  if (profitAmtStr.trim() === '') return '0';
  const amt = Number(amtStr);
  const profitAmt = Number(profitAmtStr);
  if (Number.isNaN(amt) || amt <= 0 || Number.isNaN(profitAmt)) return '0';
  return String(Math.round(((profitAmt / amt) * 100) * 100) / 100);
};

export function EditSaleModal({
  sale,
  services,
  currency,
  saving,
  onClose,
  onSave,
}: EditSaleModalProps) {
  const [serviceId, setServiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [profitPercentage, setProfitPercentage] = useState('0');
  const [profitAmount, setProfitAmount] = useState('0');
  const [saleDate, setSaleDate] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentDetails, setPaymentDetails] = useState('');
  const [remarks, setRemarks] = useState('');

  useEffect(() => {
    if (sale) {
      setServiceId(sale.serviceId);
      setAmount(String(sale.amount));
      setProfitPercentage(String(sale.profitPercentage ?? 0));
      setProfitAmount(String(sale.profitAmount ?? 0));
      setSaleDate(toInputDateValue(sale.saleDate));
      setCustomerName(sale.customerName || '');
      setCustomerPhone(sale.customerPhone || '');
      setPaymentDetails(sale.paymentDetails || '');
      setRemarks(sale.remarks || '');
    }
  }, [sale]);

  if (!sale) return null;

  const handleServiceChange = (nextServiceId: string) => {
    setServiceId(nextServiceId);
    const svc = services.find((s) => s._id === nextServiceId);
    if (svc) {
      const nextAmt = svc.defaultPrice > 0 ? String(svc.defaultPrice) : '';
      const nextPct = String(svc.defaultProfitPercentage ?? 0);
      setAmount(nextAmt);
      setProfitPercentage(nextPct);
      setProfitAmount(calcProfit(nextAmt, nextPct));
    }
  };

  const handleAmountChange = (nextAmt: string) => {
    setAmount(nextAmt);
    setProfitAmount(calcProfit(nextAmt, profitPercentage));
  };

  const handleProfitPctChange = (nextPct: string) => {
    setProfitPercentage(nextPct);
    setProfitAmount(calcProfit(amount, nextPct));
  };

  const handleProfitAmtChange = (nextProfitAmt: string) => {
    setProfitAmount(nextProfitAmt);
    setProfitPercentage(calcProfitPct(amount, nextProfitAmt));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const numericAmount = Number(amount);
    const numericPct = Number(profitPercentage || '0');
    const numericProfit = Number(profitAmount || '0');
    if (
      amount.trim() === '' ||
      Number.isNaN(numericAmount) ||
      numericAmount < 0 ||
      Number.isNaN(numericPct) ||
      numericPct < 0 ||
      Number.isNaN(numericProfit) ||
      numericProfit < 0 ||
      !saleDate
    ) {
      return;
    }
    onSave(sale._id, {
      serviceId,
      amount: numericAmount,
      profitPercentage: numericPct,
      profitAmount: numericProfit,
      saleDate,
      customerName,
      customerPhone,
      remarks,
      paymentDetails,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-xs">
      <div className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
        <div className="mb-4 flex items-center justify-between border-b border-slate-100 pb-3">
          <h3 className="text-lg font-semibold text-slate-900">
            Edit Sales Entry
          </h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Service
            </label>
            <select
              value={serviceId}
              onChange={(e) => handleServiceChange(e.target.value)}
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
              required
            >
              {services.map((s) => (
                <option key={s._id} value={s._id}>
                  {s.name} ({formatCurrency(s.defaultPrice, currency)} ·{' '}
                  {s.defaultProfitPercentage ?? 0}%)
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Sales Amount ({getCurrencySymbol(currency)})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={amount}
                onChange={(e) => handleAmountChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Sales Date
              </label>
              <input
                type="date"
                value={saleDate}
                onChange={(e) => setSaleDate(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 rounded-lg border border-emerald-100 bg-emerald-50/50 p-3 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Profit Percentage (%)
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={profitPercentage}
                onChange={(e) => handleProfitPctChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-emerald-500"
                required
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-slate-700">
                Profit Amount ({getCurrencySymbol(currency)})
              </label>
              <input
                type="number"
                min="0"
                step="any"
                value={profitAmount}
                onChange={(e) => handleProfitAmtChange(e.target.value)}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 outline-none focus:border-emerald-500"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Customer Name
              </label>
              <input
                type="text"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">
                Customer Phone
              </label>
              <input
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Payment Details
            </label>
            <input
              type="text"
              value={paymentDetails}
              onChange={(e) => setPaymentDetails(e.target.value)}
              placeholder="e.g. UPI - Paid"
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Remarks
            </label>
            <textarea
              rows={2}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-60"
            >
              {saving ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
