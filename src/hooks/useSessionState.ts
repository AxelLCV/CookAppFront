import { useCallback, useState } from 'react';

function read<T>(key: string, initial: T): T {
  try {
    const saved = sessionStorage.getItem(key);
    return saved ? (JSON.parse(saved) as T) : initial;
  } catch {
    return initial;
  }
}

/** Like useState, but survives a reload of the page until the app is closed. */
export function useSessionState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(() => read(key, initial));
  const update = useCallback(
    (next: T) => {
      setValue(next);
      try {
        sessionStorage.setItem(key, JSON.stringify(next));
      } catch {
        // Full or unavailable: the value still lives in memory.
      }
    },
    [key]
  );
  return [value, update] as const;
}
