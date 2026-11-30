import { useEffect, useRef, useState } from 'react';
import { resolveTheme, type Theme } from '../preferences';

export function useTheme() {
  const [theme, setTheme] = useState<Theme>(() =>
    resolveTheme(document.documentElement.dataset.theme ?? null, matchMedia('(prefers-color-scheme: dark)').matches),
  );
  const manual = useRef(false);

  useEffect(() => {
    const media = matchMedia('(prefers-color-scheme: dark)');
    try {
      manual.current = ['light', 'dark'].includes(localStorage.getItem('portfolio-theme') ?? '');
    } catch {
      /* System preference remains available when storage is blocked. */
    }
    const onChange = () => {
      if (!manual.current) setTheme(media.matches ? 'dark' : 'light');
    };
    const onStorage = (event: StorageEvent) => {
      if (event.key === 'portfolio-theme' || event.key === null) {
        manual.current = event.newValue === 'dark' || event.newValue === 'light';
        setTheme(resolveTheme(event.newValue, media.matches));
      }
    };
    media.addEventListener('change', onChange);
    window.addEventListener('storage', onStorage);
    return () => {
      media.removeEventListener('change', onChange);
      window.removeEventListener('storage', onStorage);
    };
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    document
      .querySelector('meta[name="theme-color"]')
      ?.setAttribute('content', theme === 'dark' ? '#0f1512' : '#f6fbf6');
  }, [theme]);

  function toggle() {
    const next = theme === 'light' ? 'dark' : 'light';
    manual.current = true;
    setTheme(next);
    try {
      localStorage.setItem('portfolio-theme', next);
    } catch {
      /* Theme still works for this visit. */
    }
  }

  return { theme, toggle };
}
