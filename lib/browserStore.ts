import { useSyncExternalStore } from "react";

/**
 * A small value kept in the visitor's own browser and shared by every part of the page. If storage is blocked
 * or full, it still works until the page is closed.
 */
export function browserStore<T>(key: string, kind: "local" | "session", empty: T, check: (value: unknown) => T) {
  let cache: { value: T } | null = null;
  const listeners = new Set<() => void>();
  const area = () => (kind === "local" ? window.localStorage : window.sessionStorage);
  const read = (): T => {
    if (cache) return cache.value;
    try {
      const raw = area().getItem(key);
      cache = { value: raw ? check(JSON.parse(raw)) : empty };
    } catch {
      cache = { value: empty };
    }
    return cache.value;
  };
  const write = (value: T) => {
    cache = { value };
    try {
      area().setItem(key, JSON.stringify(value));
    } catch {}
    listeners.forEach((l) => l());
  };
  const subscribe = (l: () => void) => {
    listeners.add(l);
    // Another tab changed it
    const other = (e: StorageEvent) => {
      if (e.key !== key) return;
      cache = null;
      l();
    };
    window.addEventListener("storage", other);
    return () => {
      listeners.delete(l);
      window.removeEventListener("storage", other);
    };
  };
  return { read, write, use: () => useSyncExternalStore(subscribe, read, () => empty) };
}
