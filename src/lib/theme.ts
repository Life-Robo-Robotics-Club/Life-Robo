import { useCallback, useSyncExternalStore } from "react";

export type Theme = "light" | "dark";

const KEY = "lr-theme";
const mq = () => window.matchMedia("(prefers-color-scheme: light)");

function saved(): Theme | null {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : null;
  } catch {
    return null;
  }
}

const system = (): Theme => (mq().matches ? "light" : "dark");

/*
  One shared store, so the sun/moon toggle and the Astryx <Theme> provider always agree.
  index.html applies the same rule before first paint (a saved choice wins, otherwise the OS), so
  there is no flash; this module takes over from whatever that script set.
*/
let current: Theme = (document.documentElement.dataset.theme as Theme) || saved() || system();
const listeners = new Set<() => void>();

function set(t: Theme) {
  current = t;
  document.documentElement.dataset.theme = t;
  listeners.forEach((l) => l());
}

// Track OS changes only while the visitor hasn't chosen.
mq().addEventListener("change", () => {
  if (!saved()) set(system());
});

function subscribe(l: () => void) {
  listeners.add(l);
  return () => listeners.delete(l);
}

/**
 * Light/dark theme. Follows the OS until the visitor picks one with the toggle; the pick is remembered.
 * Always resolves to "light" or "dark" (never "system"): the root Astryx Theme writes the same
 * html[data-theme] attribute, and in its system mode it would remove it.
 */
export function useTheme() {
  const theme = useSyncExternalStore(subscribe, () => current);

  const toggle = useCallback(() => {
    const next: Theme = current === "dark" ? "light" : "dark";
    try {
      // Choosing the OS theme again clears the override, so the site goes back to following the OS.
      if (next === system()) localStorage.removeItem(KEY);
      else localStorage.setItem(KEY, next);
    } catch {
      /* ignore */
    }
    set(next);
  }, []);

  return { theme, toggle };
}
