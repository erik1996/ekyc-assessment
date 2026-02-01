/**
 * useAuth hook - provides authentication state and actions
 */

import { useAuthStore } from '../stores/authStore';
import { isAuthenticated } from '../types/auth';

/**
 * Hook to access auth state and actions
 */
export function useAuth() {
  const status = useAuthStore((state) => state.status);
  const user = useAuthStore((state) => state.user);
  const session = useAuthStore((state) => state.session);
  const login = useAuthStore((state) => state.login);
  const logout = useAuthStore((state) => state.logout);
  const initialize = useAuthStore((state) => state.initialize);

  return {
    status,
    user,
    session,
    isAuthenticated: isAuthenticated(status),
    login,
    logout,
    initialize,
  };
}
