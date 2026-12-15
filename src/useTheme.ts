import { useEffect, useState } from 'react';

// 'system' follows the OS light/dark setting; 'light'/'dark' are manual overrides.
export type ThemeMode = 'system' | 'light' | 'dark';

const STORAGE_KEY = 'fleet-dashboard-theme';
const DARK_CLASS = 'pf-v6-theme-dark'; // PatternFly 6 dark theme switch
const darkQuery = window.matchMedia('(prefers-color-scheme: dark)');

function applyTheme(mode: ThemeMode) {
  const dark = mode === 'dark' || (mode === 'system' && darkQuery.matches);
  document.documentElement.classList.toggle(DARK_CLASS, dark);
}

export function useTheme() {
  const [mode, setMode] = useState<ThemeMode>(
    () => (localStorage.getItem(STORAGE_KEY) as ThemeMode | null) ?? 'system',
  );

  useEffect(() => {
    applyTheme(mode);
    if (mode === 'system') localStorage.removeItem(STORAGE_KEY);
    else localStorage.setItem(STORAGE_KEY, mode);

    // While in 'system' mode, react live to OS theme changes.
    if (mode !== 'system') return;
    const onChange = () => applyTheme('system');
    darkQuery.addEventListener('change', onChange);
    return () => darkQuery.removeEventListener('change', onChange);
  }, [mode]);

  return [mode, setMode] as const;
}
