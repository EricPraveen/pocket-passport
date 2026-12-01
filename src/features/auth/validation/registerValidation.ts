export interface RegisterFormValues {
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  password: string;
  confirmPassword: string;
}

export interface RegisterValidationErrors {
  firstName?: string;
  lastName?: string;
  username?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
}

export interface RegisterValidationResult {
  isValid: boolean;
  errors: RegisterValidationErrors;
}

const MIN_PASSWORD_LENGTH = 6;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateRegisterFirstName(
  firstName: string,
): string | undefined {
  if (firstName.trim().length === 0) {
    return 'First name is required.';
  }
  return undefined;
}

export function validateRegisterLastName(lastName: string): string | undefined {
  if (lastName.trim().length === 0) {
    return 'Last name is required.';
  }
  return undefined;
}

/**
 * Validates username without mutating the caller's input string.
 */
export function validateRegisterUsername(
  username: string,
): string | undefined {
  if (username.trim().length === 0) {
    return 'Username is required.';
  }
  return undefined;
}

export function validateRegisterEmail(email: string): string | undefined {
  const trimmed = email.trim();
  if (trimmed.length === 0) {
    return 'Email is required.';
  }
  if (!EMAIL_PATTERN.test(trimmed)) {
    return 'Enter a valid email address.';
  }
  return undefined;
}

/**
 * Validates password without trimming or imposing arbitrary symbol rules.
 */
export function validateRegisterPassword(
  password: string,
): string | undefined {
  if (password.length === 0) {
    return 'Password is required.';
  }
  if (password.length < MIN_PASSWORD_LENGTH) {
    return `Password must be at least ${MIN_PASSWORD_LENGTH} characters.`;
  }
  return undefined;
}

export function validateRegisterConfirmPassword(
  password: string,
  confirmPassword: string,
): string | undefined {
  if (confirmPassword.length === 0) {
    return 'Please confirm your password.';
  }
  if (confirmPassword !== password) {
    return 'Passwords do not match.';
  }
  return undefined;
}

export function validateRegisterForm(
  values: RegisterFormValues,
): RegisterValidationResult {
  const errors: RegisterValidationErrors = {};

  const firstNameError = validateRegisterFirstName(values.firstName);
  const lastNameError = validateRegisterLastName(values.lastName);
  const usernameError = validateRegisterUsername(values.username);
  const emailError = validateRegisterEmail(values.email);
  const passwordError = validateRegisterPassword(values.password);
  const confirmPasswordError = validateRegisterConfirmPassword(
    values.password,
    values.confirmPassword,
  );

  if (firstNameError) {
    errors.firstName = firstNameError;
  }
  if (lastNameError) {
    errors.lastName = lastNameError;
  }
  if (usernameError) {
    errors.username = usernameError;
  }
  if (emailError) {
    errors.email = emailError;
  }
  if (passwordError) {
    errors.password = passwordError;
  }
  if (confirmPasswordError) {
    errors.confirmPassword = confirmPasswordError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}
