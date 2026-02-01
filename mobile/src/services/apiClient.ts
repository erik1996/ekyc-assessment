/* eslint-disable @typescript-eslint/prefer-promise-reject-errors */
/**
 * API Client - Singleton Axios instance with interceptors
 */

import axios, { AxiosError, AxiosInstance, InternalAxiosRequestConfig } from 'axios';
import { getApiBaseUrl } from '../config/api';
import { API_TIMEOUT_MS } from '../constants';
import { generateRequestId } from '../utils/id';

/**
 * Extended request config with retry flag
 */
interface ExtendedAxiosRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean;
}

/**
 * API Client class
 */
export class ApiClient {
  private client: AxiosInstance;
  private refreshSessionFn: (() => Promise<string | null>) | null = null;
  private onAuthFailureFn: (() => void) | null = null;

  constructor() {
    this.client = axios.create({
      baseURL: getApiBaseUrl(),
      timeout: API_TIMEOUT_MS,
      headers: {
        'Content-Type': 'application/json',
      },
    });

    this.setupInterceptors();
  }

  /**
   * Setup request and response interceptors
   */
  private setupInterceptors(): void {
    // Request interceptor - add request ID
    this.client.interceptors.request.use(
      (config) => {
        config.headers['X-Request-ID'] = generateRequestId();
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor - handle token refresh
    this.client.interceptors.response.use(
      (response) => response,
      async (error: AxiosError) => {
        const originalRequest = error.config as ExtendedAxiosRequestConfig;

        // If no original request, reject immediately
        if (!originalRequest) {
          return Promise.reject(error);
        }

        // Handle 401 errors
        if (error.response?.status === 401) {
          const hasAuthHeader = !!originalRequest.headers?.Authorization;
          const isAuthEndpoint =
            (originalRequest.url?.includes('/auth/login') ?? false) ||
            (originalRequest.url?.includes('/auth/refresh') ?? false);

          // If request has auth header and is not auth endpoint, try to refresh
          if (
            hasAuthHeader &&
            !isAuthEndpoint &&
            !originalRequest._retry &&
            this.refreshSessionFn
          ) {
            originalRequest._retry = true;

            try {
              const newToken = await this.refreshSessionFn();
              if (newToken) {
                originalRequest.headers.Authorization = `Bearer ${newToken}`;
                return this.client(originalRequest);
              }
            } catch (refreshError) {
              // Refresh failed, trigger auth failure handler
              if (this.onAuthFailureFn) {
                this.onAuthFailureFn();
              }
              return Promise.reject(refreshError);
            }
          }

          // If 401 with auth header (and not auth endpoint), trigger auth failure
          if (hasAuthHeader && !isAuthEndpoint && this.onAuthFailureFn) {
            this.onAuthFailureFn();
          }
        }

        return Promise.reject(error);
      }
    );
  }

  /**
   * Set access token in Authorization header
   */
  setAccessToken(token: string | null): void {
    if (token) {
      this.client.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    } else {
      delete this.client.defaults.headers.common['Authorization'];
    }
  }

  /**
   * Set refresh session handler
   */
  setRefreshSessionHandler(fn: () => Promise<string | null>): void {
    this.refreshSessionFn = fn;
  }

  /**
   * Set auth failure handler
   */
  setAuthFailureHandler(fn: () => void): void {
    this.onAuthFailureFn = fn;
  }

  /**
   * Get the Axios instance
   */
  getClient(): AxiosInstance {
    return this.client;
  }
}

/**
 * Export singleton instance
 */
export const apiClient = new ApiClient();
