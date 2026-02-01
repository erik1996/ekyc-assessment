/**
 * App Navigator - Main navigation component with auth gating
 */

import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { useAuth } from '../hooks/useAuth';
import { useSessionCheck } from '../hooks/useSessionCheck';
import { useTheme } from '../hooks/useTheme';
import { LoginScreen } from '../screens/LoginScreen';
import type { RootStackParamList } from '../types/navigation';
import { MainTabs } from './MainTabs';
import { createNavigationTheme } from './theme';

const Stack = createNativeStackNavigator<RootStackParamList>();

/**
 * Loading screen component
 */
const LoadingScreen: React.FC = () => {
  const { colors } = useTheme();
  return (
    <View style={[styles.loadingContainer, { backgroundColor: colors.background }]}>
      <ActivityIndicator size="large" color={colors.primary} />
    </View>
  );
};

/**
 * App Navigator Component
 */
export const AppNavigator: React.FC = () => {
  const { theme, colors } = useTheme();
  const {  initialize, isAuthenticated: userIsAuthenticated } = useAuth();
  const [isInitialized, setIsInitialized] = useState(false);

  // Initialize auth on mount
  useEffect(() => {
    void initialize().then(() => {
      setIsInitialized(true);
    });
  }, [initialize]);

  // Session check hook (only when authenticated)
  // Note: useSessionCheck has internal guards to only run when authenticated
  useSessionCheck({ enableAlerts: false });

  // Show loading screen while initializing
  if (!isInitialized) {
    return <LoadingScreen />;
  }

  const navigationTheme = createNavigationTheme(theme);

  return (
    <NavigationContainer 
      theme={navigationTheme}
      key={userIsAuthenticated ? 'authenticated' : 'unauthenticated'}
    >
      <Stack.Navigator
        screenOptions={{
          headerStyle: {
            backgroundColor: colors.card,
          },
          headerTintColor: colors.text,
          headerShadowVisible: false,
        }}
        initialRouteName={userIsAuthenticated ? 'Main' : 'Login'}
      >
        <Stack.Screen
          name="Login"
          component={LoginScreen}
          options={{ headerShown: false }}
        />
        <Stack.Screen
          name="Main"
          component={MainTabs}
          options={{ headerShown: false }}
        />
      </Stack.Navigator>
    </NavigationContainer>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});
