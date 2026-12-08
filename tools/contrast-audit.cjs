// Contrast audit (WCAG AA) of every visible text element, per route and theme.
// Usage: npm run dev, then: node tools/contrast-audit.cjs . [routes] [themes]   (needs Microsoft Edge; uses playwright-core)
const { chromium } = require(require('path').resolve(process.argv[2] || '.', 'node_modules', 'playwright-core'));
const routes = (process.argv[3] || 'pathways,vessels,mri,lab,cases,review,roadmap,library,design').split(',');
const themes = (process.argv[4] || 'dark,light').split(',');
(async () => {
  const b = await chromium.launch({ executablePath: 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  for (const theme of themes) for (const r of routes) {
    const ctx = await b.newContext({ viewport: { width: 1440, height: 900 }, colorScheme: theme });
    const p = await ctx.newPage();
    await p.addInitScript(t => { localStorage.setItem('neuroloc.welcomed', '1'); localStorage.setItem('neuroloc.theme.v2', t); }, theme);
    await p.goto('' + (process.env.BASE || 'http://localhost:5173/') + '#' + r);
    await p.waitForFunction(() => !document.querySelector('.loading'), null, { timeout: 120000 }).catch(() => {});
    await p.waitForTimeout(r === 'lab' ? 500 : 1500);
    if (r === 'lab') { await p.locator('text=Medulla').first().click().catch(() => {}); await p.locator('text=Wallenberg').first().click().catch(() => {}); await p.waitForTimeout(2500); }
    const bad = await p.evaluate(() => {
      const parse = c => { const m = c.match(/[\d.]+/g); if (!m) return null; let [r, g, b, a = 1] = m.map(Number); if (c.startsWith('color(srgb')) { r *= 255; g *= 255; b *= 255; } return { r, g, b, a: m.length === 4 ? a : 1 }; };
      const srgb = c => (c /= 255) <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
      const lum = c => 0.2126 * srgb(c.r) + 0.7152 * srgb(c.g) + 0.0722 * srgb(c.b);
      const blend = (f, bg) => ({ r: f.r * f.a + bg.r * (1 - f.a), g: f.g * f.a + bg.g * (1 - f.a), b: f.b * f.a + bg.b * (1 - f.a), a: 1 });
      const bgOf = el => { const stack = []; for (let e = el; e; e = e.parentElement) { const s = getComputedStyle(e); const c = parse(s.backgroundColor); if (s.backgroundImage !== 'none' && e.classList.contains('viewport')) return { r: 16, g: 24, b: 38, a: 1 }; if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; } } let out = { r: 255, g: 255, b: 255, a: 1 }; if (stack.length && stack[stack.length - 1].a >= 1) out = stack.pop(); else { const root = parse(getComputedStyle(document.body).backgroundColor); out = root; } while (stack.length) out = blend(stack.pop(), out); return out; };
      const res = [];
      const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      const seen = new Set();
      while (walker.nextNode()) {
        const t = walker.currentNode; const el = t.parentElement;
        if (!el || !t.textContent.trim() || seen.has(el)) continue; seen.add(el);
        if (el.closest('svg') || el.closest('.label-layer') || el.closest('option')) continue;
        const rect = el.getBoundingClientRect(); if (!rect.width || !rect.height || rect.bottom < 0 || rect.top > innerHeight) continue;
        const s = getComputedStyle(el); if (s.visibility === 'hidden' || +s.opacity === 0) continue;
        let op = 1; for (let e = el; e; e = e.parentElement) op *= +getComputedStyle(e).opacity;
        const bg = bgOf(el); let fg = parse(s.color); fg = blend({ ...fg, a: fg.a * op }, bg);
        const L1 = lum(fg), L2 = lum(bg); const ratio = (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05);
        const size = parseFloat(s.fontSize), bold = +s.fontWeight >= 600;
        const need = (size >= 24 || (size >= 18.66 && bold)) ? 3 : 4.5;
        const disabled = el.closest('button:disabled');
        if (ratio < need && !disabled) res.push(`${ratio.toFixed(2)}<${need} ${size}px "${t.textContent.trim().slice(0, 40)}" .${(el.className || el.tagName).toString().slice(0, 40)} fg=${s.color} bg=rgb(${Math.round(bg.r)},${Math.round(bg.g)},${Math.round(bg.b)})`);
      }
      return res;
    });
    console.log(`\n== ${theme} #${r}: ${bad.length} failing`);
    for (const l of [...new Set(bad)].slice(0, 14)) console.log('  ' + l);
    await ctx.close();
  }
  await b.close();
})();
