/** Regression: each preset must reproduce its textbook-defining findings (and not the classic distractors). */
import { describe, expect, test } from 'vitest';
import { loadModel } from './harness';
import { presetById } from '../src/model/presets';
import { synthesize } from '../src/model/findings';
import type { PresetId } from '../src/content/types';

const run = (id: PresetId) => {
  const m = loadModel();
  const c = synthesize(m.engine.evaluate(presetById(id)!.lesion!), m.visualGrid);
  return c.findings.filter(f => !f.minor).map(f => f.text).join('\n');
};
const expectations: [PresetId, RegExp[], RegExp[]][] = [
  ['weber', [/Right hemiparesis/, /Left oculomotor palsy/], [/ataxia/]],
  ['benedikt', [/Left oculomotor palsy/, /Right (limb ataxia|rubral)/], [/hemiparesis/]],
  ['parinaud', [/up-gaze\) palsy/, /light–near/], [/hemiparesis/]],
  ['millard-gubler', [/Right hemiparesis/, /Left peripheral \(LMN\) facial palsy/, /Left abducens palsy/], [/gaze palsy/]],
  ['foville', [/gaze palsy to the left/, /Left peripheral \(LMN\) facial/, /Right hemiparesis/], []],
  ['locked-in', [/LOCKED-IN/], [/up-gaze/]],
  ['ino-l', [/Left internuclear ophthalmoplegia/], [/gaze palsy/]],
  ['one-and-a-half-l', [/ONE-AND-A-HALF/], []],
  ['wallenberg-l', [/Left loss of pain and temperature: face/, /Right loss of pain and temperature: body/, /Left Horner/, /Dysphagia/, /Left limb ataxia/, /Vertigo/], [/hemiparesis/, /vibration/]],
  ['medial-medullary-l', [/Right hemiparesis/, /Right loss of vibration/, /Left tongue weakness with atrophy/], [/pain and temperature/, /Horner/]],
  ['lateral-pons-aica', [/Left peripheral \(LMN\) facial/, /Left sensorineural hearing loss/, /Left Horner/, /Left limb ataxia/], [/hemiparesis/]],
  ['brown-sequard-c5-l', [/Left UMN weakness below C5/, /Left loss of vibration/, /Right loss of pain and temperature/, /Left Horner/], []],
  ['anterior-cord-asa-t6', [/UMN weakness below T5/, /pain and temperature: below T5/, /Neurogenic bladder/], [/vibration/]],
  ['central-cord-c5-c7', [/arm weakness greater than leg/, /pain and temperature: C5/], [/vibration/]],
  ['scd-b12', [/UMN weakness/, /vibration/], [/pain and temperature/]],
  ['conus-medullaris', [/Areflexic \(LMN\) bladder/], []],
  ['lacune-pure-motor', [/Right hemiparesis \(lower face, arm, leg\)/], [/loss of all sensory/, /aphasia/, /hemianopia/]],
  ['lacune-pure-sensory', [/Right loss of all sensory modalities: face \+ body/], [/hemiparesis/]],
  ['lacune-ataxic-hemiparesis', [/Right hemiparesis/], [/sensory/]],
  ['hemiballismus-stn', [/Right hemiballismus/], [/hemiparesis/]],
  ['acha-l', [/Right hemiparesis/, /Right loss of all sensory/, /Right homonymous hemianopia/], [/aphasia/]],
  ['mca-sup-l', [/Right hemiparesis/, /Broca/, /Eyes deviate toward the left/], [/Wernicke/, /hemianopia/]],
  ['mca-inf-l', [/Wernicke/, /Right homonymous hemianopia/], [/hemiparesis/]],
  ['mca-inf-r', [/Left hemispatial neglect/, /Left homonymous/], [/aphasia/]],
  ['aca-l', [/Right hemiparesis \(leg\)/, /Transcortical motor/, /incontinence/i], [/hemianopia/, /oculomotor/]],
  ['pca-l', [/Right homonymous hemianopia with macular sparing/], [/hemiparesis/, /aphasia/]],
  ['pca-bilateral', [/cortical blindness/], []],
  ['conduction-aphasia', [/Conduction aphasia/], []],
  ['transcortical-sensory', [/Transcortical sensory aphasia/], []],
  ['alexia-without-agraphia', [/Alexia WITHOUT agraphia|Alexia \(impaired reading\)/, /Right homonymous hemianopia/], [/Agraphia/]],
  ['gerstmann', [/Agraphia/, /Acalculia/, /Finger agnosia/, /Right–left/], []],
  ['balint', [/BÁLINT/], []],
  ['cn3-compressive-l', [/Left oculomotor palsy.*dilated/], []],
  ['cn3-microvascular-l', [/PUPIL SPARED/], []],
  ['cn4-l', [/Left superior oblique palsy/], []],
  ['cn6-l', [/Left abducens palsy/], []],
  ['cn7-bells-l', [/Left peripheral \(LMN\) facial palsy/, /taste/], []],
  ['cn7-umn-l', [/Right central \(UMN\) facial weakness/], [/peripheral/]],
  ['horner-postganglionic-l', [/postganglionic.*sweating largely preserved/], []],
  ['horner-preganglionic-l', [/preganglionic/], []],
  ['cavernous-sinus-l', [/Left oculomotor palsy/, /Left abducens palsy/, /Left superior oblique/, /V1, V2/], [/hemianopia/]],
  ['optic-nerve-l', [/Left monocular/, /Left relative afferent/], []],
  ['chiasm', [/Bitemporal/], []],
  ['junctional-scotoma-l', [/Junctional scotoma/], []],
  ['optic-tract-l', [/Right homonymous hemianopia/, /Right relative afferent/], []],
  ['meyer-loop-l', [/Right homonymous superior quadrantanopia/], []],
  ['parietal-radiation-l', [/Right homonymous inferior quadrantanopia/], []],
  ['occipital-pole-l', [/central .*scotoma/], []],
  ['jugular-foramen-l', [/SCM and trapezius/, /Dysphagia/], [/tongue weakness/]],
  ['cauda-equina', [/LMN weakness in the L3/], [/UMN/]],
  ['als', [/hemiparesis/, /LMN weakness/, /Pseudobulbar/], [/sensory/]],
];
describe('textbook syndromes', () => {
  for (const [id, must, mustNot] of expectations) test(id, () => {
    const out = run(id);
    for (const r of must) expect(out, `${id} should match ${r}`).toMatch(r);
    for (const r of mustNot) expect(out, `${id} should NOT match ${r}`).not.toMatch(r);
  });
});
