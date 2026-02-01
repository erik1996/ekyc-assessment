/**
 * Home Screen - Displays user info and verification status
 */

import React from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stepper, type StepperStep } from '../components/Stepper';
import { useAuth } from '../hooks/useAuth';
import { useOnboarding } from '../hooks/useOnboarding';
import { useTheme } from '../hooks/useTheme';
import { borderRadius, spacing, typography } from '../theme/colors';
import type { VerificationStatus } from '../types/api';

/**
 * Get current step index from verification status
 */
function getCurrentStepIndex(status: VerificationStatus): number {
  switch (status) {
    case 'NOT_STARTED':
      return 0;
    case 'IN_PROGRESS':
      return 1;
    case 'MANUAL_REVIEW':
      return 2;
    case 'APPROVED':
      return 3;
    case 'REJECTED':
      return 2; // Show at manual review step if rejected
    default:
      return 0;
  }
}

/**
 * Verification steps
 */
const verificationSteps: StepperStep[] = [
  { id: 'not_started', name: 'Not Started', number: 1 },
  { id: 'in_progress', name: 'In Progress', number: 2 },
  { id: 'manual_review', name: 'Manual Review', number: 3 },
  { id: 'approved', name: 'Approved', number: 4 },
];

/**
 * Home Screen Component
 */
export const HomeScreen: React.FC = () => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { user } = useAuth();
  const {
    data: verificationStatus,
    isLoading,
    isError,
    refetch,
    isRefetching,
  } = useOnboarding();

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={isRefetching}
            onRefresh={() => void refetch()}
            tintColor={colors.primary}
          />
        }
      >
        <View style={styles.content}>
          <Text style={styles.title}>Welcome</Text>

          {/* User Info Card */}
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={styles.cardTitle}>User Information</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Full Name:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {user?.fullName ?? 'N/A'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Email:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {user?.email ?? 'N/A'}
              </Text>
            </View>
          </View>

          {/* Verification Status Card */}
          <View style={[styles.card, { backgroundColor: colors.card }]}>
            <Text style={styles.cardTitle}>Verification Status</Text>
            {isLoading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator size="small" color={colors.primary} />
                <Text style={[styles.loadingText, { color: colors.textSecondary }]}>
                  Loading status...
                </Text>
              </View>
            ) : isError ? (
              <View style={styles.errorContainer}>
                <Text style={[styles.errorText, { color: colors.error }]}>
                  Failed to load verification status
                </Text>
                <Text
                  style={[styles.retryText, { color: colors.primary }]}
                  onPress={() => void refetch()}
                >
                  Tap to retry
                </Text>
              </View>
            ) : verificationStatus ? (
              <View style={styles.stepperContainer}>
                <Stepper
                  steps={verificationSteps}
                  currentStep={getCurrentStepIndex(verificationStatus.status)}
                />
              </View>
            ) : null}
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

/**
 * Create styles based on theme colors
 */
function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    scrollContent: {
      padding: spacing.lg,
    },
    content: {
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
    },
    title: {
      ...typography.h1,
      color: colors.text,
      marginBottom: spacing.xl,
    },
    card: {
      borderRadius: borderRadius.lg,
      padding: spacing.lg,
      marginBottom: spacing.lg,
      shadowColor: colors.shadow,
      shadowOffset: {
        width: 0,
        height: 2,
      },
      shadowOpacity: 0.1,
      shadowRadius: 4,
      elevation: 3,
    },
    cardTitle: {
      ...typography.h3,
      color: colors.text,
      marginBottom: spacing.md,
    },
    stepperContainer: {
      marginBottom: spacing.lg,
      paddingVertical: spacing.sm,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    infoLabel: {
      ...typography.bodyBold,
      color: colors.textSecondary,
      flex: 1,
    },
    infoValue: {
      ...typography.body,
      flex: 2,
      textAlign: 'right',
    },
    statusRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    statusBadge: {
      paddingHorizontal: spacing.md,
      paddingVertical: spacing.sm,
      borderRadius: borderRadius.md,
    },
    statusText: {
      ...typography.bodyBold,
      fontSize: 14,
    },
    loadingContainer: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      paddingVertical: spacing.md,
    },
    loadingText: {
      ...typography.body,
      marginLeft: spacing.sm,
    },
    errorContainer: {
      alignItems: 'center',
      paddingVertical: spacing.md,
    },
    errorText: {
      ...typography.body,
      marginBottom: spacing.sm,
    },
    retryText: {
      ...typography.bodyBold,
      textDecorationLine: 'underline',
    },
    reasonsContainer: {
      marginTop: spacing.md,
      marginBottom: spacing.md,
    },
    reasonsTitle: {
      ...typography.bodyBold,
      color: colors.text,
      marginBottom: spacing.sm,
    },
    reasonText: {
      ...typography.caption,
      marginBottom: spacing.xs,
    },
    updatedText: {
      ...typography.caption,
      marginTop: spacing.sm,
      fontStyle: 'italic',
    },
  });
}
