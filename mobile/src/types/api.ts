/**
 * API types and error definitions
 */

import type { Session } from './index';

/**
 * Error codes returned by the API
 */
export type ErrorCode =
  | 'VALIDATION_ERROR'
  | 'INVALID_CREDENTIALS'
  | 'UNAUTHORIZED'
  | 'TOKEN_EXPIRED'
  | 'INVALID_REFRESH_TOKEN'
  | 'NOT_FOUND'
  | 'INTERNAL_ERROR';

/**
 * API error response structure
 */
export interface ApiErrorResponse {
  error: {
    code: ErrorCode;
    message: string;
    details: {
      fieldErrors?: Record<string, string>;
      [key: string]: unknown;
    };
  };
}

/**
 * Auth API types
 */
export interface LoginRequest {
  email: string;
  password: string;
}

export interface LoginResponse {
  user: {
    id: string;
    email: string;
    fullName: string;
  };
  session: Session;
}

export interface RefreshSessionRequest {
  refreshToken: string;
}

export interface RefreshSessionResponse {
  session: Session;
}

/**
 * User API types
 */
export interface GetCurrentUserResponse {
  id: string;
  email: string;
  fullName: string;
  dob?: string;
  nationality?: string;
  createdAt: string;
  updatedAt: string;
}

/**
 * Onboarding API types
 */
export interface ProfileFormData {
  fullName: string;
  dob: string;
  nationality: string;
}

export interface DocumentFormData {
  documentType: string;
  documentNumber: string;
}

export interface AddressFormData {
  addressLine: string;
  city: string;
  country: string;
}

export interface ConsentsFormData {
  termsAccepted: boolean;
}

export interface OnboardingDraft {
  profile: ProfileFormData;
  document: DocumentFormData;
  address: AddressFormData;
  consents: ConsentsFormData;
}

export interface OnboardingSubmitRequest {
  draft: OnboardingDraft;
}

export interface OnboardingSubmitResponse {
  submissionId: string;
  status: string;
  refNumber: string;
  createdAt: string;
}

/**
 * Verification status types
 */
export type VerificationStatus =
  | 'NOT_STARTED'
  | 'IN_PROGRESS'
  | 'MANUAL_REVIEW'
  | 'APPROVED'
  | 'REJECTED';

export interface VerificationStatusResponse {
  status: VerificationStatus;
  updatedAt: string;
  details: {
    reasons: string[];
    [key: string]: unknown;
  };
}
