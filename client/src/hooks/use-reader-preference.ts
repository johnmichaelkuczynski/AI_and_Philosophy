import { useEffect, useState } from "react";

export function useReaderPreference(key: string, fallback: number) {
  const [value, setValue] = useState(() => {
    try {
      const stored = localStorage.getItem(key);
      const parsed = stored === null ? fallback : Number(stored);
      return Number.isFinite(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  });
  useEffect(() => {
    try { localStorage.setItem(key, String(value)); } catch { /* Storage may be disabled. */ }
  }, [key, value]);
  return [value, setValue] as const;
}