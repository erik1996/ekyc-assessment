/**
 * Navigation types
 */

import type { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import type { CompositeScreenProps, NavigatorScreenParams } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';

/**
 * Root stack param list
 */
export type RootStackParamList = {
  Login: undefined;
  Main: NavigatorScreenParams<MainTabParamList>;
};

/**
 * Main tab param list
 */
export type MainTabParamList = {
  Home: undefined;
  Onboarding: undefined;
  Settings: undefined;
};

/**
 * Root stack screen props
 */
export type RootStackScreenProps<T extends keyof RootStackParamList> =
  NativeStackScreenProps<RootStackParamList, T>;

/**
 * Main tab screen props
 */
export type MainTabScreenProps<T extends keyof MainTabParamList> = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, T>,
  RootStackScreenProps<keyof RootStackParamList>
>;

/**
 * Login screen props
 */
export type LoginScreenProps = RootStackScreenProps<'Login'>;

/**
 * Home screen props
 */
export type HomeScreenProps = MainTabScreenProps<'Home'>;

/**
 * Onboarding screen props
 */
export type OnboardingScreenProps = MainTabScreenProps<'Onboarding'>;

/**
 * Settings screen props
 */
export type SettingsScreenProps = MainTabScreenProps<'Settings'>;
