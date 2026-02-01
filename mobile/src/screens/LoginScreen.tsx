/**
 * Login Screen
 */

import { zodResolver } from '@hookform/resolvers/zod';
import React, { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    View
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Button } from '../components/Button';
import { Input } from '../components/Input';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import { loginSchema, type LoginFormData } from '../schemas/auth';
import { spacing, typography } from '../theme/colors';
import { AuthStatus } from '../types/auth';
import { getUserFriendlyErrorMessage } from '../utils/errors';

/**
 * Login Screen Component
 */
export const LoginScreen: React.FC = () => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const { login, status } = useAuth();
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  // Show session expired message if status is EXPIRED
  const sessionExpired = status === AuthStatus.EXPIRED;

  const {
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginFormData>({
    resolver: zodResolver(loginSchema),
    mode: 'onBlur',
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const onSubmit = async (data: LoginFormData) => {
    try {
      setError(null);
      setIsLoading(true);
      await login(data.email, data.password);
      // Navigation will happen automatically via AppNavigator
      // when isAuthenticated changes to true
      // The NavigationContainer will remount with new key
    } catch (err) {
      setError(getUserFriendlyErrorMessage(err));
    } finally {
      // Always reset loading state
      // If login succeeded, navigation will unmount this component anyway
      setIsLoading(false);
    }
  };

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: colors.background }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.content}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Sign in to continue</Text>

            {sessionExpired && (
              <View style={styles.sessionExpiredContainer}>
                <Text style={styles.sessionExpiredText}>
                  Your session has expired. Please sign in again.
                </Text>
              </View>
            )}

            <View style={styles.form}>
              <Controller
                control={control}
                name="email"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Email"
                    placeholder="Enter your email"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    autoCorrect={false}
                    showClearButton
                    error={errors.email?.message}
                  />
                )}
              />

              <Controller
                control={control}
                name="password"
                render={({ field: { onChange, onBlur, value } }) => (
                  <Input
                    label="Password"
                    placeholder="Enter your password"
                    value={value}
                    onChangeText={onChange}
                    onBlur={onBlur}
                    secureTextEntry
                    enablePasswordToggle
                    error={errors.password?.message}
                  />
                )}
              />

              {error && <Text style={styles.errorText}>{error}</Text>}

              <Button
                title="Sign In"
                onPress={() => void handleSubmit(onSubmit)()}
                variant="primary"
                loading={isLoading}
                disabled={isLoading}
                style={styles.submitButton}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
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
    keyboardView: {
      flex: 1,
    },
    scrollContent: {
      flexGrow: 1,
      justifyContent: 'center',
      padding: spacing.lg,
    },
    content: {
      width: '100%',
      maxWidth: 400,
      alignSelf: 'center',
    },
    title: {
      ...typography.h1,
      color: colors.text,
      marginBottom: spacing.sm,
      textAlign: 'center',
    },
    subtitle: {
      ...typography.body,
      color: colors.textSecondary,
      marginBottom: spacing.xl,
      textAlign: 'center',
    },
    form: {
      width: '100%',
    },
    errorText: {
      ...typography.caption,
      color: colors.error,
      marginBottom: spacing.md,
      textAlign: 'center',
    },
    submitButton: {
      marginTop: spacing.md,
    },
    sessionExpiredContainer: {
      backgroundColor: colors.warning + '20',
      borderWidth: 1,
      borderColor: colors.warning,
      borderRadius: 8,
      padding: spacing.md,
      marginBottom: spacing.lg,
    },
    sessionExpiredText: {
      ...typography.body,
      color: colors.warning,
      textAlign: 'center',
    },
  });
}
