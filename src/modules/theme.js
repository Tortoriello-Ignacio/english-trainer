// theme.js — theme switcher por acento. Todo el UI (íconos, conectores,
// nodos activos, barras, heatmap) consume var(--accent) / var(--accent-rgb).
import { storage } from './storage.js';
import { bus } from './bus.js';

export const THEMES = [
  { id: 'sky', name: 'Sky', accent: '#38bdf8' },
  { id: 'violet', name: 'Violet', accent: '#a78bfa' },
  { id: 'emerald', name: 'Emerald', accent: '#34d399' },
  { id: 'amber', name: 'Amber', accent: '#fbbf24' },
  { id: 'rose', name: 'Rose', accent: '#fb7185' },
];

export function applyTheme(id) {
  const theme = THEMES.find((t) => t.id === id) || THEMES[0];
  document.documentElement.dataset.theme = theme.id;
  storage.set('theme', theme.id);
  bus.emit('theme:changed', theme.id);
}

export function currentTheme() {
  return storage.get('theme', 'sky');
}

export function initTheme() {
  applyTheme(currentTheme());
}
