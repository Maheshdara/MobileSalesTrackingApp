'use client';

import React from 'react';
import { formatCurrency, formatDateDisplay } from '@/utils/format';
import {
  InvoiceCustomerDetails,
  InvoiceLineItem,
  InvoiceShopDetails,
} from './types';

interface InvoicePreviewProps {
  shop: InvoiceShopDetails;
  customer: InvoiceCustomerDetails;
  items: InvoiceLineItem[];
  currency: string;
}

export function InvoicePreview({
  shop,
  customer,
  items,
  currency,
}: InvoicePreviewProps) {
  const finalSalesAmount = items.reduce(
    (sum, item) => sum + item.quantity * item.unitPrice,
    0
  );

  return (
    <div
      id="printable-invoice"
      className="mx-auto w-full max-w-3xl rounded-xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10 print:max-w-none print:rounded-none print:border-0 print:p-0 print:shadow-none"
    >
      {/* Header */}
      <div className="flex flex-col justify-between gap-6 border-b border-slate-200 pb-6 sm:flex-row sm:items-start">
        <div className="flex items-start gap-4">
          {shop.shopLogo && (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={shop.shopLogo}
              alt={shop.shopName || 'Shop Logo'}
              className="h-16 w-16 rounded-lg border border-slate-200 object-contain p-1"
            />
          )}
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              {shop.shopName || 'Your Business Name'}
            </h2>
            {shop.shopAddress && (
              <p className="mt-1 max-w-xs whitespace-pre-line text-xs text-slate-600">
                {shop.shopAddress}
              </p>
            )}
            {shop.contactNumber && (
              <p className="mt-1 text-xs text-slate-600">
                Phone: {shop.contactNumber}
              </p>
            )}
            {shop.gstNumber && (
              <p className="mt-0.5 text-xs font-medium text-slate-700">
                GSTIN: {shop.gstNumber}
              </p>
            )}
          </div>
        </div>

        <div className="sm:text-right">
          <span className="inline-block rounded-md bg-indigo-50 px-3 py-1 text-xs font-bold uppercase tracking-widest text-indigo-700">
            Invoice
          </span>
          <div className="mt-3 space-y-1 text-xs text-slate-600">
            <p>
              <span className="font-medium text-slate-800">Invoice No:</span>{' '}
              {customer.invoiceNumber || '—'}
            </p>
            <p>
              <span className="font-medium text-slate-800">Invoice Date:</span>{' '}
              {customer.invoiceDate
                ? formatDateDisplay(customer.invoiceDate)
                : '—'}
            </p>
          </div>
        </div>
      </div>

      {/* Customer Details */}
      <div className="mt-6 flex flex-col justify-between gap-4 rounded-lg bg-slate-50 p-4 sm:flex-row">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
            Bill To
          </p>
          <p className="mt-1 text-sm font-semibold text-slate-900">
            {customer.customerName || 'Walk-in Customer'}
          </p>
          {customer.customerPhone && (
            <p className="mt-0.5 text-xs text-slate-600">
              Phone: {customer.customerPhone}
            </p>
          )}
        </div>

        {customer.paymentDetails && (
          <div className="sm:text-right">
            <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
              Payment Details
            </p>
            <p className="mt-1 text-sm font-medium text-slate-800">
              {customer.paymentDetails}
            </p>
          </div>
        )}
      </div>

      {/* Items Table */}
      <div className="mt-6 overflow-x-auto">
        <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-100/80 text-xs font-semibold uppercase tracking-wider text-slate-600">
              <th className="px-4 py-3">#</th>
              <th className="px-4 py-3">Service / Item</th>
              <th className="px-4 py-3 text-right">Qty</th>
              <th className="px-4 py-3 text-right">Unit Price</th>
              <th className="px-4 py-3 text-right">Total Amount</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {items.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-8 text-center text-xs text-slate-400"
                >
                  Select one or more recorded sales to populate invoice items.
                </td>
              </tr>
            ) : (
              items.map((item, idx) => {
                const lineTotal = item.quantity * item.unitPrice;
                return (
                  <tr key={item.id}>
                    <td className="px-4 py-3 text-slate-500">{idx + 1}</td>
                    <td className="px-4 py-3 font-medium text-slate-900">
                      {item.serviceName}
                    </td>
                    <td className="px-4 py-3 text-right text-slate-700">
                      {item.quantity}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right text-slate-700">
                      {formatCurrency(item.unitPrice, currency)}
                    </td>
                    <td className="whitespace-nowrap px-4 py-3 text-right font-semibold text-slate-900">
                      {formatCurrency(lineTotal, currency)}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Totals */}
      <div className="mt-6 flex justify-end border-t border-slate-200 pt-5">
        <div className="w-full max-w-xs space-y-2">
          <div className="flex items-center justify-between text-sm text-slate-600">
            <span>Total Items</span>
            <span>{items.reduce((sum, i) => sum + i.quantity, 0)}</span>
          </div>
          <div className="flex items-center justify-between rounded-lg bg-slate-900 px-4 py-3 text-white">
            <span className="text-sm font-medium">Final Sales Amount</span>
            <span className="text-lg font-bold">
              {formatCurrency(finalSalesAmount, currency)}
            </span>
          </div>
        </div>
      </div>

      {/* Footer */}
      <div className="mt-10 border-t border-slate-100 pt-4 text-center text-xs text-slate-500">
        <p className="font-medium text-slate-700">
          Thank you for your business!
        </p>
        <p className="mt-0.5">
          This is a computer-generated customer invoice.
        </p>
      </div>
    </div>
  );
}
