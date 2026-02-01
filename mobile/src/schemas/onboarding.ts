/**
 * Onboarding schemas - Zod validation schemas for onboarding steps
 */

import { z } from 'zod';
import { isValidDate } from '../utils/date';

/**
 * Profile schema (Step 1)
 */
export const profileSchema = z.object({
  fullName: z
    .string()
    .min(1, 'Full name is required')
    .max(255, 'Full name must not exceed 255 characters'),
  dob: z
    .string()
    .min(1, 'Date of birth is required')
    .refine(
      (date) => {
        if (date.length !== 10) {
          return false;
        }
        const validation = isValidDate(date);
        return validation.valid;
      },
      { message: 'Please enter a valid date in YYYY-MM-DD format' }
    )
    .refine(
      (date) => {
        const validation = isValidDate(date);
        if (!validation.valid && validation.error) {
          return false;
        }
        return true;
      },
      (date: string) => {
        const validation = isValidDate(date);
        return { message: validation.error ?? 'Invalid date' };
      }
    ),
  nationality: z
    .string()
    .min(1, 'Nationality is required')
    .max(100, 'Nationality must not exceed 100 characters'),
});

/**
 * Document schema (Step 2)
 */
export const documentSchema = z.object({
  documentType: z
    .string()
    .min(1, 'Document type is required')
    .max(100, 'Document type must not exceed 100 characters'),
  documentNumber: z
    .string()
    .min(1, 'Document number is required')
    .max(255, 'Document number must not exceed 255 characters'),
});

/**
 * Address schema (Step 3)
 */
export const addressSchema = z.object({
  addressLine: z
    .string()
    .min(1, 'Address line is required')
    .max(255, 'Address line must not exceed 255 characters'),
  city: z
    .string()
    .min(1, 'City is required')
    .max(100, 'City must not exceed 100 characters'),
  country: z
    .string()
    .min(1, 'Country is required')
    .max(100, 'Country must not exceed 100 characters'),
});

/**
 * Consents schema (Step 4)
 */
export const consentsSchema = z.object({
  termsAccepted: z.boolean().refine((val) => val === true, {
    message: 'You must accept the terms and conditions',
  }),
});

/**
 * Complete onboarding schema
 */
export const onboardingSchema = z.object({
  draft: z.object({
    profile: profileSchema,
    document: documentSchema,
    address: addressSchema,
    consents: consentsSchema,
  }),
});

/**
 * Form data types
 */
export type ProfileFormData = z.infer<typeof profileSchema>;
export type DocumentFormData = z.infer<typeof documentSchema>;
export type AddressFormData = z.infer<typeof addressSchema>;
export type ConsentsFormData = z.infer<typeof consentsSchema>;
export type OnboardingFormData = z.infer<typeof onboardingSchema>;
