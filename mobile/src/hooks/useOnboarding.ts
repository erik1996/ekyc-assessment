/**
 * useOnboarding hook - fetches onboarding/verification status
 */

import { useQuery } from '@tanstack/react-query';
import { onboardingApi } from '../services/onboarding.api';

/**
 * Hook to fetch onboarding status
 */
export function useOnboarding() {
  return useQuery({
    queryKey: ['onboarding', 'status'],
    queryFn: () => onboardingApi.getVerificationStatus(),
    staleTime: 30000, // 30 seconds
    refetchOnWindowFocus: false,
  });
}
