'use client';

import { useEffect, useState } from 'react';

const breakpoints = {
  sm: '(min-width: 640px)',
  md: '(min-width: 768px)',
  lg: '(min-width: 1024px)',
  xl: '(min-width: 1280px)',
  '2xl': '(min-width: 1536px)',
  '3xl': '(min-width: 1920px)',
} as const;

type Breakpoint = keyof typeof breakpoints;

export function useBreakpoint(): Breakpoint | 'default' {
  const [breakpoint, setBreakpoint] = useState<Breakpoint | 'default'>('default');

  useEffect(() => {
    const mediaQueries = Object.entries(breakpoints).map(([key, query]) => ({
      key: key as Breakpoint,
      mql: window.matchMedia(query),
    }));

    const update = () => {
      let current: Breakpoint | 'default' = 'default';
      for (const { key, mql } of mediaQueries) {
        if (mql.matches) {
          current = key;
        }
      }
      setBreakpoint(current);
    };

    update();

    const unsubs = mediaQueries.map(({ mql }) => {
      const handler = () => update();
      mql.addEventListener('change', handler);
      return () => mql.removeEventListener('change', handler);
    });

    return () => unsubs.forEach((unsub) => unsub());
  }, []);

  return breakpoint;
}
