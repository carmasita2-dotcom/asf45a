import { useEffect, useState } from "react";

export function useLocalState<T>(key: string, initial: T) {
  const [value, setValue] = useState<T>(initial);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    try {
      const raw = typeof window !== "undefined" ? window.localStorage.getItem(key) : null;
      if (raw) setValue(JSON.parse(raw) as T);
    } catch (e) {
      console.error("storage read error", e);
    }
    setLoaded(true);
  }, [key]);

  useEffect(() => {
    if (!loaded) return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.error("storage write error", e);
    }
  }, [key, value, loaded]);

  return [value, setValue] as const;
}

export const uid = () => Math.random().toString(36).slice(2, 10);
export const fmt = (n: number) => `${n.toFixed(2)} ج.م`;
