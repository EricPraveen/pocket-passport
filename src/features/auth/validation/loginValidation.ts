export interface LoginFormValues {
  username: string;
  password: string;
}

export interface LoginValidationErrors {
  username?: string;
  password?: string;
}

export interface LoginValidationResult {
  isValid: boolean;
  errors: LoginValidationErrors;
}

/**
 * Validates the login username without mutating the caller's input string.
 */
export function validateLoginUsername(username: string): string | undefined {
  if (username.trim().length === 0) {
    return 'Username is required.';
  }
  return undefined;
}

/**
 * Validates the login password without trimming or imposing arbitrary complexity
 * rules outside the DummyJSON authentication contract.
 */
export function validateLoginPassword(password: string): string | undefined {
  if (password.length === 0) {
    return 'Password is required.';
  }
  return undefined;
}

export function validateLoginForm(
  values: LoginFormValues,
): LoginValidationResult {
  const usernameError = validateLoginUsername(values.username);
  const passwordError = validateLoginPassword(values.password);

  const errors: LoginValidationErrors = {};
  if (usernameError) {
    errors.username = usernameError;
  }
  if (passwordError) {
    errors.password = passwordError;
  }

  return {
    isValid: !usernameError && !passwordError,
    errors,
  };
}
