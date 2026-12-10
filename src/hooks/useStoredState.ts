import { useEffect, useState } from 'react';

const readStoredValue = <T>(key: string, fallback: T): T => {
  try {
    const stored = window.localStorage.getItem(key);
    return stored ? { ...fallback, ...JSON.parse(stored) } : fallback;
  } catch {
    return fallback;
  }
};

const useStoredState = <T extends object>(key: string, fallback: T) => {
  const [value, setValue] = useState<T>(() => readStoredValue(key, fallback));

  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch {
      // Storage can be unavailable (private mode); the state still works in memory.
    }
  }, [key, value]);

  return [value, setValue] as const;
};

export default useStoredState;
