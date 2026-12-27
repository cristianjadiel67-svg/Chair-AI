"use client";
import { useEffect, useState } from "react";
export function useStored<T>(key: string, init: T) {
  const [value, setValue] = useState<T>(init);
  const [ready, setReady] = useState(false);
  useEffect(() => { try { const s = localStorage.getItem(key); if (s) setValue(JSON.parse(s)); } catch {} setReady(true); }, [key]);
  useEffect(() => { if (ready) try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }, [ready, key, value]);
  return [value, setValue] as const;
}
export const background = (s: string) => ({ backgroundImage: /^(\/|https:)/.test(s) ? `url("${s}")` : s, backgroundSize: "cover", backgroundPosition: "top center" });
