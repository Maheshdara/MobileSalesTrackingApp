'use client';

import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import toast from 'react-hot-toast';
import {
  Printer,
  FileDown,
  Plus,
  Trash2,
  Eye,
  Edit3,
  Receipt,
} from 'lucide-react';
import { salesApi } from '@/services/salesApi';
import { extractApiError } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { SaleItem } from '@/types';
import {
  formatCurrency,
  formatDateDisplay,
  toInputDateValue,
} from '@/utils/format';
import { InvoicePreview } from './InvoicePreview';
import {
  InvoiceCustomerDetails,
  InvoiceLineItem,
  InvoiceShopDetails,
} from './types';

export function InvoiceBuilder() {
  const searchParams = useSearchParams();
  const { businessSettings } = useAuth();
  const currency = businessSettings.currency || 'INR';

  const [recordedSales, setRecordedSales] = useState<SaleItem[]>([]);
  const [selectedSaleId, setSelectedSaleId] = useState('');
  const [loadingSales, setLoadingSales] = useState(true);
  const [previewOnly, setPreviewOnly] = useState(false);

  const [shop, setShop] = useState<InvoiceShopDetails>({
    shopName: businessSettings.businessName || '',
    shopAddress: businessSettings.shopAddress || '',
    contactNumber: businessSettings.contactNumber || '',
    gstNumber: businessSettings.gstNumber || '',
    shopLogo: businessSettings.shopLogo || '',
  });

  const [customer, setCustomer] = useState<InvoiceCustomerDetails>({
    customerName: '',
    customerPhone: '',
    invoiceNumber: '',
    invoiceDate: '',
    paymentDetails: '',
  });

  const [items, setItems] = useState<InvoiceLineItem[]>([]);

  useEffect(() => {
    setShop({
      shopName: businessSettings.businessName || '',
      shopAddress: businessSettings.shopAddress || '',
      contactNumber: businessSettings.contactNumber || '',
      gstNumber: businessSettings.gstNumber || '',
      shopLogo: businessSettings.shopLogo || '',
    });
  }, [businessSettings]);

  useEffect(() => {
    const today = toInputDateValue();
    const compactDate = today.replace(/-/g, '');
    const suffix = String(Math.floor(100 + Math.random() * 900));
    setCustomer((prev) => ({
      ...prev,
      invoiceDate: prev.invoiceDate || today,
      invoiceNumber: prev.invoiceNumber || `INV-${compactDate}-${suffix}`,
    }));
  }, []);

  useEffect(() => {
    const loadSales = async () => {
      try {
        setLoadingSales(true);
        const res = await salesApi.getAll({
          limit: 100,
          sortBy: 'saleDate',
          sortOrder: 'desc',
        });
        setRecordedSales(res.sales);

        const saleIdsParam = searchParams.get('saleIds');
        if (saleIdsParam) {
          const requestedIds = saleIdsParam
            .split(',')
            .map((s) => s.trim())
            .filter(Boolean);

          const matched = res.sales.filter((s) => requestedIds.includes(s._id));
          if (matched.length > 0) {
            setItems(
              matched.map((sale) => ({
                id: sale._id,
                serviceName: sale.serviceName,
                quantity: 1,
                unitPrice: sale.amount,
              }))
            );
            const primary = matched[0];
            setCustomer((prev) => ({
              ...prev,
              customerName: primary.customerName || prev.customerName,
              customerPhone: primary.customerPhone || prev.customerPhone,
              invoiceDate: toInputDateValue(primary.saleDate),
              paymentDetails:
                primary.paymentDetails || primary.remarks || prev.paymentDetails,
            }));
          }
        }
      } catch (error) {
        toast.error(extractApiError(error, 'Failed to load recorded sales'));
      } finally {
        setLoadingSales(false);
      }
    };
    loadSales();
  }, [searchParams]);

  const handleAddRecordedSale = () => {
    if (!selectedSaleId) return;
    const sale = recordedSales.find((s) => s._id === selectedSaleId);
    if (!sale) return;

    setItems((prev) => {
      const existing = prev.find((i) => i.id === sale._id);
      if (existing) {
        return prev.map((i) =>
          i.id === sale._id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }
      return [
        ...prev,
        {
          id: sale._id,
          serviceName: sale.serviceName,
          quantity: 1,
          unitPrice: sale.amount,
        },
      ];
    });

    if (!customer.customerName && sale.customerName) {
      setCustomer((prev) => ({
        ...prev,
        customerName: sale.customerName || '',
        customerPhone: sale.customerPhone || prev.customerPhone,
        paymentDetails:
          sale.paymentDetails || sale.remarks || prev.paymentDetails,
      }));
    }
    setSelectedSaleId('');
  };

  const handleUpdateItem = (
    id: string,
    field: 'serviceName' | 'quantity' | 'unitPrice',
    value: string
  ) => {
    setItems((prev) =>
      prev.map((item) => {
        if (item.id !== id) return item;
        if (field === 'serviceName') {
          return { ...item, serviceName: value };
        }
        const num = Number(value);
        if (Number.isNaN(num)) return item;
        if (field === 'quantity') {
          return { ...item, quantity: Math.max(1, Math.floor(num)) };
        }
        return { ...item, unitPrice: Math.max(0, num) };
      })
    );
  };

  const handleRemoveItem = (id: string) => {
    setItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 512 * 1024) {
      toast.error('Please choose a logo image smaller than 512 KB');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setShop((prev) => ({ ...prev, shopLogo: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handlePrint = () => {
    if (items.length === 0) {
      toast.error('Add at least one item before printing an invoice');
      return;
    }
    window.print();
  };

  return (
    <div className="space-y-6">
      {/* Top Action Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-4 shadow-xs print:hidden">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <Receipt className="h-4.5 w-4.5 text-indigo-600" />
          <span>
            Customer-facing invoice generator (internal profit metrics are never
            included).
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setPreviewOnly((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 sm:text-sm"
          >
            {previewOnly ? (
              <>
                <Edit3 className="h-4 w-4" />
                Edit Invoice Details
              </>
            ) : (
              <>
                <Eye className="h-4 w-4" />
                Full Invoice Preview
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-xs font-semibold text-white shadow-xs hover:bg-indigo-700 sm:text-sm"
          >
            <Printer className="h-4 w-4" />
            Print / Download PDF
          </button>

          <button
            type="button"
            onClick={handlePrint}
            className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-600 bg-emerald-50 px-3.5 py-2 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 sm:text-sm"
            title="Use 'Save as PDF' in your print dialog"
          >
            <FileDown className="h-4 w-4" />
            Save PDF
          </button>
        </div>
      </div>

      <div
        className={`grid grid-cols-1 gap-6 ${
          previewOnly ? '' : 'xl:grid-cols-12'
        }`}
      >
        {/* Builder Form */}
        {!previewOnly && (
          <div className="space-y-5 xl:col-span-5 print:hidden">
            {/* Recorded Sales Picker */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-slate-900">
                1. Add Items from Recorded Sales
              </h3>
              <p className="mt-0.5 text-xs text-slate-500">
                Select one or more recorded sales to build a multi-item invoice.
              </p>

              <div className="mt-3 flex gap-2">
                <select
                  value={selectedSaleId}
                  onChange={(e) => setSelectedSaleId(e.target.value)}
                  disabled={loadingSales}
                  className="min-w-0 flex-1 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-500"
                >
                  <option value="">
                    {loadingSales
                      ? 'Loading sales...'
                      : 'Choose a recorded sale...'}
                  </option>
                  {recordedSales.map((s) => (
                    <option key={s._id} value={s._id}>
                      {formatDateDisplay(s.saleDate)} · {s.serviceName} ·{' '}
                      {formatCurrency(s.amount, currency)}
                      {s.customerName ? ` (${s.customerName})` : ''}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={handleAddRecordedSale}
                  disabled={!selectedSaleId}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg bg-indigo-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
                >
                  <Plus className="h-4 w-4" />
                  Add
                </button>
              </div>

              {items.length > 0 && (
                <div className="mt-4 space-y-2.5">
                  {items.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <input
                          type="text"
                          value={item.serviceName}
                          onChange={(e) =>
                            handleUpdateItem(
                              item.id,
                              'serviceName',
                              e.target.value
                            )
                          }
                          className="min-w-0 flex-1 rounded border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-900"
                        />
                        <button
                          type="button"
                          onClick={() => handleRemoveItem(item.id)}
                          className="rounded p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                          title="Remove item"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                      <div className="mt-2 grid grid-cols-2 gap-2">
                        <div>
                          <label className="block text-[11px] text-slate-500">
                            Quantity
                          </label>
                          <input
                            type="number"
                            min="1"
                            value={item.quantity}
                            onChange={(e) =>
                              handleUpdateItem(
                                item.id,
                                'quantity',
                                e.target.value
                              )
                            }
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                          />
                        </div>
                        <div>
                          <label className="block text-[11px] text-slate-500">
                            Unit Price
                          </label>
                          <input
                            type="number"
                            min="0"
                            step="any"
                            value={item.unitPrice}
                            onChange={(e) =>
                              handleUpdateItem(
                                item.id,
                                'unitPrice',
                                e.target.value
                              )
                            }
                            className="w-full rounded border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-900"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Customer Details */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-slate-900">
                2. Customer & Invoice Details
              </h3>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Invoice Number
                  </label>
                  <input
                    type="text"
                    value={customer.invoiceNumber}
                    onChange={(e) =>
                      setCustomer((prev) => ({
                        ...prev,
                        invoiceNumber: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Invoice Date
                  </label>
                  <input
                    type="date"
                    value={customer.invoiceDate}
                    onChange={(e) =>
                      setCustomer((prev) => ({
                        ...prev,
                        invoiceDate: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Customer Name
                  </label>
                  <input
                    type="text"
                    value={customer.customerName}
                    onChange={(e) =>
                      setCustomer((prev) => ({
                        ...prev,
                        customerName: e.target.value,
                      }))
                    }
                    placeholder="e.g. ABC Company"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Customer Phone
                  </label>
                  <input
                    type="tel"
                    value={customer.customerPhone}
                    onChange={(e) =>
                      setCustomer((prev) => ({
                        ...prev,
                        customerPhone: e.target.value,
                      }))
                    }
                    placeholder="e.g. +91 98765 43210"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Payment Details (Optional)
                  </label>
                  <input
                    type="text"
                    value={customer.paymentDetails}
                    onChange={(e) =>
                      setCustomer((prev) => ({
                        ...prev,
                        paymentDetails: e.target.value,
                      }))
                    }
                    placeholder="e.g. UPI - Paid / Cash / Bank Transfer"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
              </div>
            </div>

            {/* Shop Details */}
            <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
              <h3 className="text-sm font-semibold text-slate-900">
                3. Shop Details
              </h3>
              <div className="mt-3 space-y-3">
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Shop Name
                  </label>
                  <input
                    type="text"
                    value={shop.shopName}
                    onChange={(e) =>
                      setShop((prev) => ({ ...prev, shopName: e.target.value }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Shop Address
                  </label>
                  <textarea
                    rows={2}
                    value={shop.shopAddress}
                    onChange={(e) =>
                      setShop((prev) => ({
                        ...prev,
                        shopAddress: e.target.value,
                      }))
                    }
                    className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                  />
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      Contact Number
                    </label>
                    <input
                      type="text"
                      value={shop.contactNumber}
                      onChange={(e) =>
                        setShop((prev) => ({
                          ...prev,
                          contactNumber: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-slate-600">
                      GST Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={shop.gstNumber}
                      onChange={(e) =>
                        setShop((prev) => ({
                          ...prev,
                          gstNumber: e.target.value,
                        }))
                      }
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900"
                    />
                  </div>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-medium text-slate-600">
                    Shop Logo (Optional URL or Upload)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      type="text"
                      value={shop.shopLogo}
                      onChange={(e) =>
                        setShop((prev) => ({
                          ...prev,
                          shopLogo: e.target.value,
                        }))
                      }
                      placeholder="https://..."
                      className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-1.5 text-xs text-slate-900"
                    />
                    <label className="cursor-pointer rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100">
                      Upload
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleLogoUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Live Invoice Preview */}
        <div className={previewOnly ? '' : 'xl:col-span-7'}>
          <InvoicePreview
            shop={shop}
            customer={customer}
            items={items}
            currency={currency}
          />
        </div>
      </div>
    </div>
  );
}
