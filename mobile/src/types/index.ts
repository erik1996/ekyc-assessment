/**
 * App-wide types
 */

export type Theme = 'light' | 'dark';

/**
 * User type
 */
export interface User {
  id: string;
  email: string;
  fullName: string;
}

/**
 * Session type
 */
export interface Session {
  accessToken: string;
  refreshToken: string;
  expiresAt: string;
}

/**
 * Re-export API types for convenience
 */
export type {
  AddressFormData, ApiErrorResponse, ConsentsFormData, DocumentFormData, ErrorCode, GetCurrentUserResponse, LoginRequest,
  LoginResponse, OnboardingDraft,
  OnboardingSubmitRequest,
  OnboardingSubmitResponse, ProfileFormData, RefreshSessionRequest,
  RefreshSessionResponse, VerificationStatus,
  VerificationStatusResponse
} from './api';

/**
 * Re-export auth types for convenience
 */
export { AuthStatus, isAuthenticated, isAuthInProgress } from './auth';
