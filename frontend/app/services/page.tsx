'use client';

import React, { useCallback, useEffect, useState } from 'react';
import toast from 'react-hot-toast';
import { Plus, Info } from 'lucide-react';
import { AppLayout } from '@/components/layout/AppLayout';
import { ServiceTable } from '@/components/services/ServiceTable';
import { ServiceModal } from '@/components/services/ServiceModal';
import { serviceApi } from '@/services/serviceApi';
import { extractApiError } from '@/services/api';
import { useAuth } from '@/hooks/useAuth';
import { ServiceItem } from '@/types';

export default function ServicesPage() {
  const { businessSettings } = useAuth();
  const currency = businessSettings.currency || 'INR';

  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingService, setEditingService] = useState<ServiceItem | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const loadServices = useCallback(async () => {
    try {
      setLoading(true);
      const data = await serviceApi.getAll();
      setServices(data);
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to load services'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const handleOpenAdd = () => {
    setEditingService(null);
    setModalOpen(true);
  };

  const handleOpenEdit = (service: ServiceItem) => {
    setEditingService(service);
    setModalOpen(true);
  };

  const handleSubmitModal = async (payload: {
    name: string;
    defaultPrice: number;
    defaultProfitPercentage: number;
    isActive: boolean;
    isDefault: boolean;
  }) => {
    try {
      setSubmitting(true);
      if (editingService) {
        await serviceApi.update(editingService._id, payload);
        toast.success('Service updated successfully');
      } else {
        await serviceApi.create(payload);
        toast.success('Service added successfully');
      }
      setModalOpen(false);
      loadServices();
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to save service'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleToggleStatus = async (service: ServiceItem) => {
    try {
      const nextStatus = !service.isActive;
      await serviceApi.updateStatus(service._id, nextStatus);
      toast.success(
        `${service.name} ${nextStatus ? 'activated' : 'deactivated'}`
      );
      loadServices();
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to update status'));
    }
  };

  const handleToggleDefault = async (service: ServiceItem) => {
    try {
      await serviceApi.setDefault(service._id);
      toast.success(
        service.isDefault
          ? `${service.name} removed as default service`
          : `${service.name} set as default service`
      );
      loadServices();
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to set default service'));
    }
  };

  const handleDelete = async (service: ServiceItem) => {
    if ((service.salesCount ?? 0) > 0) {
      toast.error(
        'Cannot delete a service already used in sales entries. Deactivate it instead.'
      );
      return;
    }

    try {
      await serviceApi.remove(service._id);
      toast.success('Service deleted');
      loadServices();
    } catch (error) {
      toast.error(extractApiError(error, 'Failed to delete service'));
    }
  };

  return (
    <AppLayout
      title="Service Management"
      subtitle="Configure services, default pricing, and active availability"
    >
      <div className="space-y-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2 rounded-lg border border-sky-200 bg-sky-50 px-3.5 py-2 text-xs text-sky-900">
            <Info className="h-4 w-4 shrink-0 text-sky-600" />
            <span>
              Services referenced by past sales cannot be deleted — deactivate
              them to preserve historical accuracy.
            </span>
          </div>

          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow-xs hover:bg-indigo-700"
          >
            <Plus className="h-4 w-4" />
            Add Service
          </button>
        </div>

        <ServiceTable
          services={services}
          currency={currency}
          loading={loading}
          onEdit={handleOpenEdit}
          onToggleStatus={handleToggleStatus}
          onToggleDefault={handleToggleDefault}
          onDelete={handleDelete}
        />
      </div>

      <ServiceModal
        open={modalOpen}
        editingService={editingService}
        currency={currency}
        submitting={submitting}
        onClose={() => setModalOpen(false)}
        onSubmit={handleSubmitModal}
      />
    </AppLayout>
  );
}
