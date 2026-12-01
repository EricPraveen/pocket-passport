import React from 'react';

import {
  AppButton,
  AppInput,
  AppText,
  type AppButtonProps,
  type AppInputProps,
} from '@/components/ui';
import { useAuth, type UseAuthResult } from '@/features/auth/hooks/useAuth';
import { RegisterScreen } from '@/features/auth/screens/RegisterScreen';
import type { AuthStackScreenProps } from '@/navigation/types/navigation.types';
import { theme } from '@/theme';

jest.mock('@expo/vector-icons/Feather', () => () => null);

jest.mock('@/features/auth/hooks/useAuth', () => ({
  useAuth: jest.fn(),
}));

const mockedUseAuth = jest.mocked(useAuth);

type ElementNode = React.ReactElement<Record<string, unknown>>;

function collectElements(
  node: React.ReactNode,
  predicate: (el: ElementNode) => boolean,
  acc: ElementNode[] = [],
): ElementNode[] {
  if (
    !node ||
    typeof node === 'boolean' ||
    typeof node === 'string' ||
    typeof node === 'number'
  ) {
    return acc;
  }
  if (Array.isArray(node)) {
    node.forEach((child) => collectElements(child, predicate, acc));
    return acc;
  }
  if (React.isValidElement(node)) {
    const el = node as ElementNode;
    if (predicate(el)) {
      acc.push(el);
    }
    if (el.props && 'children' in el.props) {
      collectElements(el.props.children as React.ReactNode, predicate, acc);
    }
  }
  return acc;
}

