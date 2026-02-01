/**
 * Review Step - Step 5 of onboarding (Review & Submit)
 */

import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Button } from '../../components/Button';
import { useTheme } from '../../hooks/useTheme';
import { onboardingApi } from '../../services/onboarding.api';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { borderRadius, spacing, typography } from '../../theme/colors';
import { getUserFriendlyErrorMessage } from '../../utils/errors';

interface ReviewStepProps {
  onBack: () => void;
  onSubmitSuccess: () => void;
}

/**
 * Review Step Component
 */
export const ReviewStep: React.FC<ReviewStepProps> = ({ onBack, onSubmitSuccess }) => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { draft, clearDraft } = useOnboardingStore();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    if (!draft?.profile || !draft?.document || !draft?.address || !draft?.consents) {
      setError('Please complete all steps before submitting');
      return;
    }

    try {
      setError(null);
      setIsSubmitting(true);
      await onboardingApi.submitOnboarding({
        draft: {
          profile: draft.profile,
          document: draft.document,
          address: draft.address,
          consents: draft.consents,
        },
      });
      clearDraft();
      onSubmitSuccess();
    } catch (err) {
      setError(getUserFriendlyErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.content}>
        <Text style={styles.title}>Review & Submit</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
          Please review your information before submitting
        </Text>

        <View style={styles.form}>
          {/* Profile Section */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={styles.sectionTitle}>Profile</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Full Name:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {draft?.profile?.fullName ?? 'N/A'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Date of Birth:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {draft?.profile?.dob ?? 'N/A'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Nationality:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {draft?.profile?.nationality ?? 'N/A'}
              </Text>
            </View>
          </View>

          {/* Document Section */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={styles.sectionTitle}>Document</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Document Type:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {draft?.document?.documentType ?? 'N/A'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Document Number:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {draft?.document?.documentNumber ?? 'N/A'}
              </Text>
            </View>
          </View>

          {/* Address Section */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={styles.sectionTitle}>Address</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Address Line:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {draft?.address?.addressLine ?? 'N/A'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>City:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {draft?.address?.city ?? 'N/A'}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Country:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {draft?.address?.country ?? 'N/A'}
              </Text>
            </View>
          </View>

          {/* Consents Section */}
          <View style={[styles.section, { backgroundColor: colors.card }]}>
            <Text style={styles.sectionTitle}>Consents</Text>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Terms Accepted:</Text>
              <Text style={[styles.infoValue, { color: colors.text }]}>
                {draft?.consents?.termsAccepted ? 'Yes' : 'No'}
              </Text>
            </View>
          </View>

          {error && (
            <Text style={[styles.errorText, { color: colors.error }]}>
              {error}
            </Text>
          )}

          <View style={styles.buttonRow}>
            <Button
              title="Back"
              onPress={onBack}
              variant="outline"
              style={styles.backButton}
              disabled={isSubmitting}
            />
            <Button
              title="Submit"
              onPress={() => void handleSubmit()}
              variant="primary"
              loading={isSubmitting}
              disabled={isSubmitting}
              style={styles.submitButton}
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
};

function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      padding: spacing.lg,
    },
    content: {
      width: '100%',
      maxWidth: 600,
      alignSelf: 'center',
    },
    title: {
      ...typography.h2,
      color: colors.text,
      marginBottom: spacing.sm,
    },
    subtitle: {
      ...typography.body,
      marginBottom: spacing.xl,
    },
    form: {
      width: '100%',
    },
    section: {
      borderRadius: borderRadius.md,
      padding: spacing.md,
      marginBottom: spacing.md,
    },
    sectionTitle: {
      ...typography.bodyBold,
      color: colors.text,
      marginBottom: spacing.sm,
    },
    infoRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: spacing.xs,
    },
    infoLabel: {
      ...typography.body,
      color: colors.textSecondary,
      flex: 1,
    },
    infoValue: {
      ...typography.body,
      flex: 2,
      textAlign: 'right',
    },
    errorText: {
      ...typography.caption,
      marginBottom: spacing.md,
      textAlign: 'center',
    },
    buttonRow: {
      flexDirection: 'row',
      gap: spacing.md,
      marginTop: spacing.lg,
    },
    backButton: {
      flex: 1,
    },
    submitButton: {
      flex: 1,
    },
  });
}
