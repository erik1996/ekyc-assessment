/**
 * Auth schemas - Zod validation schemas for authentication
 */

import { z } from 'zod';

/**
 * Login form schema
 */
export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(1, 'Password is required')
    .min(6, 'Password must be at least 6 characters'),
});

/**
 * Login form data type
 */
export type LoginFormData = z.infer<typeof loginSchema>;
