import React from 'react';

import {
  AppButton,
  AppInput,
  AppText,
  type AppButtonProps,
  type AppInputProps,
} from '@/components/ui';
import { useAuth, type UseAuthResult } from '@/features/auth/hooks/useAuth';
import { LoginScreen } from '@/features/auth/screens/LoginScreen';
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
  if (!node || typeof node === 'boolean' || typeof node === 'string' || typeof node === 'number') {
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

describe('LoginScreen', () => {
  let stateSlots: unknown[] = [];
  let hookIndex = 0;

  const mockLogin = jest.fn();
  const mockLogout = jest.fn();
  const mockRestoreSession = jest.fn();
  const mockClearError = jest.fn();
  const mockNavigate = jest.fn();

  const mockNavigation = {
    navigate: mockNavigate,
  } as unknown as AuthStackScreenProps<'Login'>['navigation'];

  const mockRoute = {
    key: 'Login-test',
    name: 'Login',
    params: undefined,
  } as AuthStackScreenProps<'Login'>['route'];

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
      register: jest.fn(),
      logout: mockLogout,
      restoreSession: mockRestoreSession,
      clearError: mockClearError,
      ...overrides,
    });
  }

  function renderScreen(): React.JSX.Element {
    hookIndex = 0;
    return LoginScreen({ navigation: mockNavigation, route: mockRoute });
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

  it('renders header text, username input, password input, and action buttons', () => {
    const tree = renderScreen();
    const texts = collectTextValues(tree);

    expect(texts).toContain('Pocket Passport');
    expect(texts).toContain('Welcome Back');
    expect(findInput(tree, 'Username').value).toBe('');
    expect(findInput(tree, 'Password').secureTextEntry).toBe(true);
    expect(findButton(tree, 'Sign In').disabled).toBe(false);
    expect(findButton(tree, 'Sign up').title).toBe('Sign up');
  });

  it('shows inline validation errors and prevents login on empty or whitespace inputs', async () => {
    let tree = renderScreen();
    findInput(tree, 'Username').onChangeText('   ');
    tree = renderScreen();

    await findButton(tree, 'Sign In').onPress();
    tree = renderScreen();

    expect(mockLogin).not.toHaveBeenCalled();
    expect(findInput(tree, 'Username').error).toBe('Username is required.');
    expect(findInput(tree, 'Password').error).toBe('Password is required.');
  });

  it('clears field error when the user corrects the input', async () => {
    let tree = renderScreen();
    await findButton(tree, 'Sign In').onPress();
    tree = renderScreen();
    expect(findInput(tree, 'Username').error).toBe('Username is required.');

    findInput(tree, 'Username').onChangeText('sampleUser');
    tree = renderScreen();
    expect(findInput(tree, 'Username').error).toBeUndefined();
  });

  it('submits valid credentials to useAuth().login without manually navigating to Home', async () => {
    mockLogin.mockResolvedValueOnce({
      success: true,
      user: {
        id: 1,
        username: 'sampleUser',
        email: 'sample@example.com',
        firstName: 'Sample',
        lastName: 'User',
        gender: 'female',
        image: 'https://example.com/avatar.png',
      },
    });

    let tree = renderScreen();
    findInput(tree, 'Username').onChangeText('sampleUser');
    findInput(tree, 'Password').onChangeText('samplePass');
    tree = renderScreen();

    await findButton(tree, 'Sign In').onPress();

    expect(mockLogin).toHaveBeenCalledTimes(1);
    expect(mockLogin).toHaveBeenCalledWith({
      username: 'sampleUser',
      password: 'samplePass',
    });
    expect(mockNavigate).not.toHaveBeenCalled();
  });

  it('disables inputs and buttons and prevents duplicate submit while loading', async () => {
    setupAuthMock({ isLoggingIn: true });
    let tree = renderScreen();

    findInput(tree, 'Username').onChangeText('sampleUser');
    findInput(tree, 'Password').onChangeText('samplePass');
    tree = renderScreen();

    const signInButton = findButton(tree, 'Sign In');
    expect(signInButton.loading).toBe(true);
    expect(signInButton.disabled).toBe(true);
    expect(findInput(tree, 'Username').disabled).toBe(true);
    expect(findInput(tree, 'Password').disabled).toBe(true);
    expect(findButton(tree, 'Sign up').disabled).toBe(true);

    await signInButton.onPress();
    expect(mockLogin).not.toHaveBeenCalled();
  });

  it('displays invalid credentials and network errors cleanly without clearing password', () => {
    setupAuthMock({ error: 'Invalid username or password.' });
    let tree = renderScreen();
    findInput(tree, 'Password').onChangeText('samplePass');
    tree = renderScreen();

    expect(collectTextValues(tree)).toContain('Invalid username or password.');
    expect(findInput(tree, 'Password').value).toBe('samplePass');

    setupAuthMock({
      error:
        'Network error while signing in. Please check your connection and try again.',
    });
    tree = renderScreen();
    expect(collectTextValues(tree)).toContain(
      'Network error while signing in. Please check your connection and try again.',
    );
  });

  it('toggles password visibility while preserving the entered password', () => {
    let tree = renderScreen();
    findInput(tree, 'Password').onChangeText('samplePass');
    tree = renderScreen();

    let passwordInput = findInput(tree, 'Password');
    expect(passwordInput.secureTextEntry).toBe(true);
    expect(passwordInput.trailingIcon).toBe('eye');
    expect(passwordInput.trailingAccessibilityLabel).toBe('Show password');

    passwordInput.onTrailingPress?.();
    tree = renderScreen();

    passwordInput = findInput(tree, 'Password');
    expect(passwordInput.secureTextEntry).toBe(false);
    expect(passwordInput.trailingIcon).toBe('eye-off');
    expect(passwordInput.trailingAccessibilityLabel).toBe('Hide password');
    expect(passwordInput.value).toBe('samplePass');
  });

  it('navigates to the Register screen when Sign up is pressed', () => {
    const tree = renderScreen();
    findButton(tree, 'Sign up').onPress();

    expect(mockNavigate).toHaveBeenCalledTimes(1);
    expect(mockNavigate).toHaveBeenCalledWith('Register');
  });
});
