/**
 * Purity audit: a named syndrome must not produce a clinical sign (category) that its own syndrome note never mentions,
 * unless the extra sign was reviewed and is textbook-justified (listed below with the reason).
 * Catches lesions that are too large or misplaced (e.g. a "pure motor" lacune that also reached the VL thalamus).
 */
import { describe, expect, test } from 'vitest';
import { loadModel } from './harness';
import { PRESETS } from '../src/model/presets';
import { synthesize } from '../src/model/findings';
import { syndromeNotes } from '../src/content/syndromes';

// keyword families used to decide whether a note mentions a sign category
const KW: Record<string, RegExp> = {
  motor: /weak|paresis|plegi|paralys|motor|spastic|babinski|hyperreflex|fascicul|atroph|UMN|LMN/i,
  sensory: /sensory|sensation|numb|pain|temperature|vibration|proprioc|position|touch|anesthe|paresthe|hypesthe|dysesthe/i,
  cranial: /facial|face|tongue|jaw|palat|dysphag|dysarthr|hoarse|hearing|deaf|taste|lacrim|nerve palsy|CN |trapezius|sternocleid|corneal|vertigo|dysphonia|tinnitus|hiccup/i,
  eye: /gaze|ptosis|pupil|mydria|miosis|diplop|nystagm|ophthalm|INO|skew|eye|Horner|convergence|abduct|adduct/i,
  visual: /field|hemianop|quadrant|scotoma|vision|visual|blind|acuity|RAPD/i,
  cerebellar: /ataxi|dysmetri|intention|dysdiadoch|cerebellar|truncal|gait|tremor/i,
  movement: /ballism|chorea|parkinson|rigidity|bradykin|dystoni|tremor|athetos/i,
  cognitive: /aphasi|neglect|apraxi|agnosi|alexi|agraphi|acalculi|memory|amnes|abulia|mutism|confus|personality|Gerstmann|anosognos|prosopagn|Balint|simultan|dementia|consciousness|coma/i,
  autonomic: /bladder|bowel|urinar|incontin|retention|sweat|anhidro|respirat|erect|sexual|autonomic|Horner/i,
};

const REVIEWED: Record<string, string[]> = {
  'pca-l': ['cerebellar'], 'pca-r': ['cerebellar'],            // thalamogeniculate (inferolateral thalamic) territory: contralateral hemiataxia
  'acha-l': ['eye'],                                           // optic tract involvement: contralateral RAPD
  'prosopagnosia': ['cognitive'],                              // note words it as "face recognition"
  'putaminal-hemorrhage': ['cranial'],                         // hemiparesis includes the lower face
  'thalamic-hemorrhage': ['autonomic', 'cranial', 'movement'], // ipsilateral Horner (hypothalamic spread), VPM corneal sensation, STN compression
  'benedikt': ['eye'], 'claude': ['eye'],                      // note says "CN III palsy" (eye-movement category)
  'top-of-basilar': ['cerebellar', 'movement'],                // red nucleus / SCP involvement: ataxia, rubral tremor
  'midpons-lateral-trigeminal': ['autonomic'],                 // descending sympathetic fibers in the lateral tegmentum: Horner
  'cpa-tumor-l': ['eye'],                                      // nystagmus (vestibular, Bruns)
  'occipital-macular-sparing-l': ['cognitive'],                // left occipital + forceps major: alexia without agraphia
};

describe('every named syndrome stays within its textbook picture', () => {
  const m = loadModel();
  const problems: string[] = [];
  for (const p of PRESETS) {
    if (!p.lesion) continue;
    const note = syndromeNotes.find(n => n.preset === p.id);
    if (!note) continue;
    const text = [...note.findings, ...note.structures.map(s => s.deficit)].join(' ');
    const main = synthesize(m.engine.evaluate(p.lesion), m.visualGrid).findings.filter(f => !f.minor);
    const extra = [...new Set(main.map(f => f.category))].filter(c => c !== 'other' && KW[c] && !KW[c].test(text) && !(REVIEWED[p.id] ?? []).includes(c));
    for (const c of extra) problems.push(`${p.id}: unexpected ${c} sign(s): ${main.filter(f => f.category === c).map(f => f.text).join('; ')}`);
  }
  test('no unreviewed extra signs', () => {
    if (problems.length) console.log(problems.join('\n'));
    expect(problems).toEqual([]);
  });
});
