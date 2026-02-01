/**
 * Auth types
 */

/**
 * Authentication status enum
 */
export enum AuthStatus {
  LOGGED_OUT = 'logged_out',
  LOGGING_IN = 'logging_in',
  LOGGED_IN = 'logged_in',
  REFRESHING = 'refreshing',
  EXPIRED = 'expired',
}

/**
 * Check if user is authenticated
 */
export function isAuthenticated(status: AuthStatus): boolean {
  return status === AuthStatus.LOGGED_IN || status === AuthStatus.REFRESHING;
}

/**
 * Check if auth is in progress
 */
export function isAuthInProgress(status: AuthStatus): boolean {
  return status === AuthStatus.LOGGING_IN || status === AuthStatus.REFRESHING;
}
