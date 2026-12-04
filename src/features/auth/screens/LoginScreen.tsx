import React from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
  TextInput,
  View,
} from 'react-native';

import {
  AppButton,
  AppCard,
  AppDivider,
  AppIcon,
  AppInput,
  AppScreen,
  AppText,
  ThemeToggleButton,
} from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  validateLoginForm,
  validateLoginPassword,
  validateLoginUsername,
  type LoginValidationErrors,
} from '@/features/auth/validation/loginValidation';
import type { AuthStackScreenProps } from '@/navigation/types/navigation.types';
import { radius, spacing, useTheme } from '@/theme';

type Props = AuthStackScreenProps<'Login'>;

export function LoginScreen({ navigation }: Props): React.JSX.Element {
  const { colors } = useTheme();
  const {
    login,
    isLoggingIn,
    error,
    restorationErrorType,
    restoreSession,
    clearError,
  } = useAuth();

  const [username, setUsername] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);
  const [fieldErrors, setFieldErrors] = React.useState<LoginValidationErrors>(
    {},
  );
  const passwordInputRef = React.useRef<React.ComponentRef<typeof TextInput>>(
    null,
  );

  const handleUsernameChange = (value: string): void => {
    setUsername(value);
    if (error) {
      clearError();
    }
    if (fieldErrors.username) {
      setFieldErrors((prev) => ({
        ...prev,
        username: validateLoginUsername(value),
      }));
    }
  };

  const handlePasswordChange = (value: string): void => {
    setPassword(value);
    if (error) {
      clearError();
    }
    if (fieldErrors.password) {
      setFieldErrors((prev) => ({
        ...prev,
        password: validateLoginPassword(value),
      }));
    }
  };

  const handleTogglePasswordVisibility = (): void => {
    setIsPasswordVisible((prev) => !prev);
  };

  const handleSubmit = async (): Promise<void> => {
    if (isLoggingIn) {
      return;
    }

    const validation = validateLoginForm({ username, password });
    setFieldErrors(validation.errors);

    if (!validation.isValid) {
      return;
    }

    await login({ username, password });
  };

  return (
    <AppScreen scrollable contentContainerStyle={styles.screenContent}>
      <KeyboardAvoidingView
        style={styles.keyboardContainer}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.container}>
          <View style={styles.header}>
            <View style={styles.brandRow}>
              <View style={styles.brandLeft}>
                <View
                  style={[
                    styles.badge,
                    { backgroundColor: colors.secondaryLight },
                  ]}
                >
                  <AppIcon name="compass" size={22} color={colors.primary} />
                </View>
                <AppText variant="label" color={colors.primary}>
                  Pocket Passport
                </AppText>
              </View>
              <ThemeToggleButton />
            </View>
            <AppText variant="heading">Welcome Back</AppText>
            <AppText variant="body" color={colors.textSecondary}>
              Sign in to explore countries and save your travel favourites.
            </AppText>
          </View>

          {error ? (
            <View
              style={[
                styles.errorBanner,
                {
                  backgroundColor: colors.errorBackground,
                  borderColor: colors.error,
                },
              ]}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
            >
              <AppIcon name="alert-circle" size={18} color={colors.error} />
              <AppText
                variant="caption"
                color={colors.error}
                style={styles.errorBannerText}
              >
                {error}
              </AppText>
            </View>
          ) : null}

          {restorationErrorType === 'network' ? (
            <AppButton
              title="Retry Saved Session"
              variant="outline"
              leadingIcon="refresh-cw"
              disabled={isLoggingIn}
              onPress={() => void restoreSession()}
            />
          ) : null}

          <AppCard style={styles.card}>
            <AppInput
              label="Username"
              placeholder="Enter your username"
              value={username}
              onChangeText={handleUsernameChange}
              error={fieldErrors.username}
              leadingIcon="user"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              returnKeyType="next"
              disabled={isLoggingIn}
              onSubmitEditing={() => passwordInputRef.current?.focus()}
            />

            <AppInput
              inputRef={passwordInputRef}
              label="Password"
              placeholder="Enter your password"
              value={password}
              onChangeText={handlePasswordChange}
              error={fieldErrors.password}
              leadingIcon="lock"
              secureTextEntry={!isPasswordVisible}
              trailingIcon={isPasswordVisible ? 'eye-off' : 'eye'}
              onTrailingPress={handleTogglePasswordVisibility}
              trailingAccessibilityLabel={
                isPasswordVisible ? 'Hide password' : 'Show password'
              }
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="password"
              textContentType="password"
              returnKeyType="done"
              disabled={isLoggingIn}
              onSubmitEditing={() => void handleSubmit()}
            />

            <AppButton
              title="Sign In"
              variant="accent"
              leadingIcon="log-in"
              loading={isLoggingIn}
              disabled={isLoggingIn}
              accessibilityLabel="Sign in to Pocket Passport"
              onPress={() => void handleSubmit()}
            />

            <AppDivider spacingSize="sm" />

            <View style={styles.registerRow}>
              <AppText variant="body" color={colors.textSecondary}>
                Don&apos;t have an account?
              </AppText>
              <AppButton
                title="Sign up"
                variant="ghost"
                disabled={isLoggingIn}
                accessibilityLabel="Don't have an account? Sign up"
                onPress={() => navigation.navigate('Register')}
              />
            </View>
          </AppCard>
        </View>
      </KeyboardAvoidingView>
    </AppScreen>
  );
}

const styles = StyleSheet.create({
  screenContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  keyboardContainer: {
    width: '100%',
    alignItems: 'center',
  },
  container: {
    width: '100%',
    maxWidth: 480,
    gap: spacing.lg,
  },
  header: {
    gap: spacing.xs,
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  brandLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  errorBannerText: {
    flex: 1,
  },
  card: {
    gap: spacing.md,
  },
  registerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
