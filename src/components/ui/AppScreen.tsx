import { StatusBar } from 'expo-status-bar';
import React from 'react';
import {
  type RefreshControlProps,
  ScrollView,
  StyleSheet,
  View,
  type StyleProp,
  type ViewStyle,
} from 'react-native';
import { SafeAreaView, type Edge } from 'react-native-safe-area-context';

import { spacing, useTheme } from '@/theme';

export interface AppScreenProps {
  children: React.ReactNode;
  scrollable?: boolean;
  padded?: boolean;
  edges?: readonly Edge[];
  backgroundColor?: string;
  statusBarStyle?: 'auto' | 'dark' | 'light' | 'inverted';
  refreshControl?: React.ReactElement<RefreshControlProps>;
  style?: StyleProp<ViewStyle>;
  contentContainerStyle?: StyleProp<ViewStyle>;
}

export function AppScreen({
  children,
  scrollable = false,
  padded = true,
  edges = ['top', 'bottom', 'left', 'right'],
  backgroundColor,
  statusBarStyle,
  refreshControl,
  style,
  contentContainerStyle,
}: AppScreenProps): React.JSX.Element {
  const { mode, colors } = useTheme();
  const resolvedBackground = backgroundColor ?? colors.background;
  const resolvedStatusBarStyle =
    statusBarStyle ?? (mode === 'dark' ? 'light' : 'dark');
  const paddingStyle = padded ? styles.padded : undefined;

  return (
    <SafeAreaView
      edges={edges}
      style={[styles.safeArea, { backgroundColor: resolvedBackground }, style]}
    >
      <StatusBar style={resolvedStatusBarStyle} />
      {scrollable ? (
        <ScrollView
          style={styles.flex}
          contentContainerStyle={[
            styles.scrollContent,
            paddingStyle,
            contentContainerStyle,
          ]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
          refreshControl={refreshControl}
        >
          {children}
        </ScrollView>
      ) : (
        <View style={[styles.flex, paddingStyle, contentContainerStyle]}>
          {children}
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  padded: {
    padding: spacing.lg,
  },
  scrollContent: {
    flexGrow: 1,
  },
});
