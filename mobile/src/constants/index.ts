/**
 * Application constants
 */

export const API_TIMEOUT_MS = 30000;
export const API_VERSION_DEFAULT = 'v1';
export const SESSION_CHECK_INTERVAL_MS = 60000; // 1 minute
export const QUERY_STALE_TIME_MS = 5 * 60 * 1000; // 5 minutes
export const QUERY_GC_TIME_MS = 10 * 60 * 1000; // 10 minutes

/**
 * Storage keys - all storage keys must come from here
 */
export const STORAGE_KEYS = {
  SESSION: 'session',
  USER: 'user',
  AUTH: 'auth',
  THEME: 'theme',
  ONBOARDING: 'onboarding',
} as const;
