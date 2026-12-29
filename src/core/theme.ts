import { load, save } from './storage';
export function applyTheme() {
  const dark = load<string>('theme', 'light') === 'dark';
  if (dark) document.documentElement.dataset.theme = 'dark'; else delete document.documentElement.dataset.theme;
  return dark;
}
export function toggleTheme() {
  save('theme', document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark');
  return applyTheme();
}
