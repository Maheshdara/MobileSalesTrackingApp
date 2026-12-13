import { z } from 'zod';

export const createServiceSchema = z.object({
  name: z.string().trim().min(2, 'Service name must be at least 2 characters'),
  defaultPrice: z.coerce
    .number()
    .min(0, 'Default price cannot be negative'),
  defaultProfitPercentage: z.coerce
    .number()
    .min(0, 'Default profit percentage cannot be negative')
    .max(100, 'Default profit percentage cannot exceed 100%')
    .optional()
    .default(0),
  isActive: z.boolean().optional(),
});

export const updateServiceSchema = z.object({
  name: z.string().trim().min(2, 'Service name must be at least 2 characters'),
  defaultPrice: z.coerce
    .number()
    .min(0, 'Default price cannot be negative'),
  defaultProfitPercentage: z.coerce
    .number()
    .min(0, 'Default profit percentage cannot be negative')
    .max(100, 'Default profit percentage cannot exceed 100%')
    .optional()
    .default(0),
  isActive: z.boolean().optional(),
});

export const updateServiceStatusSchema = z.object({
  isActive: z.boolean({ message: 'isActive boolean is required' }),
});
