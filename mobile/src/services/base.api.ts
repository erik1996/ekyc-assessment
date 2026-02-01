/**
 * Base API Service - Abstract base class for all API services
 */

import { AxiosInstance } from 'axios';
import { getApiVersion } from '../config/api';
import { apiClient } from './apiClient';

/**
 * Abstract base class for API services
 */
export abstract class BaseApiService {
  /**
   * Get the Axios client instance
   */
  protected get client(): AxiosInstance {
    return apiClient.getClient();
  }

  /**
   * Get API version
   */
  protected getApiVersion(): string {
    return getApiVersion();
  }

  /**
   * Build endpoint URL with version prefix
   */
  protected buildEndpoint(path: string): string {
    const version = this.getApiVersion();
    // Ensure path starts with / and version doesn't end with /
    const normalizedPath = path.startsWith('/') ? path : `/${path}`;
    return `/${version}${normalizedPath}`;
  }
}
