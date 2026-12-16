import { useSyncExternalStore } from "react";

/**
 * What the visitor is looking for, shared by the recruiter summary and the project list and kept in the URL,
 * so a link such as /?role=ai or /?focus=networking#projects opens already filtered.
 */
export const slug = (s: string) => s.toLowerCase().replace(/&/g, "and").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

type Key = "focus" | "role" | "project";
const listeners = new Set<() => void>();
const read = (k: Key) => new URLSearchParams(window.location.search).get(k) ?? "";

export function setParam(key: Key, value: string) {
  const u = new URL(window.location.href);
  if (value) u.searchParams.set(key, value); else u.searchParams.delete(key);
  history.replaceState(null, "", u);
  listeners.forEach((l) => l());
}

export const useParam = (key: Key) =>
  useSyncExternalStore((l) => { listeners.add(l); return () => listeners.delete(l); }, () => read(key));
