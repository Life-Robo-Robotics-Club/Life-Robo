import { useCallback, useEffect, useState } from "react";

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

function apply(t: Theme) {
  document.documentElement.dataset.theme = t;
}

/**
 * Light/dark theme. Follows the OS until the visitor picks one with the toggle; the pick is remembered.
 * index.html applies the same rule before first paint, so there is no flash.
 */
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (document.documentElement.dataset.theme as Theme) || saved() || system());

  // Track OS changes only while the visitor hasn't chosen.
  useEffect(() => {
    const m = mq();
    const onChange = () => {
      if (saved()) return;
      const t = system();
      apply(t);
      setTheme(t);
    };
    m.addEventListener("change", onChange);
    return () => m.removeEventListener("change", onChange);
  }, []);

  const toggle = useCallback(() => {
    setTheme((cur) => {
      const next: Theme = cur === "dark" ? "light" : "dark";
      try {
        // Choosing the OS theme again clears the override, so the site goes back to following the OS.
        if (next === system()) localStorage.removeItem(KEY);
        else localStorage.setItem(KEY, next);
      } catch {
        /* ignore */
      }
      apply(next);
      return next;
    });
  }, []);

  return { theme, toggle };
}
