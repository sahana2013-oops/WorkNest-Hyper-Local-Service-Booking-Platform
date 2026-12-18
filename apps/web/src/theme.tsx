import React, { createContext, useContext, useEffect, useState, useMemo } from 'react';

export type ThemeId = 'woody' | 'cyber' | 'sunset' | 'midnight' | 'slate';
export type ThemeMode = 'light' | 'dark';

export interface ThemeConfig {
  id: ThemeId;
  name: string;
  tagline: string;
  icon: string;
  primaryColor: string;
  secondaryColor: string;
  accentBg: string;
}

export const THEMES: Record<ThemeId, ThemeConfig> = {
  woody: {
    id: 'woody',
    name: 'Woody Green',
    tagline: 'Forest Pine & Warm Brass',
    icon: '🌲',
    primaryColor: '#059669',
    secondaryColor: '#D97706',
    accentBg: '#10B981',
  },
  cyber: {
    id: 'cyber',
    name: 'Cyber Neon',
    tagline: 'Electric Cyan & Hyper Violet',
    icon: '⚡',
    primaryColor: '#00F0FF',
    secondaryColor: '#BD00FF',
    accentBg: '#00F0FF',
  },
  sunset: {
    id: 'sunset',
    name: 'Sunset Terracotta',
    tagline: 'Warm Clay & Golden Dune',
    icon: '🌅',
    primaryColor: '#EA580C',
    secondaryColor: '#D97706',
    accentBg: '#F97316',
  },
  midnight: {
    id: 'midnight',
    name: 'Midnight Sapphire',
    tagline: 'Abyssal Cobalt & Sky Cyan',
    icon: '🌌',
    primaryColor: '#3B82F6',
    secondaryColor: '#38BDF8',
    accentBg: '#2563EB',
  },
  slate: {
    id: 'slate',
    name: 'Nordic Slate',
    tagline: 'Titanium Obsidian & Silver',
    icon: '🪨',
    primaryColor: '#64748B',
    secondaryColor: '#94A3B8',
    accentBg: '#475569',
  },
};

export const THEME_LIST = Object.values(THEMES);

interface ThemeContextType {
  activeTheme: ThemeId;
  mode: ThemeMode;
  theme: 'dark' | 'light'; // Backwards compatibility for legacy components
  isDark: boolean;
  setThemeId: (id: ThemeId) => void;
  setMode: (mode: ThemeMode) => void;
  toggleTheme: () => void; // Toggles light/dark
  setTheme: (theme: 'dark' | 'light' | ThemeId) => void;
  themes: ThemeConfig[];
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [activeTheme, setActiveThemeState] = useState<ThemeId>(() => {
    if (typeof window === 'undefined') return 'woody';
    const stored = localStorage.getItem('worknest_active_theme') as ThemeId | null;
    if (stored && THEMES[stored]) return stored;
    return 'woody';
  });

  const [mode, setModeState] = useState<ThemeMode>(() => {
    if (typeof window === 'undefined') return 'light';
    const storedMode = localStorage.getItem('worknest_mode') as ThemeMode | null;
    if (storedMode === 'dark' || storedMode === 'light') return storedMode;
    const legacy = localStorage.getItem('worknest_theme');
    if (legacy === 'dark' || legacy === 'light') return legacy;
    return document.documentElement.classList.contains('dark') ? 'dark' : 'light';
  });

  const applyTheme = (themeId: ThemeId, themeMode: ThemeMode) => {
    const root = document.documentElement;

    // Apply data-theme attribute
    root.setAttribute('data-theme', themeId);

    // Apply dark class
    if (themeMode === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    localStorage.setItem('worknest_active_theme', themeId);
    localStorage.setItem('worknest_mode', themeMode);
    localStorage.setItem('worknest_theme', themeMode); // legacy sync

    // Broadcast event for Canvas, Three.js, and background listeners
    window.dispatchEvent(
      new CustomEvent('themechange', {
        detail: {
          themeId,
          mode: themeMode,
          isDark: themeMode === 'dark',
          config: THEMES[themeId],
        },
      })
    );
  };

  useEffect(() => {
    applyTheme(activeTheme, mode);
  }, [activeTheme, mode]);

  const setThemeId = (newThemeId: ThemeId) => {
    if (THEMES[newThemeId]) {
      setActiveThemeState(newThemeId);
      applyTheme(newThemeId, mode);
    }
  };

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    applyTheme(activeTheme, newMode);
  };

  const toggleTheme = () => {
    const nextMode = mode === 'dark' ? 'light' : 'dark';
    setMode(nextMode);
  };

  const setTheme = (val: 'dark' | 'light' | ThemeId) => {
    if (val === 'dark' || val === 'light') {
      setMode(val);
    } else if (THEMES[val as ThemeId]) {
      setThemeId(val as ThemeId);
    }
  };

  const value = useMemo(
    () => ({
      activeTheme,
      mode,
      theme: mode, // legacy compatibility
      isDark: mode === 'dark',
      setThemeId,
      setMode,
      toggleTheme,
      setTheme,
      themes: THEME_LIST,
    }),
    [activeTheme, mode]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextType {
  const context = useContext(ThemeContext);
  if (!context) {
    const isDark = typeof document !== 'undefined' && document.documentElement.classList.contains('dark');
    return {
      activeTheme: 'woody',
      mode: isDark ? 'dark' : 'light',
      theme: isDark ? 'dark' : 'light',
      isDark,
      setThemeId: () => {},
      setMode: () => {},
      toggleTheme: () => {},
      setTheme: () => {},
      themes: THEME_LIST,
    };
  }
  return context;
}
