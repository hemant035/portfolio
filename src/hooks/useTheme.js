import { useCallback, useEffect, useState } from 'react';

const STORAGE_KEY = 'color-scheme';
const DARK_QUERY = '(prefers-color-scheme: dark)';

function readStoredScheme() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function writeStoredScheme(scheme) {
  try {
    if (scheme) {
      localStorage.setItem(STORAGE_KEY, scheme);
    } else {
      localStorage.removeItem(STORAGE_KEY);
    }
  } catch {
    // Still apply theme to the document even if storage is blocked
  }
}

function applyMetaColorScheme(scheme) {
  const meta = document.querySelector('meta[name="color-scheme"]');
  if (meta) {
    meta.setAttribute('content', scheme ?? 'light dark');
  }
}

export function useTheme() {
  const [storedScheme, setStoredScheme] = useState(() => readStoredScheme());
  const [systemScheme, setSystemScheme] = useState(() =>
    typeof window !== 'undefined' && window.matchMedia(DARK_QUERY).matches
      ? 'dark'
      : 'light'
  );

  // Sync <meta name="color-scheme"> whenever stored override changes
  useEffect(() => {
    applyMetaColorScheme(storedScheme);
  }, [storedScheme]);

  // Listen for OS color-scheme changes without ever clearing an explicit override
  useEffect(() => {
    const mediaQuery = window.matchMedia(DARK_QUERY);
    const handleMediaChange = (event) => {
      setSystemScheme(event.matches ? 'dark' : 'light');
    };
    mediaQuery.addEventListener('change', handleMediaChange);
    return () => mediaQuery.removeEventListener('change', handleMediaChange);
  }, []);

  // Stay in sync across tabs
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === STORAGE_KEY || event.key === null) {
        const next = readStoredScheme();
        setStoredScheme(next);
        applyMetaColorScheme(next);
      }
    };
    window.addEventListener('storage', handleStorage);
    return () => window.removeEventListener('storage', handleStorage);
  }, []);

  const toggleTheme = useCallback(() => {
    const currentSystem = window.matchMedia(DARK_QUERY).matches ? 'dark' : 'light';
    setStoredScheme((prevStored) => {
      const rendered = prevStored ?? currentSystem;
      const target = rendered === 'dark' ? 'light' : 'dark';
      const nextStored = target === currentSystem ? null : target;
      writeStoredScheme(nextStored);
      applyMetaColorScheme(nextStored);
      return nextStored;
    });
  }, []);

  return {
    resolvedTheme: storedScheme ?? systemScheme,
    toggleTheme,
  };
}
