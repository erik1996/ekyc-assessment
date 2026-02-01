/**
 * Stepper component - Multi-step progress indicator
 */

import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { useTheme } from '../hooks/useTheme';
import { borderRadius, spacing, typography } from '../theme/colors';

export interface StepperStep {
  id: string;
  name: string;
  number?: number;
}

export interface StepperProps {
  steps: StepperStep[];
  currentStep: number; // 0-based index
  currentValues?: Record<string, unknown>;
  getStepValue?: (stepId: string) => unknown;
  showStepNumber?: boolean;
}

/**
 * Stepper component
 */
export const Stepper: React.FC<StepperProps> = ({
  steps,
  currentStep,
  currentValues,
  getStepValue,
  showStepNumber = false,
}) => {
  const { colors } = useTheme();
  const styles = React.useMemo(() => createStyles(colors), [colors]);

  const getStepStatus = (index: number): 'completed' | 'active' | 'pending' => {
    if (index < currentStep) {
      return 'completed';
    }
    if (index === currentStep) {
      return 'active';
    }
    return 'pending';
  };

  const isStepCompleted = (step: StepperStep, index: number): boolean => {
    if (index < currentStep) {
      return true;
    }
    // Check if step has a value
    if (currentValues?.[step.id]) {
      return true;
    }
    if (getStepValue) {
      const value = getStepValue(step.id);
      return value !== undefined && value !== null && value !== '';
    }
    return false;
  };

  return (
    <View style={styles.container}>
      {steps.map((step, index) => {
        const status = getStepStatus(index);
        const completed = isStepCompleted(step, index);
        const stepNumber = step.number ?? index + 1;

        return (
          <View key={step.id} style={styles.stepContainer}>
            {/* Step Circle */}
            <View
              style={[
                styles.stepCircle,
                status === 'active' && styles.stepCircleActive,
                (completed || status === 'completed') && styles.stepCircleCompleted,
                status === 'pending' && styles.stepCirclePending,
              ]}
            >
              {completed || status === 'completed' ? (
                <Text style={styles.checkmark}>✓</Text>
              ) : (
                <Text
                  style={[
                    styles.stepNumber,
                    status === 'active' && styles.stepNumberActive,
                    status === 'pending' && styles.stepNumberPending,
                  ]}
                >
                  {showStepNumber ? stepNumber : stepNumber}
                </Text>
              )}
            </View>

             {/* Step Label - Always below circle */}
             {!showStepNumber && (
               <Text
                 style={[
                   styles.stepLabel,
                   status === 'active' && styles.stepLabelActive,
                   status === 'completed' && styles.stepLabelCompleted,
                   status === 'pending' && styles.stepLabelPending,
                 ]}
                 numberOfLines={1}
                 ellipsizeMode="tail"
               >
                 {step.name}
               </Text>
             )}

            {/* Connector Line */}
            {index < steps.length - 1 && (
              <View
                style={[
                  styles.connector,
                  index < currentStep && styles.connectorCompleted,
                  index >= currentStep && styles.connectorPending,
                ]}
              />
            )}
          </View>
        );
      })}
    </View>
  );
};

/**
 * Create styles based on theme colors
 */
function createStyles(colors: ReturnType<typeof useTheme>['colors']) {
  return StyleSheet.create({
    container: {
      flexDirection: 'row',
      alignItems: 'flex-start',
      justifyContent: 'space-between',
      paddingVertical: spacing.md,
      width: '100%',
    },
    stepContainer: {
      flex: 1,
      alignItems: 'center',
      justifyContent: 'flex-start',
      position: 'relative',
      minWidth: 0, // Allow flex shrinking
    },
    stepCircle: {
      width: 40,
      height: 40,
      borderRadius: borderRadius.full,
      backgroundColor: colors.surface,
      borderWidth: 2,
      borderColor: colors.border,
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 2,
      flexShrink: 0, // Prevent circle from shrinking
    },
    stepCircleActive: {
      backgroundColor: colors.primary,
      borderColor: colors.primary,
    },
    stepCircleCompleted: {
      backgroundColor: colors.success,
      borderColor: colors.success,
    },
    stepCirclePending: {
      backgroundColor: colors.surface,
      borderColor: colors.border,
    },
    stepNumber: {
      ...typography.bodyBold,
      fontSize: 16,
      color: colors.textSecondary,
    },
    stepNumberActive: {
      color: colors.onPrimary,
    },
    stepNumberPending: {
      color: colors.textSecondary,
    },
    checkmark: {
      ...typography.bodyBold,
      fontSize: 18,
      color: colors.onPrimary,
    },
    stepLabel: {
      ...typography.caption,
      color: colors.textSecondary,
      marginTop: spacing.xs,
      textAlign: 'center',
      fontSize: 11,
      maxWidth: '100%',
      flexShrink: 1,
    },
    stepLabelActive: {
      color: colors.primary,
      ...typography.bodyBold,
    },
    stepLabelCompleted: {
      color: colors.success,
    },
    stepLabelPending: {
      color: colors.textSecondary,
    },
    connector: {
      position: 'absolute',
      top: 20, // Center of circle (40/2)
      left: '50%',
      right: 0,
      height: 2,
      zIndex: 1,
      marginLeft: 20, // Half of circle width (40/2)
    },
    connectorCompleted: {
      backgroundColor: colors.success,
    },
    connectorPending: {
      backgroundColor: colors.border,
    },
  });
}
