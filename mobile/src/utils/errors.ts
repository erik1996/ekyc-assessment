/**
 * Error utilities - API error handling helpers
 */

import { AxiosError } from 'axios';
import type { ApiErrorResponse, ErrorCode } from '../types/api';

/**
 * Check if error is an API error
 */
export function isApiError(
  error: unknown
): error is AxiosError<ApiErrorResponse> {
  return (
    error !== null &&
    typeof error === 'object' &&
    'response' in error &&
    error.response !== undefined &&
    typeof error.response === 'object' &&
    'data' in error.response! && // eslint-disable-line @typescript-eslint/no-non-null-assertion
    error.response.data !== null &&
    typeof error.response.data === 'object' &&
    'error' in error.response.data
  );
}

/**
 * Get error message from error
 */
export function getErrorMessage(error: unknown): string {
  if (isApiError(error)) {
    return (
      (error.response?.data?.error?.message) ??
      'An error occurred'
    );
  }

  if (error instanceof Error) {
    return error.message;
  }

  return 'An unexpected error occurred';
}

/**
 * Get error code from error
 */
export function getErrorCode(error: unknown): ErrorCode | null {
  if (isApiError(error)) {
    return error.response?.data?.error?.code ?? null;
  }

  return null;
}

/**
 * Get field errors from error
 */
export function getFieldErrors(
  error: unknown
): Record<string, string> {
  if (isApiError(error)) {
    return error.response?.data?.error?.details?.fieldErrors ?? {};
  }

  return {};
}

/**
 * Check if error is a network error
 */
export function isNetworkError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    return !error.response;
  }

  return false;
}

/**
 * Check if error is unauthorized
 */
export function isUnauthorizedError(error: unknown): boolean {
  if (error instanceof AxiosError) {
    return error.response?.status === 401;
  }

  return false;
}

/**
 * Get user-friendly error message
 */
export function getUserFriendlyErrorMessage(error: unknown): string {
  if (isNetworkError(error)) {
    return 'Network error. Please check your connection and try again.';
  }

  const errorCode = getErrorCode(error);

  switch (errorCode) {
    case 'INVALID_CREDENTIALS':
      return 'Invalid email or password. Please try again.';
    case 'TOKEN_EXPIRED':
      return 'Your session has expired. Please log in again.';
    case 'INVALID_REFRESH_TOKEN':
      return 'Your session is invalid. Please log in again.';
    case 'UNAUTHORIZED':
      return 'You are not authorized to perform this action.';
    case 'VALIDATION_ERROR':
      return 'Please check your input and try again.';
    case 'NOT_FOUND':
      return 'The requested resource was not found.';
    case 'INTERNAL_ERROR':
      return 'A server error occurred. Please try again later.';
    default:
      return getErrorMessage(error);
  }
}
