// useTheme: light / dark mode.
// First visit follows the system setting (prefers-color-scheme). Once the user
// presses the toggle, their choice is saved in localStorage and wins.
// index.html sets data-theme before React loads, so there is no white flash.
import { useCallback, useEffect, useState } from 'react';

export const THEME_KEY = 'payment-gateway-theme';

function systemTheme() {
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function savedTheme() {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === 'dark' || value === 'light' ? value : null;
  } catch {
    return null; // storage blocked (private mode etc.)
  }
}

export function useTheme() {
  const [theme, setTheme] = useState(() => savedTheme() ?? systemTheme());

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  // Follow system changes until the user picks a theme themselves.
  useEffect(() => {
    const media = window.matchMedia?.('(prefers-color-scheme: dark)');
    if (!media) return undefined;
    const onChange = (e) => {
      if (!savedTheme()) setTheme(e.matches ? 'dark' : 'light');
    };
    media.addEventListener('change', onChange);
    return () => media.removeEventListener('change', onChange);
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme((current) => {
      const next = current === 'dark' ? 'light' : 'dark';
      try {
        localStorage.setItem(THEME_KEY, next);
      } catch {
        // ignore: the theme still changes for this visit
      }
      return next;
    });
  }, []);

  return { theme, toggleTheme };
}
