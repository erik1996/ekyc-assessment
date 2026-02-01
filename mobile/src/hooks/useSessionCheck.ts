/**
 * useSessionCheck hook - periodically checks and refreshes session
 */

import { useEffect, useRef } from 'react';
import { AppState, AppStateStatus } from 'react-native';
import { SESSION_CHECK_INTERVAL_MS } from '../constants';
import { useAuthStore } from '../stores/authStore';
import { AuthStatus } from '../types/auth';

interface UseSessionCheckOptions {
  enableAlerts?: boolean;
}

/**
 * Hook to check and refresh session periodically
 */
export function useSessionCheck(
  options: UseSessionCheckOptions = {}
): void {
  const { enableAlerts = true } = options;
  const refreshSession = useAuthStore((state) => state.refreshSession);
  const status = useAuthStore((state) => state.status);
  const session = useAuthStore((state) => state.session);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);
  const appStateRef = useRef<AppStateStatus>(AppState.currentState);

  useEffect(() => {
    // Only check if user is logged in
    if (status !== AuthStatus.LOGGED_IN || !session) {
      return;
    }

    // Check if session is about to expire (within 5 minutes)
    const checkSession = () => {
      if (!session) {
        return;
      }

      const expiresAt = new Date(session.expiresAt);
      const now = new Date();
      const timeUntilExpiry = expiresAt.getTime() - now.getTime();
      const fiveMinutes = 5 * 60 * 1000;

      // If session expires within 5 minutes, refresh it
      if (timeUntilExpiry > 0 && timeUntilExpiry < fiveMinutes) {
        void refreshSession();
      }
    };

    // Check immediately
    checkSession();

    // Set up interval to check periodically
    intervalRef.current = setInterval(() => {
      checkSession();
    }, SESSION_CHECK_INTERVAL_MS);

    // Handle app state changes
    const subscription = AppState.addEventListener('change', (nextAppState) => {
      if (
        appStateRef.current.match(/inactive|background/) &&
        nextAppState === 'active'
      ) {
        // App came to foreground, check session
        checkSession();
      }
      appStateRef.current = nextAppState;
    });

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
      subscription.remove();
    };
  }, [status, session, refreshSession, enableAlerts]);
}
