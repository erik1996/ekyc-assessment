/**
 * useCurrentUser hook - fetches current user data from /me API
 */

import { useQuery } from '@tanstack/react-query';
import { authApi } from '../services/auth.api';

/**
 * Hook to fetch current user data
 */
export function useCurrentUser() {
  return useQuery({
    queryKey: ['user', 'me'],
    queryFn: () => authApi.getMe(),
    staleTime: 5 * 60 * 1000, // 5 minutes
    refetchOnWindowFocus: false,
  });
}
