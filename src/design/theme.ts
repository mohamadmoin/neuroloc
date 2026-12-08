/**
 * Theme preference: 'light' (default), 'dark', or 'system' (follow the OS). Stored per device, and only when the
 * user picks one. (v2 key: v1 saved 'system' on every visit, which would have overridden the light default.)
 */
export type ThemePref = 'system' | 'light' | 'dark';
export const DEFAULT_THEME: ThemePref = 'light';
const KEY = 'neuroloc.theme.v2';
export function getTheme(): ThemePref {
  try { const v = localStorage.getItem(KEY); return v === 'light' || v === 'dark' || v === 'system' ? v : DEFAULT_THEME; } catch { return DEFAULT_THEME; }
}
export function applyTheme(t: ThemePref, persist = false) {
  const r = document.documentElement;
  if (t === 'system') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t);
  if (persist) { try { localStorage.setItem(KEY, t); } catch { /* private mode */ } }
  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0a0e15' : '#f4f5f8');
}
