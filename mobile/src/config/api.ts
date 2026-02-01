/* eslint-disable @typescript-eslint/no-unsafe-return */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/**
 * API configuration
 */

const EXPO_PUBLIC_API_URL = process.env.EXPO_PUBLIC_API_URL;
const EXPO_PUBLIC_API_VERSION = process.env.EXPO_PUBLIC_API_VERSION || 'v1';

if (!EXPO_PUBLIC_API_URL) {
  throw new Error(
    'EXPO_PUBLIC_API_URL is not set. Please set it in your root .env file.'
  );
}

export const API_CONFIG = {
  baseURL: EXPO_PUBLIC_API_URL,
  version: EXPO_PUBLIC_API_VERSION,
  timeout: 30000,
} as const;

/**
 * Get API base URL
 */
export function getApiBaseUrl(): string {
   
  return API_CONFIG.baseURL;
}

/**
 * Get API version
 */
export function getApiVersion(): string {
  return API_CONFIG.version;
}
