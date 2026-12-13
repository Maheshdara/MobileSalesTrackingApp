'use client';

import React from 'react';
import * as XLSX from 'xlsx';
import toast from 'react-hot-toast';
import { Download, FileSpreadsheet } from 'lucide-react';
import { SaleItem } from '@/types';
import { formatDateDisplay } from '@/utils/format';

interface ExportButtonProps {
  sales: SaleItem[];
  filenamePrefix?: string;
}

export function ExportButton({
  sales,
  filenamePrefix = 'sales-report',
}: ExportButtonProps) {
  const buildRows = () =>
    sales.map((sale) => ({
      Date: formatDateDisplay(sale.saleDate),
      Service: sale.serviceName,
      Customer: sale.customerName || '',
      'Default Price': sale.defaultPrice,
      'Sales Amount': sale.amount,
      'Profit (%)': sale.profitPercentage ?? 0,
      'Profit Amount': sale.profitAmount ?? 0,
      Remarks: sale.remarks || '',
    }));

  const exportCsv = () => {
    if (sales.length === 0) {
      toast.error('No sales data to export');
      return;
    }

    const rows = buildRows();
    const headers = Object.keys(rows[0]);
    const csvLines = [
      headers.join(','),
      ...rows.map((row) =>
        headers
          .map((h) => {
            const val = String((row as Record<string, unknown>)[h] ?? '');
            return `"${val.replace(/"/g, '""')}"`;
          })
          .join(',')
      ),
    ];

    const blob = new Blob([csvLines.join('\n')], {
      type: 'text/csv;charset=utf-8;',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `${filenamePrefix}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success('CSV exported');
  };

  const exportExcel = () => {
    if (sales.length === 0) {
      toast.error('No sales data to export');
      return;
    }

    const rows = buildRows();
    const worksheet = XLSX.utils.json_to_sheet(rows);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Sales Report');
    XLSX.writeFile(workbook, `${filenamePrefix}.xlsx`);
    toast.success('Excel file exported');
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={exportCsv}
        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 shadow-xs hover:bg-slate-50 sm:text-sm"
      >
        <Download className="h-4 w-4" />
        Export CSV
      </button>
      <button
        type="button"
        onClick={exportExcel}
        className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white shadow-xs hover:bg-emerald-700 sm:text-sm"
      >
        <FileSpreadsheet className="h-4 w-4" />
        Export Excel
      </button>
    </div>
  );
}
