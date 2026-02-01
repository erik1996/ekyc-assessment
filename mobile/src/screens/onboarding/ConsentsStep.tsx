/**
 * Consents Step - Step 4 of onboarding
 */

import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Switch,
    Text,
    View,
} from 'react-native';
import { Button } from '../../components/Button';
import { useTheme } from '../../hooks/useTheme';
import { consentsSchema, type ConsentsFormData } from '../../schemas/onboarding';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { spacing, typography } from '../../theme/colors';

interface ConsentsStepProps {
  onNext: () => void;
  onBack: () => void;
}

/**
 * Consents Step Component
 */
export const ConsentsStep: React.FC<ConsentsStepProps> = ({ onNext, onBack }) => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { draft, updateConsents } = useOnboardingStore();

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<ConsentsFormData>({
    resolver: zodResolver(consentsSchema),
    mode: 'onChange',
    defaultValues: draft?.consents ?? {
      termsAccepted: false,
    },
  });

  // Watch form values and save to draft on change
  const termsAccepted = watch('termsAccepted');
  
  useEffect(() => {
    updateConsents({
      termsAccepted: termsAccepted ?? false,
    });
  }, [termsAccepted, updateConsents]);

  const onSubmit = (data: ConsentsFormData) => {
    updateConsents(data);
    onNext();
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Terms & Conditions</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Please review and accept the terms and conditions
          </Text>

          <View style={styles.form}>
            <View style={[styles.termsBox, { backgroundColor: colors.surface }]}>
              <Text style={[styles.termsText, { color: colors.text }]}>
                By proceeding, you agree to our Terms and Conditions and Privacy
                Policy. You confirm that all information provided is accurate and
                complete.
              </Text>
            </View>

            <Controller
              control={control}
              name="termsAccepted"
              render={({ field: { onChange, value } }) => (
                <View style={styles.switchRow}>
                  <Text style={[styles.switchLabel, { color: colors.text }]}>
                    I accept the terms and conditions
                  </Text>
                  <Switch
                    value={value}
                    onValueChange={onChange}
                    trackColor={{ false: colors.border, true: colors.primary }}
                    thumbColor={colors.onPrimary}
                  />
                </View>
              )}
            />

            {errors.termsAccepted && (
              <Text style={[styles.errorText, { color: colors.error }]}>
                {errors.termsAccepted.message}
              </Text>
            )}

            <View style={styles.buttonRow}>
              <Button
                title="Back"
                onPress={onBack}
                variant="outline"
                style={styles.backButton}
              />
              <Button
                title="Next"
                onPress={() => void handleSubmit(onSubmit)()}
                variant="primary"
                disabled={!isValid}
                style={styles.nextButton}
              />
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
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
      paddingBottom: spacing.xxl, // Extra padding at bottom for keyboard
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
    termsBox: {
      padding: spacing.lg,
      borderRadius: 8,
      marginBottom: spacing.lg,
    },
    termsText: {
      ...typography.body,
      lineHeight: 24,
    },
    switchRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: spacing.md,
    },
    switchLabel: {
      ...typography.body,
      flex: 1,
      marginRight: spacing.md,
    },
    errorText: {
      ...typography.caption,
      marginBottom: spacing.md,
    },
    buttonRow: {
      flexDirection: 'row',
      gap: spacing.md,
      marginTop: spacing.lg,
    },
    backButton: {
      flex: 1,
    },
    nextButton: {
      flex: 1,
    },
  });
}
