import {
  validateLoginForm,
  validateLoginPassword,
  validateLoginUsername,
} from '@/features/auth/validation/loginValidation';

describe('loginValidation', () => {
  it('rejects an empty username', () => {
    expect(validateLoginUsername('')).toBe('Username is required.');
  });

  it('rejects a whitespace-only username', () => {
    expect(validateLoginUsername('   \t\n  ')).toBe('Username is required.');
  });

  it('rejects an empty password', () => {
    expect(validateLoginPassword('')).toBe('Password is required.');
  });

  it('accepts non-empty username and password without altering credentials', () => {
    const result = validateLoginForm({
      username: 'sampleUser',
      password: ' samplePass ',
    });

    expect(result).toEqual({
      isValid: true,
      errors: {},
    });
  });

  it('returns field-specific errors when both fields are invalid', () => {
    const result = validateLoginForm({
      username: '   ',
      password: '',
    });

    expect(result).toEqual({
      isValid: false,
      errors: {
        username: 'Username is required.',
        password: 'Password is required.',
      },
    });
  });
});
