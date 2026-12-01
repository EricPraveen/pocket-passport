import React from 'react';

export const DEFAULT_DEBOUNCE_DELAY_MS = 300;

/**
 * Returns a debounced copy of `value` that only updates after `delayMs`
 * has elapsed without further value changes.
 */
export function useDebounce<T>(
  value: T,
  delayMs: number = DEFAULT_DEBOUNCE_DELAY_MS,
): T {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  React.useEffect(() => {
    const safeDelay =
      typeof delayMs === 'number' && Number.isFinite(delayMs) && delayMs >= 0
        ? delayMs
        : DEFAULT_DEBOUNCE_DELAY_MS;

    const timerId = setTimeout(() => {
      setDebouncedValue(value);
    }, safeDelay);

    return () => {
      clearTimeout(timerId);
    };
  }, [value, delayMs]);

  return debouncedValue;
}
