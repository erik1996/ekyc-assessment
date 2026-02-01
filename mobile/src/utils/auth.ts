/**
 * Auth utilities - Session storage helpers
 */

import * as SecureStore from 'expo-secure-store';
import { STORAGE_KEYS } from '../constants';
import type { Session } from '../types';

/**
 * Get session from secure storage
 */
export async function getSessionFromStorage(): Promise<Session | null> {
  try {
    const sessionJson = await SecureStore.getItemAsync(STORAGE_KEYS.SESSION);
    if (!sessionJson) {
      return null;
    }

    const session = JSON.parse(sessionJson) as Session;

    // Validate session structure
    if (
      !session.accessToken ||
      !session.refreshToken ||
      !session.expiresAt
    ) {
      return null;
    }

    return session;
  } catch (error) {
    console.error('Error reading session from storage:', error);
    return null;
  }
}

/**
 * Save session to secure storage
 */
export async function saveSessionToStorage(session: Session): Promise<void> {
  try {
    await SecureStore.setItemAsync(
      STORAGE_KEYS.SESSION,
      JSON.stringify(session)
    );
  } catch (error) {
    console.error('Error saving session to storage:', error);
    throw error;
  }
}

/**
 * Delete session from secure storage
 */
export async function deleteSessionFromStorage(): Promise<void> {
  try {
    await SecureStore.deleteItemAsync(STORAGE_KEYS.SESSION);
  } catch (error) {
    console.error('Error deleting session from storage:', error);
  }
}