describe('RegisterScreen', () => {
  let stateSlots: unknown[] = [];
  let hookIndex = 0;

  const mockRegister = jest.fn();
  const mockLogin = jest.fn();
  const mockNavigate = jest.fn();

  const mockNavigation = {
    navigate: mockNavigate,
  } as unknown as AuthStackScreenProps<'Register'>['navigation'];

  const mockRoute = {
    key: 'Register-test',
    name: 'Register',
    params: undefined,
  } as AuthStackScreenProps<'Register'>['route'];

  function setupAuthMock(overrides: Partial<UseAuthResult> = {}): void {
    mockedUseAuth.mockReturnValue({
      user: null,
      status: 'unauthenticated',
      isAuthenticated: false,
      isInitializing: false,
      isLoggingIn: false,
      isRegistering: false,
      error: null,
      restorationErrorType: null,
      login: mockLogin,
      register: mockRegister,
      logout: jest.fn(),
      restoreSession: jest.fn(),
      clearError: jest.fn(),
      ...overrides,
    });
  }

  function renderScreen(): React.JSX.Element {
    hookIndex = 0;
    return RegisterScreen({ navigation: mockNavigation, route: mockRoute });
  }

  function findInput(tree: React.JSX.Element, label: string): AppInputProps {
    const inputs = collectElements(tree, (el) => el.type === AppInput);
    const match = inputs.find((el) => el.props.label === label);
    if (!match) {
      throw new Error(`Input "${label}" not found`);
    }
    return match.props as unknown as AppInputProps;
  }

  function findButton(tree: React.JSX.Element, title: string): AppButtonProps {
    const buttons = collectElements(tree, (el) => el.type === AppButton);
    const match = buttons.find((el) => el.props.title === title);
    if (!match) {
      throw new Error(`Button "${title}" not found`);
    }
    return match.props as unknown as AppButtonProps;
  }

  function collectTextValues(tree: React.JSX.Element): string[] {
    return collectElements(tree, (el) => el.type === AppText).map((el) =>
      String(el.props.children),
    );
  }

  function fillValidForm(tree: React.JSX.Element): React.JSX.Element {
    findInput(tree, 'First Name').onChangeText('Ada');
    findInput(tree, 'Last Name').onChangeText('Lovelace');
    findInput(tree, 'Username').onChangeText('adalovelace');
    findInput(tree, 'Email').onChangeText('ada@example.com');
    findInput(tree, 'Password').onChangeText('samplePass123');
    findInput(tree, 'Confirm Password').onChangeText('samplePass123');
    return renderScreen();
  }

  beforeEach(() => {
    jest.clearAllMocks();
    stateSlots = [];
    hookIndex = 0;

    jest
      .spyOn(React, 'useState')
      .mockImplementation(((initialState: unknown) => {
        const currentIndex = hookIndex++;
        if (!(currentIndex in stateSlots)) {
          stateSlots[currentIndex] =
            typeof initialState === 'function'
              ? (initialState as () => unknown)()
              : initialState;
        }
        const setState = (updater: unknown) => {
          stateSlots[currentIndex] =
            typeof updater === 'function'
              ? (updater as (prev: unknown) => unknown)(
                  stateSlots[currentIndex],
                )
              : updater;
        };
        return [stateSlots[currentIndex], setState];
      }) as typeof React.useState);

    jest.spyOn(React, 'useRef').mockImplementation((initialValue) => ({
      current: initialValue,
    }));
    jest.spyOn(React, 'useContext').mockReturnValue(theme);

    setupAuthMock();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  it('renders header, all six required inputs, and actions', () => {
    const tree = renderScreen();
    const texts = collectTextValues(tree);

    expect(texts).toContain('Pocket Passport');
    expect(texts).toContain('Create Account');
    expect(findInput(tree, 'First Name').value).toBe('');
    expect(findInput(tree, 'Last Name').value).toBe('');
    expect(findInput(tree, 'Username').value).toBe('');
    expect(findInput(tree, 'Email').keyboardType).toBe('email-address');
    expect(findInput(tree, 'Password').secureTextEntry).toBe(true);
    expect(findInput(tree, 'Confirm Password').secureTextEntry).toBe(true);
    expect(findButton(tree, 'Create Account').disabled).toBe(false);
    expect(findButton(tree, 'Sign in').title).toBe('Sign in');
  });

  it('validates all required fields and prevents API submission when invalid', async () => {
    let tree = renderScreen();
    findInput(tree, 'Email').onChangeText('not-an-email');
    findInput(tree, 'Password').onChangeText('samplePass123');
    findInput(tree, 'Confirm Password').onChangeText('differentPass');
    tree = renderScreen();

    await findButton(tree, 'Create Account').onPress();
    tree = renderScreen();

    expect(mockRegister).not.toHaveBeenCalled();
    expect(findInput(tree, 'First Name').error).toBe('First name is required.');
    expect(findInput(tree, 'Last Name').error).toBe('Last name is required.');
    expect(findInput(tree, 'Username').error).toBe('Username is required.');
    expect(findInput(tree, 'Email').error).toBe('Enter a valid email address.');
    expect(findInput(tree, 'Confirm Password').error).toBe(
      'Passwords do not match.',
    );
  });

  it('submits valid registration without confirmPassword, displays simulated notice, and never auto-authenticates', async () => {
    mockRegister.mockResolvedValueOnce({
      success: true,
      user: {
        id: 209,
        firstName: 'Ada',
        lastName: 'Lovelace',
        username: 'adalovelace',
        email: 'ada@example.com',
      },
    });

    let tree = renderScreen();
    tree = fillValidForm(tree);

    await findButton(tree, 'Create Account').onPress();
    tree = renderScreen();

    expect(mockRegister).toHaveBeenCalledTimes(1);
    const submittedPayload = mockRegister.mock.calls[0][0] as Record<
      string,
      unknown
    >;
    expect(submittedPayload).toEqual({
      firstName: 'Ada',
      lastName: 'Lovelace',
      username: 'adalovelace',
      email: 'ada@example.com',
      password: 'samplePass123',
    });
    expect(submittedPayload).not.toHaveProperty('confirmPassword');
    expect(mockLogin).not.toHaveBeenCalled();

    const texts = collectTextValues(tree);
    expect(
      texts.some((t) =>
        t.includes('DummyJSON simulates user creation'),
      ),
    ).toBe(true);
    expect(findInput(tree, 'Password').value).toBe('');
    expect(findInput(tree, 'Confirm Password').value).toBe('');

    findButton(tree, 'Go to Sign In').onPress();
    expect(mockNavigate).toHaveBeenCalledWith('Login');
  });

  it('disables inputs and buttons and prevents duplicate submissions while registering', async () => {
    setupAuthMock({ isRegistering: true });
    let tree = renderScreen();
    tree = fillValidForm(tree);

    const submitButton = findButton(tree, 'Create Account');
    expect(submitButton.loading).toBe(true);
    expect(submitButton.disabled).toBe(true);
    expect(findInput(tree, 'First Name').disabled).toBe(true);
    expect(findInput(tree, 'Password').disabled).toBe(true);
    expect(findButton(tree, 'Sign in').disabled).toBe(true);

    await submitButton.onPress();
    expect(mockRegister).not.toHaveBeenCalled();
  });

  it('displays API and network errors cleanly without navigating away', async () => {
    mockRegister.mockResolvedValueOnce({
      success: false,
      error:
        'Network error while submitting registration. Please check your connection and try again.',
    });

    let tree = renderScreen();
    tree = fillValidForm(tree);

    await findButton(tree, 'Create Account').onPress();
    tree = renderScreen();

    expect(collectTextValues(tree)).toContain(
      'Network error while submitting registration. Please check your connection and try again.',
    );
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('toggles password and confirm password visibility while preserving values', () => {
    let tree = renderScreen();
    findInput(tree, 'Password').onChangeText('samplePass123');
    findInput(tree, 'Confirm Password').onChangeText('samplePass123');
    tree = renderScreen();

    findInput(tree, 'Password').onTrailingPress?.();
    findInput(tree, 'Confirm Password').onTrailingPress?.();
    tree = renderScreen();

    expect(findInput(tree, 'Password').secureTextEntry).toBe(false);
    expect(findInput(tree, 'Password').value).toBe('samplePass123');
    expect(findInput(tree, 'Confirm Password').secureTextEntry).toBe(false);
    expect(findInput(tree, 'Confirm Password').value).toBe('samplePass123');
  });

  it('clears sensitive password fields and navigates back to Login when Sign in is pressed', () => {
    let tree = renderScreen();
    findInput(tree, 'Password').onChangeText('samplePass123');
    findInput(tree, 'Confirm Password').onChangeText('samplePass123');
    tree = renderScreen();

    findButton(tree, 'Sign in').onPress();
    tree = renderScreen();

    expect(mockNavigate).toHaveBeenCalledWith('Login');
    expect(findInput(tree, 'Password').value).toBe('');
    expect(findInput(tree, 'Confirm Password').value).toBe('');
  });
});
