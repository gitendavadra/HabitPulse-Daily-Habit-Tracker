import { useState, useEffect, useCallback } from 'react';

/**
 * Persists React state inside window.localStorage with graceful fallback
 * if storage is unavailable or contains malformed JSON.
 */
export function useLocalStorage<T>(
  key: string,
  initialValue: T | (() => T)
): [T, (value: T | ((prev: T) => T)) => void] {
  const readValue = useCallback((): T => {
    const fallback =
      typeof initialValue === 'function'
        ? (initialValue as () => T)()
        : initialValue;

    if (typeof window === 'undefined') return fallback;

    try {
      const raw = window.localStorage.getItem(key);
      if (raw === null) return fallback;
      return JSON.parse(raw) as T;
    } catch {
      return fallback;
    }
  }, [key]); // eslint-disable-line react-hooks/exhaustive-deps

  const [storedValue, setStoredValue] = useState<T>(readValue);

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch {
      // Ignore quota or privacy-mode errors gracefully
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
