import {
  validateRegisterConfirmPassword,
  validateRegisterEmail,
  validateRegisterFirstName,
  validateRegisterForm,
  validateRegisterLastName,
  validateRegisterPassword,
  validateRegisterUsername,
} from '@/features/auth/validation/registerValidation';

describe('registerValidation', () => {
  it('rejects empty or whitespace-only first and last names', () => {
    expect(validateRegisterFirstName('')).toBe('First name is required.');
    expect(validateRegisterFirstName('   ')).toBe('First name is required.');
    expect(validateRegisterLastName('')).toBe('Last name is required.');
    expect(validateRegisterLastName('   ')).toBe('Last name is required.');
  });

  it('rejects empty or whitespace-only usernames', () => {
    expect(validateRegisterUsername('')).toBe('Username is required.');
    expect(validateRegisterUsername('  \t ')).toBe('Username is required.');
  });

  it('validates email presence and format', () => {
    expect(validateRegisterEmail('')).toBe('Email is required.');
    expect(validateRegisterEmail('invalid-email')).toBe(
      'Enter a valid email address.',
    );
    expect(validateRegisterEmail('user@example.com')).toBeUndefined();
  });

  it('validates password presence and minimum length without trimming', () => {
    expect(validateRegisterPassword('')).toBe('Password is required.');
    expect(validateRegisterPassword('12345')).toBe(
      'Password must be at least 6 characters.',
    );
    expect(validateRegisterPassword(' 12345')).toBeUndefined();
  });

  it('validates confirm password presence and exact match', () => {
    expect(validateRegisterConfirmPassword('secret1', '')).toBe(
      'Please confirm your password.',
    );
    expect(validateRegisterConfirmPassword('secret1', 'secret2')).toBe(
      'Passwords do not match.',
    );
    expect(validateRegisterConfirmPassword(' secret1', 'secret1')).toBe(
      'Passwords do not match.',
    );
    expect(validateRegisterConfirmPassword('secret1', 'secret1')).toBeUndefined();
  });

  it('validates complete registration form accurately', () => {
    const invalidResult = validateRegisterForm({
      firstName: '',
      lastName: '',
      username: ' ',
      email: 'bad',
      password: '123',
      confirmPassword: '456',
    });

    expect(invalidResult.isValid).toBe(false);
    expect(Object.keys(invalidResult.errors)).toHaveLength(6);

    const validResult = validateRegisterForm({
      firstName: 'Ada',
      lastName: 'Lovelace',
      username: 'adalovelace',
      email: 'ada@example.com',
      password: 'sampleValue123',
      confirmPassword: 'sampleValue123',
    });

    expect(validResult).toEqual({ isValid: true, errors: {} });
  });
});
