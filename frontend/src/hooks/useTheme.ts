import { useCallback, useState } from 'react';

export type Theme = 'light' | 'dark';

const KEY = 'tt-theme';

function currentIsDark(): boolean {
  return document.documentElement.classList.contains('dark');
}

// Bascule clair/sombre. L'état initial provient du script anti-FOUC d'index.html
// (qui applique déjà la classe .dark avant le premier rendu).
export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() => (currentIsDark() ? 'dark' : 'light'));

  const apply = useCallback((next: Theme) => {
    const root = document.documentElement;
    root.classList.add('theme-transition'); // active les transitions de couleur
    root.classList.toggle('dark', next === 'dark');
    setTheme(next);
    try {
      localStorage.setItem(KEY, next);
    } catch {
      /* stockage indisponible : non bloquant */
    }
  }, []);

  const toggle = useCallback(() => {
    apply(currentIsDark() ? 'light' : 'dark');
  }, [apply]);

  return { theme, toggle };
}
