/**
 * Onboarding store - manages onboarding draft data and current step
 */

import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { STORAGE_KEYS } from '../constants';
import type {
    AddressFormData,
    ConsentsFormData,
    DocumentFormData,
    OnboardingDraft,
    ProfileFormData,
} from '../types/api';

/**
 * Onboarding store state interface
 */
interface OnboardingState {
  currentStep: number; // 0-based index
  draft: Partial<OnboardingDraft> | null;

  // Actions
  setCurrentStep: (step: number) => void;
  updateProfile: (profile: ProfileFormData) => void;
  updateDocument: (document: DocumentFormData) => void;
  updateAddress: (address: AddressFormData) => void;
  updateConsents: (consents: ConsentsFormData) => void;
  clearDraft: () => void;
  getDraft: () => Partial<OnboardingDraft> | null;
}

/**
 * Onboarding store with persistence
 */
export const useOnboardingStore = create<OnboardingState>()(
  persist(
    (set, get) => ({
      currentStep: 0,
      draft: null,

      /**
       * Set current step
       */
      setCurrentStep: (step: number) => {
        set({ currentStep: step });
      },

      /**
       * Update profile data
       */
      updateProfile: (profile: ProfileFormData) => {
        set((state) => ({
          draft: {
            ...state.draft,
            profile,
          },
        }));
      },

      /**
       * Update document data
       */
      updateDocument: (document: DocumentFormData) => {
        set((state) => ({
          draft: {
            ...state.draft,
            document,
          },
        }));
      },

      /**
       * Update address data
       */
      updateAddress: (address: AddressFormData) => {
        set((state) => ({
          draft: {
            ...state.draft,
            address,
          },
        }));
      },

      /**
       * Update consents data
       */
      updateConsents: (consents: ConsentsFormData) => {
        set((state) => ({
          draft: {
            ...state.draft,
            consents,
          },
        }));
      },

      /**
       * Clear draft data
       */
      clearDraft: () => {
        set({
          draft: null,
          currentStep: 0,
        });
      },

      /**
       * Get current draft
       */
      getDraft: () => {
        return get().draft;
      },
    }),
    {
      name: STORAGE_KEYS.ONBOARDING,
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
