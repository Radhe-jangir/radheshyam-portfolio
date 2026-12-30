import React, { createContext, useContext, useEffect } from 'react';
import {
  DEFAULT_THEME_COLORS,
  siteContent as PUBLISHED_CONTENT,
  type SiteContent,
  type ThemeColorsConfig,
} from '../portfolio';
import { useTheme } from './ThemeContext';

const SiteContentContext = createContext<SiteContent>(PUBLISHED_CONTENT);

export function applyThemeColors(colors: ThemeColorsConfig, theme: 'dark' | 'light') {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const isDark = theme === 'dark';

  root.style.setProperty('--bg', isDark ? colors.darkBg : colors.lightBg);
  root.style.setProperty('--surface', isDark ? colors.darkSurface : colors.lightSurface);
  root.style.setProperty('--accent', isDark ? colors.darkAccent : colors.lightAccent);
  root.style.setProperty('--accent-2', isDark ? colors.darkAccent2 : colors.lightAccent2);

  // Sync browser mobile address bar color
  const meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
  if (meta) {
    meta.content = isDark ? colors.darkBg : colors.lightBg;
  }
}

export const SiteContentProvider: React.FC<{
  value?: SiteContent;
  children: React.ReactNode;
}> = ({ value = PUBLISHED_CONTENT, children }) => {
  const { theme } = useTheme();
  const colors: ThemeColorsConfig = {
    ...DEFAULT_THEME_COLORS,
    ...(value.themeColors || {}),
  };

  useEffect(() => {
    applyThemeColors(colors, theme);
  }, [
    theme,
    colors.darkBg,
    colors.darkSurface,
    colors.darkAccent,
    colors.darkAccent2,
    colors.lightBg,
    colors.lightSurface,
    colors.lightAccent,
    colors.lightAccent2,
  ]);

  useEffect(() => {
    const fav = value.media?.faviconUrl;
    if (!fav) return;
    let link = document.querySelector<HTMLLinkElement>('link[rel="icon"]');
    if (!link) {
      link = document.createElement('link');
      link.rel = 'icon';
      document.head.appendChild(link);
    }
    link.href = fav;
  }, [value.media?.faviconUrl]);

  return (
    <SiteContentContext.Provider value={value}>
      {children}
    </SiteContentContext.Provider>
  );
};

export function useSiteContent(): SiteContent {
  return useContext(SiteContentContext);
}
