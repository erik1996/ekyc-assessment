/**
 * Onboarding Screen - Multi-step onboarding flow
 */

import { useQueryClient } from '@tanstack/react-query';
import React, { useEffect } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Stepper, type StepperStep } from '../components/Stepper';
import { useOnboarding } from '../hooks/useOnboarding';
import { useTheme } from '../hooks/useTheme';
import { useOnboardingStore } from '../stores/onboardingStore';
import { spacing, typography } from '../theme/colors';
import type { OnboardingScreenProps } from '../types/navigation';
import { AddressStep } from './onboarding/AddressStep';
import { ConsentsStep } from './onboarding/ConsentsStep';
import { DocumentStep } from './onboarding/DocumentStep';
import { ProfileStep } from './onboarding/ProfileStep';
import { ReviewStep } from './onboarding/ReviewStep';

/**
 * Onboarding steps configuration
 */
const onboardingSteps: StepperStep[] = [
  { id: 'profile', name: 'Profile', number: 1 },
  { id: 'document', name: 'Document', number: 2 },
  { id: 'address', name: 'Address', number: 3 },
  { id: 'consents', name: 'Consents', number: 4 },
  { id: 'review', name: 'Review', number: 5 },
];

/**
 * Onboarding Screen Component
 */
export const OnboardingScreen: React.FC<OnboardingScreenProps> = ({ navigation }) => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { currentStep, setCurrentStep, draft, getDraft } = useOnboardingStore();
  const queryClient = useQueryClient();
  const { data: verificationStatus, isLoading: isLoadingStatus } = useOnboarding();

  // Check if application can be edited
  // Only allow editing when status is explicitly NOT_STARTED
  // If status is not loaded yet, we'll show loading state
  const canEditApplication = verificationStatus?.status === 'NOT_STARTED';

  // Restore current step on mount
  useEffect(() => {
    // Step is already restored from store persistence
  }, []);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
  };

  const handleBack = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSubmitSuccess = () => {
    // Clear draft and reset step
    setCurrentStep(0);
    
    // Invalidate onboarding status query to refresh Home screen
    void queryClient.invalidateQueries({ queryKey: ['onboarding', 'status'] });
    
    // Navigate to Home tab
    navigation.navigate('Home');
  };

  const renderStep = () => {
    // Show loading state while fetching status
    if (isLoadingStatus || !verificationStatus) {
      return (
        <View style={styles.statusContainer}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={[styles.statusText, { color: colors.textSecondary }]}>
            Loading...
          </Text>
        </View>
      );
    }

    // Show message if application is in progress (status is not NOT_STARTED)
    if (verificationStatus.status !== 'NOT_STARTED') {
      return (
        <ScrollView
          contentContainerStyle={styles.statusContainer}
          style={styles.scrollView}
        >
          <View style={[styles.messageCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.messageTitle, { color: colors.text }]}>
              Application Under Review
            </Text>
            <Text style={[styles.messageText, { color: colors.textSecondary }]}>
              Our team is working on it. You will get an update soon.
            </Text>
            <View style={styles.statusBadgeContainer}>
              <Text style={[styles.statusBadge, { color: colors.primary }]}>
                Status: {verificationStatus.status.replace(/_/g, ' ')}
              </Text>
            </View>
          </View>
        </ScrollView>
      );
    }

    // Only render form steps if status is explicitly NOT_STARTED
    switch (currentStep) {
      case 0:
        return <ProfileStep onNext={handleNext} />;
      case 1:
        return <DocumentStep onNext={handleNext} onBack={handleBack} />;
      case 2:
        return <AddressStep onNext={handleNext} onBack={handleBack} />;
      case 3:
        return <ConsentsStep onNext={handleNext} onBack={handleBack} />;
      case 4:
        return <ReviewStep onBack={handleBack} onSubmitSuccess={handleSubmitSuccess} />;
      default:
        return <ProfileStep onNext={handleNext} />;
    }
  };

  return (
    <SafeAreaView
      style={[styles.container, { backgroundColor: colors.background }]}
      edges={['top']}
    >
      {canEditApplication && verificationStatus && (
        <View style={[styles.stepperContainer, { backgroundColor: colors.card }]}>
          <Stepper
            steps={onboardingSteps}
            currentStep={currentStep}
            currentValues={draft ?? undefined}
            getStepValue={(stepId) => {
              const draftData = getDraft();
              if (!draftData) return null;
              switch (stepId) {
                case 'profile':
                  return draftData.profile;
                case 'document':
                  return draftData.document;
                case 'address':
                  return draftData.address;
                case 'consents':
                  return draftData.consents;
                default:
                  return null;
              }
            }}
            showStepNumber={true}
          />
        </View>
      )}
      <View style={styles.stepContent}>{renderStep()}</View>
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
    stepperContainer: {
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.lg,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    stepContent: {
      flex: 1,
    },
    scrollView: {
      flex: 1,
    },
    statusContainer: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      padding: spacing.xl,
    },
    statusText: {
      ...typography.body,
      marginTop: spacing.md,
    },
    messageCard: {
      borderRadius: 12,
      padding: spacing.xl,
      width: '100%',
      maxWidth: 600,
      alignItems: 'center',
    },
    messageTitle: {
      ...typography.h2,
      marginBottom: spacing.md,
      textAlign: 'center',
    },
    messageText: {
      ...typography.body,
      textAlign: 'center',
      lineHeight: 24,
      marginBottom: spacing.lg,
    },
    statusBadgeContainer: {
      marginTop: spacing.md,
    },
    statusBadge: {
      ...typography.bodyBold,
      textTransform: 'capitalize',
    },
  });
}
