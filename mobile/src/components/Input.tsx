/**
 * Input component - Generic text input with label, error, clear button, and password toggle
 */

import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    StyleSheet,
    Text,
    TextInput,
    TextInputProps,
    TouchableOpacity,
    View,
} from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { borderRadius, spacing, typography } from '../theme/colors';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  showClearButton?: boolean;
  enablePasswordToggle?: boolean;
}

/**
 * Input component
 */
export const Input: React.FC<InputProps> = ({
  label,
  error,
  showClearButton = false,
  enablePasswordToggle = false,
  value,
  onChangeText,
  secureTextEntry,
  style,
  ...textInputProps
}) => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [isFocused, setIsFocused] = useState(false);

  const isPassword = enablePasswordToggle && secureTextEntry;
  const actualSecureTextEntry = isPassword && !isPasswordVisible;

  const handleClear = () => {
    if (onChangeText) {
      onChangeText('');
    }
  };

  const togglePasswordVisibility = () => {
    setIsPasswordVisible((prev) => !prev);
  };

  const getInputStyle = () => {
    if (error) {
      return [styles.input, styles.inputError];
    }
    if (isFocused) {
      return [styles.input, styles.inputFocused];
    }
    return styles.input;
  };

  return (
    <View style={styles.container}>
      {label && <Text style={styles.label}>{label}</Text>}
      <View style={styles.inputContainer}>
        <TextInput
          {...textInputProps}
          style={[getInputStyle(), style]}
          value={value}
          onChangeText={onChangeText}
          secureTextEntry={actualSecureTextEntry}
          placeholderTextColor={colors.textSecondary}
          onFocus={(e) => {
            setIsFocused(true);
            textInputProps.onFocus?.(e);
          }}
          onBlur={(e) => {
            setIsFocused(false);
            textInputProps.onBlur?.(e);
          }}
        />
        {(showClearButton || isPassword) && value && (
          <View style={styles.iconContainer}>
            {showClearButton && (
              <TouchableOpacity
                onPress={handleClear}
                style={styles.iconButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name="close-circle"
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            )}
            {isPassword && (
              <TouchableOpacity
                onPress={togglePasswordVisibility}
                style={styles.iconButton}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <Ionicons
                  name={isPasswordVisible ? 'eye-off' : 'eye'}
                  size={20}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            )}
          </View>
        )}
      </View>
      {error && <Text style={styles.errorText}>{error}</Text>}
    </View>
  );
};

/**
 * Create styles based on theme colors
 */
function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: {
      marginBottom: spacing.md,
    },
    label: {
      ...typography.bodyBold,
      color: colors.text,
      marginBottom: spacing.sm,
    },
    inputContainer: {
      position: 'relative',
    },
    input: {
      ...typography.body,
      color: colors.text,
      backgroundColor: colors.surface,
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: borderRadius.md,
      paddingVertical: spacing.md,
      paddingHorizontal: spacing.md,
      minHeight: 48,
    },
    inputFocused: {
      borderColor: colors.primary,
    },
    inputError: {
      borderColor: colors.error,
    },
    iconContainer: {
      position: 'absolute',
      right: spacing.md,
      top: 0,
      bottom: 0,
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
    },
    iconButton: {
      padding: spacing.xs,
    },
    errorText: {
      ...typography.caption,
      color: colors.error,
      marginTop: spacing.xs,
    },
  });
}
