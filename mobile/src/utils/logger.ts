/**
 * Simple logger utility
 */

/**
 * Log error message
 */
export function error(message: string, error?: unknown): void {
  if (__DEV__) {
    console.error(`[ERROR] ${message}`, error);
  }
}

/**
 * Log info message
 */
export function info(message: string, data?: unknown): void {
  if (__DEV__) {
    console.log(`[INFO] ${message}`, data);
  }
}

/**
 * Log warning message
 */
export function warn(message: string, data?: unknown): void {
  if (__DEV__) {
    console.warn(`[WARN] ${message}`, data);
  }
}

/**
 * Export logger object for convenience
 */
export const logger = {
  error,
  info,
  warn,
};
