/**
 * Laterality audit: for every one-sided preset, check the textbook side rules on the computed picture.
 * Supratentorial: body weakness / sensory loss / hemianopia contralateral.
 * Brainstem: cranial-nerve LMN signs and Horner ipsilateral; limb UMN weakness contralateral (rostral to the pyramidal decussation).
 * Cerebellum: limb ataxia ipsilateral. Cord hemisection: weakness + dorsal column loss ipsilateral, pain/temperature contralateral.
 */
import { describe, expect, test } from 'vitest';
import { loadModel } from './harness';
import { PRESETS } from '../src/model/presets';
import { synthesize } from '../src/model/findings';
import { sideSummary } from '../src/ui/BodyMap';

type S = 'L' | 'R';
const opp = (s: S): S => (s === 'L' ? 'R' : 'L');
const sideOf = (title: string, id: string): S | null =>
  /^left\b/i.test(title) || /-l$/.test(id) || /\bleft\b/i.test(title) && !/\bright\b/i.test(title) ? 'L'
    : /^right\b/i.test(title) || /-r$/.test(id) || /\bright\b/i.test(title) && !/\bleft\b/i.test(title) ? 'R' : null;

// Known, textbook-correct exceptions to the simple rules.
const EXCEPT: Record<string, string> = {
  // Opalski / hemimedullary: lesion caudal to the decussation -> IPSILATERAL hemiparesis (in addition to crossed sensory signs)
  'hemimedullary': 'below-decussation',
};

describe('laterality of every one-sided preset', () => {
  const m = loadModel();
  const problems: string[] = [];
  let checked = 0;
  for (const p of PRESETS) {
    if (!p.lesion) continue;
    const s = sideOf(p.title, p.id);
    if (!s) continue;
    if (/bilateral|both|midline|paramedian.*bilateral/i.test(p.title)) continue;
    const pic = synthesize(m.engine.evaluate(p.lesion), m.visualGrid);
    const b = pic.body;
    const has = (set: { L: Set<unknown>; R: Set<unknown> }, side: S) => set[side].size > 0;
    const g = p.group;
    const supra = g === 'Cerebral cortex & vascular' || g === 'Deep / thalamus / basal ganglia';
    const stem = g === 'Midbrain' || g === 'Pons' || g === 'Medulla';
    const issue = (msg: string) => problems.push(`${p.id} [${g}] ${msg}`);
    checked++;
    if (supra) {
      if (has(b.umn, s)) issue(`ipsilateral body UMN weakness (expected only ${opp(s)})`);
      if (has(b.pt, s) || has(b.dc, s)) issue('ipsilateral body sensory loss');
      for (const f of pic.findings) if (f.category === 'visual' && /homonymous|quadrant/i.test(f.text) && new RegExp(s === 'L' ? '\\bleft\\b' : '\\bright\\b', 'i').test(f.text) && !/macular/i.test(f.text)) issue(`hemianopia toward lesion side: "${f.text}"`);
    }
    if (stem && !EXCEPT[Object.keys(EXCEPT).find(k => p.id.includes(k)) ?? '']) {
      if (has(b.umn, s)) issue('ipsilateral limb UMN weakness in a brainstem lesion');
      for (const f of pic.findings) {
        if (f.category === 'cranial' && /LMN|palsy|nerve|tongue deviates|jaw/i.test(f.text) && !/UMN|central/i.test(f.text) && f.side && f.side !== 'B' && f.side !== s) issue(`contralateral cranial-nerve LMN sign: "${f.text}"`);
        if (/Horner/i.test(f.text) && f.side && f.side !== 'B' && f.side !== s) issue(`contralateral Horner: "${f.text}"`);
      }
    }
    if (g === 'Cerebellum') {
      if (has(b.ataxia, opp(s)) && !has(b.ataxia, s)) issue('limb ataxia contralateral to a cerebellar lesion');
      if (has(b.umn, s) || has(b.umn, opp(s))) issue('UMN weakness from a pure cerebellar lesion');
    }
    if (g === 'Spinal cord' && /hemisection|brown/i.test(p.title + p.id)) {
      if (!has(b.umn, s) || has(b.umn, opp(s))) issue('hemisection weakness not ipsilateral');
      if (!has(b.pt, opp(s))) issue('hemisection pain/temp loss not contralateral');
      if (!has(b.dc, s)) issue('hemisection dorsal-column loss not ipsilateral');
    }
  }
  test(`checked presets (${checked}) follow the side rules`, () => {
    if (problems.length) console.log(problems.join('\n'));
    expect(problems).toEqual([]);
  });
  test('left MCA stem: right body, left hemisphere', () => {
    const p = PRESETS.find(x => x.id === 'mca-stem-l')!;
    const pic = synthesize(m.engine.evaluate(p.lesion!), m.visualGrid);
    expect(pic.body.umn.R.size).toBeGreaterThan(0);
    expect(pic.body.umn.L.size).toBe(0);
    expect(pic.findings.some(f => /right homonymous hemianopia/i.test(f.text))).toBe(true);
  });
  test('plain-language side summaries (crossed signs named explicitly)', () => {
    const sum = (id: string) => Object.fromEntries(sideSummary(synthesize(m.engine.evaluate(PRESETS.find(x => x.id === id)!.lesion!), m.visualGrid).body));
    const w = sum('wallenberg-l');
    expect(w['Weak']).toBeUndefined();
    expect(w['Ataxic']).toBe('LEFT limbs');
    expect(w['Pain and temperature lost']).toBe('RIGHT arm, trunk and leg; LEFT face');
    const bs = sum('brown-sequard-t8-l');
    expect(bs['Weak']).toBe('LEFT leg (below T8)');
    expect(bs['Vibration and position lost']).toMatch(/^LEFT/);
    expect(bs['Pain and temperature lost']).toMatch(/^RIGHT leg \(below T(9|10)\); LEFT T8/);
    const mca = sum('mca-stem-l');
    expect(mca['Weak']).toBe('RIGHT face + arm, trunk and leg');
    expect(sum('aca-l')['Weak']).toBe('RIGHT leg');   // cortical lesion: limb only, no cord level
  });
});
