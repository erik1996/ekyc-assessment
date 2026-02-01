/**
 * Auth store - manages authentication state
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '../constants';
import { apiClient } from '../services/apiClient';
import { authApi } from '../services/auth.api';
import type { Session, User } from '../types';
import { AuthStatus } from '../types/auth';
import {
  deleteSessionFromStorage,
  getSessionFromStorage,
  saveSessionToStorage,
} from '../utils/auth';
import { logger } from '../utils/logger';
import { useOnboardingStore } from './onboardingStore';

/**
 * Auth store state interface
 */
interface AuthState {
  status: AuthStatus;
  user: User | null;
  session: Session | null;

  // Actions
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
  refreshSession: () => Promise<string | null>;
  handleSessionExpired: () => Promise<void>;
  initialize: () => Promise<void>;
  loadUserData: () => Promise<void>;
}

/**
 * Auth store with persistence
 */
export const useAuthStore = create<AuthState>()(
  persist(
    (set, get) => ({
      status: AuthStatus.LOGGED_OUT,
      user: null,
      session: null,

      /**
       * Login user
       */
      login: async (email: string, password: string) => {
        try {
          set({ status: AuthStatus.LOGGING_IN });

          const response = await authApi.login({ email, password });

          // Save session to secure storage
          await saveSessionToStorage(response.session);

          // Set access token in API client
          apiClient.setAccessToken(response.session.accessToken);

          // Set refresh handler
          apiClient.setRefreshSessionHandler(() => get().refreshSession());

          // Set auth failure handler
          apiClient.setAuthFailureHandler(() => {
            void get().handleSessionExpired();
          });

          // Update state
          set({
            status: AuthStatus.LOGGED_IN,
            user: response.user,
            session: response.session,
          });
        } catch (error) {
          set({ status: AuthStatus.LOGGED_OUT });
          logger.error('Login failed', error);
          throw error;
        }
      },

      /**
       * Logout user
       */
      logout: async () => {
        try {
          // Clear session from storage
          await deleteSessionFromStorage();

          // Clear token from API client
          apiClient.setAccessToken(null);

      
          useOnboardingStore.getState().clearDraft();

          // Clear state
          set({
            status: AuthStatus.LOGGED_OUT,
            user: null,
            session: null,
          });
        } catch (error) {
          logger.error('Logout failed', error);
        }
      },

      /**
       * Refresh session
       */
      refreshSession: async (): Promise<string | null> => {
        try {
          const { session } = get();

          if (!session?.refreshToken) {
            return null;
          }

          set({ status: AuthStatus.REFRESHING });

          const response = await authApi.refreshSession({
            refreshToken: session.refreshToken,
          });

          // Save new session to secure storage
          await saveSessionToStorage(response.session);

          // Update state
          set({
            status: AuthStatus.LOGGED_IN,
            session: response.session,
          });

          return response.session.accessToken;
        } catch (error) {
          logger.error('Refresh session failed', error);
          await get().handleSessionExpired();
          return null;
        }
      },

      /**
       * Handle session expired
       */
      handleSessionExpired: async () => {
        try {
          // Clear session from storage
          await deleteSessionFromStorage();

          // Clear token from API client
          apiClient.setAccessToken(null);

          // Update state
          set({
            status: AuthStatus.EXPIRED,
            user: null,
            session: null,
          });
        } catch (error) {
          logger.error('Handle session expired failed', error);
        }
      },

      /**
       * Initialize auth state
       */
      initialize: async () => {
        try {
          const session = await getSessionFromStorage();

          if (!session) {
            set({ status: AuthStatus.LOGGED_OUT });
            return;
          }

          // Check if session is expired
          const expiresAt = new Date(session.expiresAt);
          if (expiresAt < new Date()) {
            // Try to refresh
            await get().refreshSession();
            return;
          }

          // Set access token in API client
          apiClient.setAccessToken(session.accessToken);

          // Set refresh handler
          apiClient.setRefreshSessionHandler(() => get().refreshSession());

          // Set auth failure handler
          apiClient.setAuthFailureHandler(() => {
            void get().handleSessionExpired();
          });

          // Update state
          set({
            status: AuthStatus.LOGGED_IN,
            session,
          });

          // Load user data
          await get().loadUserData();
        } catch (error) {
          logger.error('Initialize auth failed', error);
          set({ status: AuthStatus.LOGGED_OUT });
        }
      },

      /**
       * Load user data
       */
      loadUserData: async () => {
        try {
          const userData = await authApi.getMe();
          set({
            user: {
              id: userData.id,
              email: userData.email,
              fullName: userData.fullName,
            },
          });
        } catch (error) {
          logger.error('Load user data failed', error);
          // If loading user data fails, session might be invalid
          await get().handleSessionExpired();
        }
      },
    }),
    {
      name: STORAGE_KEYS.AUTH,
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        user: state.user,
        // Don't persist session - it's in secure storage
        // Don't persist status - derive from session
      }),
    }
  )
);
