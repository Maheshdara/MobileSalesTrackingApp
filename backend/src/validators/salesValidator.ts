import { z } from 'zod';

export const createSaleSchema = z.object({
  serviceId: z.string().trim().min(1, 'Please select a service'),
  amount: z.coerce.number().min(0, 'Sales amount cannot be negative'),
  profitPercentage: z.coerce
    .number()
    .min(0, 'Profit percentage cannot be negative')
    .optional(),
  profitAmount: z.coerce
    .number()
    .min(0, 'Profit amount cannot be negative')
    .optional(),
  saleDate: z.string().min(1, 'Sales date is required'),
  customerName: z.string().trim().optional().default(''),
  customerPhone: z.string().trim().optional().default(''),
  remarks: z.string().trim().optional().default(''),
  paymentDetails: z.string().trim().optional().default(''),
});

export const updateSaleSchema = z.object({
  serviceId: z.string().trim().min(1, 'Please select a service').optional(),
  amount: z.coerce.number().min(0, 'Sales amount cannot be negative'),
  profitPercentage: z.coerce
    .number()
    .min(0, 'Profit percentage cannot be negative')
    .optional(),
  profitAmount: z.coerce
    .number()
    .min(0, 'Profit amount cannot be negative')
    .optional(),
  saleDate: z.string().min(1, 'Sales date is required'),
  customerName: z.string().trim().optional().default(''),
  customerPhone: z.string().trim().optional().default(''),
  remarks: z.string().trim().optional().default(''),
  paymentDetails: z.string().trim().optional().default(''),
});

export const bulkDeleteSalesSchema = z.object({
  ids: z
    .array(z.string().trim().min(1))
    .min(1, 'Please select at least one sales entry to delete'),
});
