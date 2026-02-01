/**
 * Status transition constants - Defines valid status transitions for onboarding
 */

import { OnboardingStatus } from '../entities/onboarding.entity';

/**
 * Valid status transitions configuration
 * Each status can only transition to the statuses listed in its array
 */
export const STATUS_TRANSITIONS: Record<OnboardingStatus, OnboardingStatus[]> = {
  [OnboardingStatus.NOT_STARTED]: [], // Cannot transition from NOT_STARTED
  [OnboardingStatus.IN_PROGRESS]: [OnboardingStatus.MANUAL_REVIEW],
  [OnboardingStatus.MANUAL_REVIEW]: [OnboardingStatus.APPROVED, OnboardingStatus.REJECTED],
  [OnboardingStatus.APPROVED]: [], // Final state - cannot transition
  [OnboardingStatus.REJECTED]: [], // Final state - cannot transition
} as const;

/**
 * Check if a status transition is valid
 * @param currentStatus - Current status
 * @param newStatus - Desired new status
 * @returns true if transition is valid, false otherwise
 */
export function isValidStatusTransition(
  currentStatus: OnboardingStatus,
  newStatus: OnboardingStatus,
): boolean {
  const allowedTransitions = STATUS_TRANSITIONS[currentStatus];
  return allowedTransitions.includes(newStatus);
}

/**
 * Get allowed transitions for a given status
 * @param status - Current status
 * @returns Array of allowed next statuses
 */
export function getAllowedTransitions(status: OnboardingStatus): OnboardingStatus[] {
  return STATUS_TRANSITIONS[status] || [];
}
