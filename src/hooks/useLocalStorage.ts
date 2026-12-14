import { useState, useCallback } from 'react';
import type { Dispatch, SetStateAction } from 'react';

export function useLocalStorage<T>(
  key: string,
  initialValue: T,
  migrate?: (value: T) => T,
): [T, Dispatch<SetStateAction<T>>] {
  const [storedValue, setStoredValue] = useState<T>(() => {
    if (typeof window === 'undefined') {
      return initialValue;
    }

    try {
      const rawItem = window.localStorage.getItem(key);
      if (rawItem === null) return initialValue;
      const parsed = JSON.parse(rawItem) as T;
      return migrate ? migrate(parsed) : parsed;
    } catch (error) {
      console.warn(`Ошибка чтения из localStorage по ключу "${key}":`, error);
      return initialValue;
    }
  });

  const setValue: Dispatch<SetStateAction<T>> = useCallback(
    (value) => {
      setStoredValue((prev) => {
        const nextValue =
          typeof value === 'function' ? (value as (prevState: T) => T)(prev) : value;

        if (typeof window !== 'undefined') {
          try {
            window.localStorage.setItem(key, JSON.stringify(nextValue));
          } catch (error) {
            console.warn(`Ошибка записи в localStorage по ключу "${key}":`, error);
          }
        }

        return nextValue;
      });
    },
    [key],
  );

  return [storedValue, setValue];
}
