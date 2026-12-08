/** Theme preference: 'system' follows the OS; 'light' / 'dark' force one. Stored per device. */
export type ThemePref = 'system' | 'light' | 'dark';
const KEY = 'neuroloc.theme';
export function getTheme(): ThemePref { try { return (localStorage.getItem(KEY) as ThemePref) || 'system'; } catch { return 'system'; } }
export function applyTheme(t: ThemePref) {
  const r = document.documentElement;
  if (t === 'system') r.removeAttribute('data-theme'); else r.setAttribute('data-theme', t);
  try { localStorage.setItem(KEY, t); } catch { /* private mode */ }
  const dark = t === 'dark' || (t === 'system' && matchMedia('(prefers-color-scheme: dark)').matches);
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', dark ? '#0a0e15' : '#f4f5f8');
}
