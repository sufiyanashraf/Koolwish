import { getThemeById } from '../data/themes.js';

let currentTheme = null;

export function applyTheme(eventType, themeId) {
  const theme = getThemeById(eventType, themeId);
  if (!theme) return;
  
  currentTheme = theme;
  const root = document.documentElement;
  
  root.style.setProperty('--theme-bg', theme.bg);
  root.style.setProperty('--theme-primary', theme.primary);
  root.style.setProperty('--theme-secondary', theme.secondary);
  root.style.setProperty('--theme-accent', theme.accent);
  root.style.setProperty('--theme-text', theme.textColor);
  
  // Also set RGB versions for opacity usage
  root.style.setProperty('--theme-primary-rgb', hexToRgb(theme.primary));
  root.style.setProperty('--theme-secondary-rgb', hexToRgb(theme.secondary));
  root.style.setProperty('--theme-accent-rgb', hexToRgb(theme.accent));
  
  return theme;
}

export function getCurrentTheme() {
  return currentTheme;
}

export function resetTheme() {
  currentTheme = null;
  const root = document.documentElement;
  root.style.removeProperty('--theme-bg');
  root.style.removeProperty('--theme-primary');
  root.style.removeProperty('--theme-secondary');
  root.style.removeProperty('--theme-accent');
  root.style.removeProperty('--theme-text');
  root.style.removeProperty('--theme-primary-rgb');
  root.style.removeProperty('--theme-secondary-rgb');
  root.style.removeProperty('--theme-accent-rgb');
}

function hexToRgb(hex) {
  const result = /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/i.exec(hex);
  if (!result) return '255, 255, 255';
  return `${parseInt(result[1], 16)}, ${parseInt(result[2], 16)}, ${parseInt(result[3], 16)}`;
}
