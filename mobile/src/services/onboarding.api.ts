/**
 * Onboarding API Service
 */

import type {
    OnboardingSubmitRequest,
    OnboardingSubmitResponse,
    VerificationStatusResponse,
} from '../types/api';
import { BaseApiService } from './base.api';

/**
 * Onboarding API Service
 */
export class OnboardingApiService extends BaseApiService {
  /**
   * Submit onboarding application
   * POST /v1/onboarding/submit
   */
  async submitOnboarding(
    data: OnboardingSubmitRequest
  ): Promise<OnboardingSubmitResponse> {
    const response = await this.client.post<OnboardingSubmitResponse>(
      this.buildEndpoint('/onboarding/submit'),
      data
    );
    return response.data;
  }

  /**
   * Get verification status
   * GET /v1/verification/status
   */
  async getVerificationStatus(): Promise<VerificationStatusResponse> {
    const response = await this.client.get<VerificationStatusResponse>(
      this.buildEndpoint('/verification/status')
    );
    return response.data;
  }
}

/**
 * Export singleton instance
 */
export const onboardingApi = new OnboardingApiService();
