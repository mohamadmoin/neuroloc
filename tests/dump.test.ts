import { test } from 'vitest';
import { writeFileSync } from 'node:fs';
import { loadModel } from './harness';
import { PRESETS } from '../src/model/presets';
import { synthesize } from '../src/model/findings';
import { evaluatePns } from '../src/model/pns';

// Dev helper: OUT=presets.txt npx vitest run tests/dump.test.ts
test.skipIf(!process.env.OUT)('dump all presets', () => {
  const t0 = Date.now();
  const m = loadModel();
  const lines: string[] = [`model built in ${Date.now() - t0} ms, elements=${m.elements.length}, points=${m.elements.reduce((a, e) => a + e.pts.length, 0)}`];
  const only = process.env.ONLY?.split(',');
  for (const p of PRESETS) {
    if (only && !only.includes(p.id)) continue;
    lines.push(`\n=== ${p.id} — ${p.title}`);
    if (p.lesion) {
      const t1 = Date.now();
      const r = m.engine.evaluate(p.lesion);
      const c = synthesize(r, m.visualGrid);
      lines.push(`  (${Date.now() - t1} ms, hits=${r.hits.length})`);
      for (const f of c.findings) lines.push(`  ${f.minor ? '·' : '•'} [${f.category}] ${f.text}`);
      if (process.env.WHY) for (const f of c.findings) lines.push(`      why: ${f.why}`);
    }
    if (p.pns) {
      const r = evaluatePns(p.pns);
      lines.push(`  PNS: ${r.title}`);
      lines.push(`  weak: ${r.weak.map(w => w.muscle.name).join(', ')}`);
      lines.push(`  spared: ${r.spared.map(w => w.muscle.name).join(', ')}`);
      lines.push(`  reflex: ${r.reflexes.join('; ')}`);
    }
  }
  writeFileSync(process.env.OUT!, lines.join('\n'));
}, 600000);
