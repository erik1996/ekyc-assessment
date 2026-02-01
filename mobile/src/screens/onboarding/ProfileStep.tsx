/**
 * Profile Step - Step 1 of onboarding
 */

import { zodResolver } from '@hookform/resolvers/zod';
import React, { useEffect, useRef } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { Button } from '../../components/Button';
import { Input } from '../../components/Input';
import { useCurrentUser } from '../../hooks/useCurrentUser';
import { useTheme } from '../../hooks/useTheme';
import { profileSchema, type ProfileFormData } from '../../schemas/onboarding';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { spacing, typography } from '../../theme/colors';
import { formatDateInput } from '../../utils/date';
import { scrollToInputOnFocus } from '../../utils/keyboard';

interface ProfileStepProps {
  onNext: () => void;
}

/**
 * Profile Step Component
 */
export const ProfileStep: React.FC<ProfileStepProps> = ({ onNext }) => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { draft, updateProfile } = useOnboardingStore();
  const { data: userData } = useCurrentUser();
  const scrollViewRef = useRef<ScrollView>(null);
  const inputRefs = useRef<{ [key: string]: View | null }>({});

  // Determine initial values: draft takes priority, then userData
  const getInitialValues = React.useCallback((): ProfileFormData => {
    if (draft?.profile) {
      return {
        fullName: draft.profile.fullName,
        dob: draft.profile.dob,
        nationality: draft.profile.nationality,
      };
    }
    if (userData) {
      return {
        fullName: userData.fullName ?? '',
        dob: userData.dob ?? '',
        nationality: userData.nationality ?? '',
      };
    }
    return {
      fullName: '',
      dob: '',
      nationality: '',
    };
  }, [draft, userData]);

  const {
    control,
    handleSubmit,
    reset,
    watch,
    formState: { errors, isValid },
  } = useForm<ProfileFormData>({
    resolver: zodResolver(profileSchema),
    mode: 'onChange',
    defaultValues: getInitialValues(),
  });

  // Prefill form with user data when it loads or when draft changes
  useEffect(() => {
    const profileData = getInitialValues();
    // Only reset if we have meaningful data (not all empty)
    if (profileData.fullName || profileData.dob || profileData.nationality) {
      reset(profileData);
    }
  }, [getInitialValues, reset]);

  // Watch form values and save to draft on change
  const fullName = watch('fullName');
  const dob = watch('dob');
  const nationality = watch('nationality');
  
  useEffect(() => {
    if (fullName || dob || nationality) {
      updateProfile({
        fullName: fullName ?? '',
        dob: dob ?? '',
        nationality: nationality ?? '',
      });
    }
  }, [fullName, dob, nationality, updateProfile]);

  const onSubmit = (data: ProfileFormData) => {
    updateProfile(data);
    onNext();
  };

  const handleInputFocus = (fieldName: string) => {
    const inputRef = inputRefs.current[fieldName];
    scrollToInputOnFocus(inputRef, scrollViewRef);
  };

  return (
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
      keyboardVerticalOffset={Platform.OS === 'ios' ? 100 : 0}
    >
      <ScrollView
        ref={scrollViewRef}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        keyboardDismissMode="interactive"
        showsVerticalScrollIndicator={true}
      >
        <View style={styles.content}>
          <Text style={styles.title}>Profile Information</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Please provide your personal information
          </Text>

          <View style={styles.form}>
            <Controller
              control={control}
              name="fullName"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  ref={(ref) => {
                    inputRefs.current.fullName = ref;
                  }}
                  collapsable={false}
                >
                  <Input
                    label="Full Name"
                    placeholder="Enter your full name"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onFocus={() => handleInputFocus('fullName')}
                    showClearButton
                    error={errors.fullName?.message}
                  />
                </View>
              )}
            />

            <Controller
              control={control}
              name="dob"
              render={({ field: { onChange, onBlur, value } }) => {
                const handleDateChange = (text: string) => {
                  const formatted = formatDateInput(text);
                  onChange(formatted);
                };

                return (
                  <View
                    ref={(ref) => {
                      inputRefs.current.dob = ref;
                    }}
                    collapsable={false}
                  >
                    <Input
                      label="Date of Birth"
                      placeholder="YYYY-MM-DD"
                      value={value}
                      onChangeText={handleDateChange}
                      onBlur={onBlur}
                      onFocus={() => handleInputFocus('dob')}
                      keyboardType="numeric"
                      maxLength={10}
                      showClearButton
                      error={errors.dob?.message}
                    />
                  </View>
                );
              }}
            />

            <Controller
              control={control}
              name="nationality"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  ref={(ref) => {
                    inputRefs.current.nationality = ref;
                  }}
                  collapsable={false}
                >
                  <Input
                    label="Nationality"
                    placeholder="Enter your nationality"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onFocus={() => handleInputFocus('nationality')}
                    showClearButton
                    error={errors.nationality?.message}
                  />
                </View>
              )}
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
    nextButton: {
      marginTop: spacing.lg,
    },
  });
}
