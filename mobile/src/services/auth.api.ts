/**
 * Auth API Service
 */

import type {
    GetCurrentUserResponse,
    LoginRequest,
    LoginResponse,
    RefreshSessionRequest,
    RefreshSessionResponse,
} from '../types/api';
import { BaseApiService } from './base.api';

/**
 * Auth API Service
 */
export class AuthApiService extends BaseApiService {
  /**
   * Login user
   * POST /v1/auth/login
   */
  async login(data: LoginRequest): Promise<LoginResponse> {
    const response = await this.client.post<LoginResponse>(
      this.buildEndpoint('/auth/login'),
      data
    );
    return response.data;
  }

  /**
   * Refresh access token
   * POST /v1/auth/refresh
   */
  async refreshSession(
    data: RefreshSessionRequest
  ): Promise<RefreshSessionResponse> {
    const response = await this.client.post<RefreshSessionResponse>(
      this.buildEndpoint('/auth/refresh'),
      data
    );
    return response.data;
  }

  /**
   * Get current user
   * GET /v1/me
   */
  async getMe(): Promise<GetCurrentUserResponse> {
    const response = await this.client.get<GetCurrentUserResponse>(
      this.buildEndpoint('/me')
    );
    return response.data;
  }
}

/**
 * Export singleton instance
 */
export const authApi = new AuthApiService();
