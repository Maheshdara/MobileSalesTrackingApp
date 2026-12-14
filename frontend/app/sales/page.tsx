'use client';

import React, { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import toast from 'react-hot-toast';
import { Plus, IndianRupee, TrendingUp, Printer, Trash2 } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { SalesFilters } from '@/components/sales/SalesFilters';
import { SalesTable } from '@/components/sales/SalesTable';
import { SalesPagination } from '@/components/sales/SalesPagination';
import { DeleteConfirmation } from '@/components/sales/DeleteConfirmation';
import { EditSaleModal } from '@/components/sales/EditSaleModal';
import { salesApi } from '@/services/salesApi';
import { serviceApi } from '@/services/serviceApi';
import { extractApiError } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { PaginationMeta, SaleItem, ServiceItem } from '@/types';
import { formatCurrency } from '@/utils/format';

export default function SalesHistoryPage() {
  const router = useRouter();
  const { businessSettings } = useAuth();
  const currency = businessSettings.currency || 'INR';

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [sales, setSales] = useState<SaleItem[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [totalProfit, setTotalProfit] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({
    total: 0,
    page: 1,
    limit: 10,
    totalPages: 1,
  });
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [serviceId, setServiceId] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [sortBy, setSortBy] = useState<'saleDate' | 'amount'>('saleDate');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [page, setPage] = useState(1);

  const [editingSale, setEditingSale] = useState<SaleItem | null>(null);
  const [savingEdit, setSavingEdit] = useState(false);

  const [deletingSale, setDeletingSale] = useState<SaleItem | null>(null);
  const [bulkDeleteOpen, setBulkDeleteOpen] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  useEffect(() => {
    serviceApi
      .getAll()
      .then(setServices)
      .catch(() => {});
  }, []);

  const fetchSales = useCallback(async () => {
    try {
      setLoading(true);
      const res = await salesApi.getAll({
        search: search || undefined,
        serviceId: serviceId || undefined,
        startDate: startDate || undefined,
        endDate: endDate || undefined,
        sortBy,
        sortOrder,
        page,
        limit: 10,
      });
      setSales(res.sales);
      setPagination(res.pagination);
      setTotalRevenue(res.totalRevenue);
      setTotalProfit(res.totalProfit ?? 0);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to fetch sales entries'));
    } finally {
      setLoading(false);
    }
  }, [search, serviceId, startDate, endDate, sortBy, sortOrder, page]);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchSales();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchSales]);

  const handleResetFilters = () => {
    setSearch('');
    setServiceId('');
    setStartDate('');
    setEndDate('');
    setSortBy('saleDate');
    setSortOrder('desc');
    setPage(1);
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAll = () => {
    const pageIds = sales.map((s) => s._id);
    const allChecked =
      pageIds.length > 0 && pageIds.every((id) => selectedIds.includes(id));
    if (allChecked) {
      setSelectedIds((prev) => prev.filter((id) => !pageIds.includes(id)));
    } else {
      setSelectedIds((prev) => Array.from(new Set([...prev, ...pageIds])));
    }
  };

  const handleGenerateMultiInvoice = () => {
    if (selectedIds.length === 0) return;
    router.push(`/invoices?saleIds=${selectedIds.join(',')}`);
  };

  const handleSaveEdit = async (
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
  ) => {
    try {
      setSavingEdit(true);
      await salesApi.update(id, payload);
      toast.success('Sales entry updated');
      setEditingSale(null);
      fetchSales();
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to update sales entry'));
    } finally {
      setSavingEdit(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (deletingSale) {
      try {
        setConfirmingDelete(true);
        await salesApi.remove(deletingSale._id);
        toast.success('Sales entry deleted');
        setSelectedIds((prev) => prev.filter((id) => id !== deletingSale._id));
        setDeletingSale(null);
        fetchSales();
      } catch (error) {
        toast.error(extractApiError(error, 'Failed to delete sales entry'));
      } finally {
        setConfirmingDelete(false);
      }
      return;
    }

    if (bulkDeleteOpen && selectedIds.length > 0) {
      try {
        setConfirmingDelete(true);
        const res = await salesApi.bulkRemove(selectedIds);
        toast.success(
          `${res.deletedCount} sales ${
            res.deletedCount === 1 ? 'entry' : 'entries'
          } deleted`
        );
        setSelectedIds([]);
        setBulkDeleteOpen(false);
        fetchSales();
      } catch (error) {
        toast.error(
          extractApiError(error, 'Failed to delete selected sales entries')
        );
      } finally {
        setConfirmingDelete(false);
      }
    }
  };

  return (
    <AppLayout
      title="Sales History"
      subtitle="Search, filter, edit, generate invoices, and manage sales transactions"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-indigo-100 bg-indigo-50/70 px-4 py-3.5">
          <div className="flex flex-wrap items-center gap-6">
            <div className="flex items-center gap-2.5 text-sm text-indigo-950">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <IndianRupee className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-xs font-medium text-indigo-700">
                  Total Filtered Sales
                </p>
                <p className="text-lg font-bold">
                  {formatCurrency(totalRevenue, currency)}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5 text-sm text-emerald-950">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-emerald-600 text-white">
                <TrendingUp className="h-4.5 w-4.5" />
              </div>
              <div>
                <p className="text-xs font-medium text-emerald-700">
                  Total Filtered Profit
                </p>
                <p className="text-lg font-bold">
                  {formatCurrency(totalProfit, currency)}
                </p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {selectedIds.length > 0 && (
              <>
                <button
                  type="button"
                  onClick={() => setBulkDeleteOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-rose-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-rose-700"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Selected ({selectedIds.length})
                </button>
                <button
                  type="button"
                  onClick={handleGenerateMultiInvoice}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-sky-600 px-3.5 py-2 text-sm font-semibold text-white hover:bg-sky-700"
                >
                  <Printer className="h-4 w-4" />
                  Generate Invoice ({selectedIds.length})
                </button>
              </>
            )}
            <Link
              href="/sales/new"
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
            >
              <Plus className="h-4 w-4" />
              New Sale
            </Link>
          </div>
        </div>

        <SalesFilters
          search={search}
          serviceId={serviceId}
          startDate={startDate}
          endDate={endDate}
          sortBy={sortBy}
          sortOrder={sortOrder}
          services={services}
          onSearchChange={(val) => {
            setSearch(val);
            setPage(1);
          }}
          onServiceChange={(val) => {
            setServiceId(val);
            setPage(1);
          }}
          onStartDateChange={(val) => {
            setStartDate(val);
            setPage(1);
          }}
          onEndDateChange={(val) => {
            setEndDate(val);
            setPage(1);
          }}
          onSortChange={(nextBy, nextOrder) => {
            setSortBy(nextBy);
            setSortOrder(nextOrder);
            setPage(1);
          }}
          onReset={handleResetFilters}
        />

        <SalesTable
          sales={sales}
          currency={currency}
          selectedIds={selectedIds}
          loading={loading}
          onToggleSelect={toggleSelect}
          onToggleSelectAll={toggleSelectAll}
          onEdit={setEditingSale}
          onDelete={setDeletingSale}
        />

        <SalesPagination pagination={pagination} onPageChange={setPage} />
      </div>

      <EditSaleModal
        sale={editingSale}
        services={services}
        currency={currency}
        saving={savingEdit}
        onClose={() => setEditingSale(null)}
        onSave={handleSaveEdit}
      />

      <DeleteConfirmation
        sale={deletingSale}
        bulkCount={bulkDeleteOpen ? selectedIds.length : 0}
        currency={currency}
        deleting={confirmingDelete}
        onCancel={() => {
          setDeletingSale(null);
          setBulkDeleteOpen(false);
        }}
        onConfirm={handleConfirmDelete}
      />
    </AppLayout>
  );
}
