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
} from '@/components/ui';
import { useAuth } from '@/features/auth/hooks/useAuth';
import {
  validateRegisterConfirmPassword,
  validateRegisterEmail,
  validateRegisterFirstName,
  validateRegisterForm,
  validateRegisterLastName,
  validateRegisterPassword,
  validateRegisterUsername,
  type RegisterValidationErrors,
} from '@/features/auth/validation/registerValidation';
import type { AuthStackScreenProps } from '@/navigation/types/navigation.types';
import { radius, spacing, useTheme } from '@/theme';

type Props = AuthStackScreenProps<'Register'>;

type TextInputRef = React.ComponentRef<typeof TextInput>;

const SIMULATED_SUCCESS_MESSAGE =
  'Registration request completed successfully. DummyJSON simulates user creation, so this account may not be available for future login.';

export function RegisterScreen({ navigation }: Props): React.JSX.Element {
  const { colors } = useTheme();
  const { register, isRegistering } = useAuth();

  const [firstName, setFirstName] = React.useState('');
  const [lastName, setLastName] = React.useState('');
  const [username, setUsername] = React.useState('');
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [confirmPassword, setConfirmPassword] = React.useState('');
  const [isPasswordVisible, setIsPasswordVisible] = React.useState(false);
  const [isConfirmPasswordVisible, setIsConfirmPasswordVisible] =
    React.useState(false);
  const [fieldErrors, setFieldErrors] =
    React.useState<RegisterValidationErrors>({});
  const [apiError, setApiError] = React.useState<string | null>(null);
  const [successMessage, setSuccessMessage] = React.useState<string | null>(
    null,
  );

  const lastNameRef = React.useRef<TextInputRef>(null);
  const usernameRef = React.useRef<TextInputRef>(null);
  const emailRef = React.useRef<TextInputRef>(null);
  const passwordRef = React.useRef<TextInputRef>(null);
  const confirmPasswordRef = React.useRef<TextInputRef>(null);

  const clearFeedback = (): void => {
    if (apiError) {
      setApiError(null);
    }
    if (successMessage) {
      setSuccessMessage(null);
    }
  };

  const handleFirstNameChange = (value: string): void => {
    setFirstName(value);
    clearFeedback();
    if (fieldErrors.firstName) {
      setFieldErrors((prev) => ({
        ...prev,
        firstName: validateRegisterFirstName(value),
      }));
    }
  };

  const handleLastNameChange = (value: string): void => {
    setLastName(value);
    clearFeedback();
    if (fieldErrors.lastName) {
      setFieldErrors((prev) => ({
        ...prev,
        lastName: validateRegisterLastName(value),
      }));
    }
  };

  const handleUsernameChange = (value: string): void => {
    setUsername(value);
    clearFeedback();
    if (fieldErrors.username) {
      setFieldErrors((prev) => ({
        ...prev,
        username: validateRegisterUsername(value),
      }));
    }
  };

  const handleEmailChange = (value: string): void => {
    setEmail(value);
    clearFeedback();
    if (fieldErrors.email) {
      setFieldErrors((prev) => ({
        ...prev,
        email: validateRegisterEmail(value),
      }));
    }
  };

  const handlePasswordChange = (value: string): void => {
    setPassword(value);
    clearFeedback();
    if (fieldErrors.password || fieldErrors.confirmPassword) {
      setFieldErrors((prev) => ({
        ...prev,
        password: prev.password ? validateRegisterPassword(value) : undefined,
        confirmPassword: prev.confirmPassword
          ? validateRegisterConfirmPassword(value, confirmPassword)
          : undefined,
      }));
    }
  };

  const handleConfirmPasswordChange = (value: string): void => {
    setConfirmPassword(value);
    clearFeedback();
    if (fieldErrors.confirmPassword) {
      setFieldErrors((prev) => ({
        ...prev,
        confirmPassword: validateRegisterConfirmPassword(password, value),
      }));
    }
  };

  const handleNavigateToLogin = (): void => {
    setPassword('');
    setConfirmPassword('');
    navigation.navigate('Login');
  };

  const handleSubmit = async (): Promise<void> => {
    if (isRegistering) {
      return;
    }

    setApiError(null);
    setSuccessMessage(null);

    const validation = validateRegisterForm({
      firstName,
      lastName,
      username,
      email,
      password,
      confirmPassword,
    });
    setFieldErrors(validation.errors);

    if (!validation.isValid) {
      return;
    }

    const result = await register({
      firstName: firstName.trim(),
      lastName: lastName.trim(),
      username,
      email: email.trim(),
      password,
    });

    if (!result.success) {
      setApiError(result.error);
      return;
    }

    setFirstName('');
    setLastName('');
    setUsername('');
    setEmail('');
    setPassword('');
    setConfirmPassword('');
    setFieldErrors({});
    setSuccessMessage(SIMULATED_SUCCESS_MESSAGE);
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
              <View
                style={[styles.badge, { backgroundColor: colors.primaryLight }]}
              >
                <AppIcon name="compass" size={22} color={colors.primary} />
              </View>
              <AppText variant="label" color={colors.primary}>
                Pocket Passport
              </AppText>
            </View>
            <AppText variant="heading">Create Account</AppText>
            <AppText variant="body" color={colors.textSecondary}>
              Submit demo registration details through DummyJSON before signing
              in.
            </AppText>
          </View>

          {successMessage ? (
            <View
              style={[
                styles.successBanner,
                {
                  backgroundColor: colors.successBackground,
                  borderColor: colors.success,
                },
              ]}
              accessibilityRole="alert"
              accessibilityLiveRegion="polite"
            >
              <AppIcon name="check-circle" size={18} color={colors.success} />
              <View style={styles.bannerContent}>
                <AppText variant="caption" color={colors.success}>
                  {successMessage}
                </AppText>
                <AppButton
                  title="Go to Sign In"
                  variant="primary"
                  leadingIcon="log-in"
                  onPress={handleNavigateToLogin}
                />
              </View>
            </View>
          ) : null}

          {apiError ? (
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
                {apiError}
              </AppText>
            </View>
          ) : null}

          <AppCard style={styles.card}>
            <AppInput
              label="First Name"
              placeholder="Enter your first name"
              value={firstName}
              onChangeText={handleFirstNameChange}
              error={fieldErrors.firstName}
              leadingIcon="user"
              autoCapitalize="words"
              autoComplete="given-name"
              textContentType="givenName"
              returnKeyType="next"
              disabled={isRegistering}
              onSubmitEditing={() => lastNameRef.current?.focus()}
            />

            <AppInput
              inputRef={lastNameRef}
              label="Last Name"
              placeholder="Enter your last name"
              value={lastName}
              onChangeText={handleLastNameChange}
              error={fieldErrors.lastName}
              leadingIcon="user"
              autoCapitalize="words"
              autoComplete="family-name"
              textContentType="familyName"
              returnKeyType="next"
              disabled={isRegistering}
              onSubmitEditing={() => usernameRef.current?.focus()}
            />

            <AppInput
              inputRef={usernameRef}
              label="Username"
              placeholder="Choose a username"
              value={username}
              onChangeText={handleUsernameChange}
              error={fieldErrors.username}
              leadingIcon="at-sign"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="username"
              textContentType="username"
              returnKeyType="next"
              disabled={isRegistering}
              onSubmitEditing={() => emailRef.current?.focus()}
            />

            <AppInput
              inputRef={emailRef}
              label="Email"
              placeholder="Enter your email address"
              value={email}
              onChangeText={handleEmailChange}
              error={fieldErrors.email}
              leadingIcon="mail"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
              textContentType="emailAddress"
              returnKeyType="next"
              disabled={isRegistering}
              onSubmitEditing={() => passwordRef.current?.focus()}
            />

            <AppInput
              inputRef={passwordRef}
              label="Password"
              placeholder="Enter a password"
              value={password}
              onChangeText={handlePasswordChange}
              error={fieldErrors.password}
              leadingIcon="lock"
              secureTextEntry={!isPasswordVisible}
              trailingIcon={isPasswordVisible ? 'eye-off' : 'eye'}
              onTrailingPress={() => setIsPasswordVisible((prev) => !prev)}
              trailingAccessibilityLabel={
                isPasswordVisible ? 'Hide password' : 'Show password'
              }
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="next"
              disabled={isRegistering}
              onSubmitEditing={() => confirmPasswordRef.current?.focus()}
            />

            <AppInput
              inputRef={confirmPasswordRef}
              label="Confirm Password"
              placeholder="Re-enter your password"
              value={confirmPassword}
              onChangeText={handleConfirmPasswordChange}
              error={fieldErrors.confirmPassword}
              leadingIcon="lock"
              secureTextEntry={!isConfirmPasswordVisible}
              trailingIcon={isConfirmPasswordVisible ? 'eye-off' : 'eye'}
              onTrailingPress={() =>
                setIsConfirmPasswordVisible((prev) => !prev)
              }
              trailingAccessibilityLabel={
                isConfirmPasswordVisible
                  ? 'Hide confirm password'
                  : 'Show confirm password'
              }
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="new-password"
              textContentType="newPassword"
              returnKeyType="done"
              disabled={isRegistering}
              onSubmitEditing={() => void handleSubmit()}
            />

            <AppButton
              title="Create Account"
              variant="accent"
              leadingIcon="user-plus"
              loading={isRegistering}
              disabled={isRegistering}
              accessibilityLabel="Create Pocket Passport account"
              onPress={() => void handleSubmit()}
            />

            <AppDivider spacingSize="sm" />

            <View style={styles.loginRow}>
              <AppText variant="body" color={colors.textSecondary}>
                Already have an account?
              </AppText>
              <AppButton
                title="Sign in"
                variant="ghost"
                disabled={isRegistering}
                accessibilityLabel="Already have an account? Sign in"
                onPress={handleNavigateToLogin}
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
    gap: spacing.sm,
    marginBottom: spacing.xs,
  },
  badge: {
    width: 44,
    height: 44,
    borderRadius: radius.full,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successBanner: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.sm,
    borderWidth: 1,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  bannerContent: {
    flex: 1,
    gap: spacing.sm,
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
  loginRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    flexWrap: 'wrap',
    gap: spacing.xs,
  },
});
