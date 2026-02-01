/**
 * Address Step - Step 3 of onboarding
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
import { useTheme } from '../../hooks/useTheme';
import { addressSchema, type AddressFormData } from '../../schemas/onboarding';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { spacing, typography } from '../../theme/colors';
import { scrollToInputOnFocus } from '../../utils/keyboard';

interface AddressStepProps {
  onNext: () => void;
  onBack: () => void;
}

/**
 * Address Step Component
 */
export const AddressStep: React.FC<AddressStepProps> = ({ onNext, onBack }) => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { draft, updateAddress } = useOnboardingStore();
  const scrollViewRef = useRef<ScrollView>(null);
  const inputRefs = useRef<{ [key: string]: View | null }>({});

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<AddressFormData>({
    resolver: zodResolver(addressSchema),
    mode: 'onChange',
    defaultValues: draft?.address ?? {
      addressLine: '',
      city: '',
      country: '',
    },
  });

  // Watch form values and save to draft on change
  const addressLine = watch('addressLine');
  const city = watch('city');
  const country = watch('country');
  
  useEffect(() => {
    if (addressLine || city || country) {
      updateAddress({
        addressLine: addressLine ?? '',
        city: city ?? '',
        country: country ?? '',
      });
    }
  }, [addressLine, city, country, updateAddress]);

  const onSubmit = (data: AddressFormData) => {
    updateAddress(data);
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
          <Text style={styles.title}>Address Information</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Please provide your address details
          </Text>

          <View style={styles.form}>
            <Controller
              control={control}
              name="addressLine"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  ref={(ref) => {
                    inputRefs.current.addressLine = ref;
                  }}
                  collapsable={false}
                >
                  <Input
                    label="Address Line"
                    placeholder="Enter your street address"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onFocus={() => handleInputFocus('addressLine')}
                    showClearButton
                    error={errors.addressLine?.message}
                  />
                </View>
              )}
            />

            <Controller
              control={control}
              name="city"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  ref={(ref) => {
                    inputRefs.current.city = ref;
                  }}
                  collapsable={false}
                >
                  <Input
                    label="City"
                    placeholder="Enter your city"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onFocus={() => handleInputFocus('city')}
                    showClearButton
                    error={errors.city?.message}
                  />
                </View>
              )}
            />

            <Controller
              control={control}
              name="country"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  ref={(ref) => {
                    inputRefs.current.country = ref;
                  }}
                  collapsable={false}
                >
                  <Input
                    label="Country"
                    placeholder="Enter your country"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onFocus={() => handleInputFocus('country')}
                    showClearButton
                    error={errors.country?.message}
                  />
                </View>
              )}
            />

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
