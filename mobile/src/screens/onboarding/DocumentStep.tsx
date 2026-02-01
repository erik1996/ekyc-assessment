/**
 * Document Step - Step 2 of onboarding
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
import { Select } from '../../components/Select';
import { useTheme } from '../../hooks/useTheme';
import { documentSchema, type DocumentFormData } from '../../schemas/onboarding';
import { useOnboardingStore } from '../../stores/onboardingStore';
import { spacing, typography } from '../../theme/colors';
import { scrollToInputOnFocus } from '../../utils/keyboard';

interface DocumentStepProps {
  onNext: () => void;
  onBack: () => void;
}

/**
 * Document type options
 */
const DOCUMENT_TYPE_OPTIONS = [
  { label: 'Passport', value: 'Passport' },
  { label: 'ID Card', value: 'ID Card' },
  { label: 'Driving License', value: 'Driving License' },
  { label: 'National ID', value: 'National ID' },
  { label: 'Residence Permit', value: 'Residence Permit' },
];

/**
 * Document Step Component
 */
export const DocumentStep: React.FC<DocumentStepProps> = ({ onNext, onBack }) => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { draft, updateDocument } = useOnboardingStore();
  const scrollViewRef = useRef<ScrollView>(null);
  const inputRefs = useRef<{ [key: string]: View | null }>({});

  const {
    control,
    handleSubmit,
    watch,
    formState: { errors, isValid },
  } = useForm<DocumentFormData>({
    resolver: zodResolver(documentSchema),
    mode: 'onChange',
    defaultValues: draft?.document ?? {
      documentType: '',
      documentNumber: '',
    },
  });

  // Watch form values and save to draft on change
  const documentType = watch('documentType');
  const documentNumber = watch('documentNumber');
  
  useEffect(() => {
    if (documentType || documentNumber) {
      updateDocument({
        documentType: documentType ?? '',
        documentNumber: documentNumber ?? '',
      });
    }
  }, [documentType, documentNumber, updateDocument]);

  const onSubmit = (data: DocumentFormData) => {
    updateDocument(data);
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
          <Text style={styles.title}>Document Information</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            Please provide your document details
          </Text>

          <View style={styles.form}>
            <Controller
              control={control}
              name="documentType"
              render={({ field: { onChange, onBlur, value } }) => (
                <Select
                  label="Document Type"
                  placeholder="Select document type"
                  options={DOCUMENT_TYPE_OPTIONS}
                  value={value}
                  onValueChange={(newValue) => {
                    onChange(newValue);
                    onBlur();
                  }}
                  error={errors.documentType?.message}
                />
              )}
            />

            <Controller
              control={control}
              name="documentNumber"
              render={({ field: { onChange, onBlur, value } }) => (
                <View
                  ref={(ref) => {
                    inputRefs.current.documentNumber = ref;
                  }}
                  collapsable={false}
                >
                  <Input
                    label="Document Number"
                    placeholder="Enter document number"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    onFocus={() => handleInputFocus('documentNumber')}
                    showClearButton
                    error={errors.documentNumber?.message}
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
