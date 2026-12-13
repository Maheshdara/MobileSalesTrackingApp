import { z } from 'zod';

export const loginSchema = z.object({
  email: z.string().trim().email('Please enter a valid email address'),
  password: z.string().min(1, 'Password is required'),
});

export const updateProfileSchema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters'),
  email: z.string().trim().email('Please enter a valid email address'),
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, 'Current password is required'),
  newPassword: z
    .string()
    .min(6, 'New password must be at least 6 characters'),
});

export const businessSettingsSchema = z.object({
  businessName: z
    .string()
    .trim()
    .min(2, 'Business name must be at least 2 characters'),
  currency: z.string().trim().min(1, 'Currency is required').max(10),
  shopAddress: z.string().trim().optional().default(''),
  contactNumber: z.string().trim().optional().default(''),
  gstNumber: z.string().trim().optional().default(''),
  shopLogo: z.string().trim().optional().default(''),
});
