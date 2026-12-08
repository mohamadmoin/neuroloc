/**
 * Turns the engine's lost services into a clinical picture: findings with side, category,
 * a mechanistic "why" (structure → deficit) and the element ids to highlight in 3D.
 */
import { EvalResult, Hit, worldToLocal } from './engine';
import { Side, opp, sideWord, Service, FnCode, MotorTarget, SensPart, Fiber } from './anatomy';
import { SEGMENTS, Segment, CORD_TOP } from './neuraxis';
import type { V3 } from './vec';

export type Category = 'motor' | 'sensory' | 'cranial' | 'eye' | 'visual' | 'cerebellar' | 'cognitive' | 'autonomic' | 'movement' | 'other';
export interface Finding { id: string; category: Category; text: string; why: string; side?: Side | 'B'; els: string[]; minor?: boolean }

const ARM: Segment[] = ['C5', 'C6', 'C7', 'C8', 'T1'];
const HAND: Segment[] = ['C8', 'T1'];
const LEG: Segment[] = ['L2', 'L3', 'L4', 'L5', 'S1', 'S2'];
const TRUNK: Segment[] = ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1'];
const SAC: Segment[] = ['S3', 'S4', 'S5'];
const isSeg = (p: string): p is Segment => (SEGMENTS as readonly string[]).includes(p);
const segRange = (list: Segment[]) => { const idx = list.map(s => SEGMENTS.indexOf(s)).sort((a, b) => a - b); return [SEGMENTS[idx[0]], SEGMENTS[idx[idx.length - 1]]] as const; };

/** where along a fiber it was hit, for the explanation */
const whereHit = (h: Hit) => h.station ? ` at the ${h.station}` : '';
const uniq = <T,>(a: T[]) => [...new Set(a)];

export interface EyeState {
  /** per eye: muscle ok flags */
  eye: Record<Side, { LR: boolean; MR: boolean; SR: boolean; IR: boolean; IO: boolean; SO: boolean; ptosis: 0 | 1 | 2; pupil: 'normal' | 'dilated' | 'small'; rapd: boolean }>;
  gazeLost: Record<Side, boolean>;   // conjugate horizontal gaze toward side lost
  mlf: Record<Side, boolean>;        // INO of that eye
  fef: Record<Side, boolean>;        // FEF destroyed in that hemisphere
  upgaze: boolean; downgaze: boolean; lightNear: boolean; lidRetraction: boolean; convergence: boolean;
  skew: { side: Side; hyper: boolean } | null;
  nystagmus: Side | 'B' | null;
}

export interface VisualState { lost: Record<Side, { az: number; el: number }[]>; all: Record<Side, { az: number; el: number }[]> }

export interface ClinicalPicture {
  findings: Finding[];
  eye: EyeState;
  visual: VisualState;
  body: BodyMap;
  summary: string[];
}

/** per side, per segment/face part, what is affected — for the body diagram */
export interface BodyMap {
  umn: Record<Side, Set<string>>;
  lmn: Record<Side, Set<string>>;
  pt: Record<Side, Set<string>>;
  dc: Record<Side, Set<string>>;
  ataxia: Record<Side, Set<string>>;
  /** true when the lesion is in the spinal cord or roots: deficits are then described by level ("below T8"), not only by limb */
  spinal?: boolean;
}

export function synthesize(res: EvalResult, visualGrid: Record<Side, { az: number; el: number }[]>, dominant: Side = 'L'): ClinicalPicture {
  const F: Finding[] = [];
  const lost = res.lost;
  const atCordLevel = (h: Hit) => { const el = h.el as { pts?: V3[] }; const p = el.pts?.[h.atIdx ?? 0]; return !!p && worldToLocal(p)[0] >= CORD_TOP - 2; };
  const by = <T extends Service['t']>(t: T) => lost.filter(l => l.svc.t === t) as { svc: Extract<Service, { t: T }>; hit: Hit }[];
  const fn = (code: FnCode, side?: Side) => lost.filter(l => l.svc.t === 'fn' && l.svc.code === code && (side === undefined || l.svc.side === side)) as { svc: Extract<Service, { t: 'fn' }>; hit: Hit }[];
  const hasFn = (code: FnCode, side?: Side, minW = 0.99) => fn(code, side).reduce((a, l) => a + (l.svc.weight ?? 1), 0) >= minW;
  const elsOf = (arr: { hit: Hit }[]) => uniq(arr.map(a => a.hit.el.id));
  const firstWhy = (arr: { hit: Hit }[], max = 2) => uniq(arr.map(a => `${a.hit.el.name.replace(/ \(.*\)$/, '')}${whereHit(a.hit)}`)).slice(0, max).join('; ');

  const body: BodyMap = { umn: { L: new Set(), R: new Set() }, lmn: { L: new Set(), R: new Set() }, pt: { L: new Set(), R: new Set() }, dc: { L: new Set(), R: new Set() }, ataxia: { L: new Set(), R: new Set() }, spinal: lost.some(l => atCordLevel(l.hit)) };

  // ---------------------------------------------------------------- UMN
  const umn = by('umn');
  for (const B of ['L', 'R'] as Side[]) {
    const mine = umn.filter(u => u.svc.body === B);
    if (!mine.length) continue;
    // a target is lost if all of its non-minor inputs are lost
    const inputsAll: Record<string, { major: Set<Side> }> = {};
    const lostMajor: Record<string, Set<Side>> = {};
    for (const u of mine) { if (!u.svc.minor) (lostMajor[u.svc.part] ??= new Set()).add(u.svc.from); }
    void inputsAll;
    const bilateralTargets: MotorTarget[] = ['face-upper', 'jaw', 'palate-pharynx-larynx'];
    const segs = Object.keys(lostMajor).filter(isSeg) as Segment[];
    segs.forEach(s => body.umn[B].add(s));
    const lowerFace = !!lostMajor['face-lower'];
    if (lowerFace) body.umn[B].add('face-lower');
    const tongue = !!lostMajor['tongue'];
    const arm = ARM.filter(s => segs.includes(s)).length >= 3, leg = LEG.filter(s => segs.includes(s)).length >= 3;
    const parts: string[] = [];
    if (lowerFace) parts.push('lower face');
    if (arm) parts.push('arm');
    if (TRUNK.filter(s => segs.includes(s)).length > 6 && !arm && !leg) parts.push('trunk');
    if (leg) parts.push('leg');
    const segHits = mine.filter(u => isSeg(u.svc.part));
    if (segs.length) {
      const [top] = segRange(segs);
      const cordLevel = segHits.every(u => u.hit.station?.includes('lateral corticospinal') || u.hit.station?.includes('anterior horn'));
      let text: string;
      if (cordLevel && arm && !leg) text = `${cap(sideWord(B))} arm weakness greater than leg (UMN fibers for the arm, ${top} and below) — arms > legs`;
      else if (cordLevel) text = `${cap(sideWord(B))} UMN weakness below ${top} (${leg && arm ? 'arm and leg' : leg ? 'leg' : 'sacral segments'}) — spasticity, hyperreflexia, extensor plantar`;
      else if (!leg && !arm && !lowerFace) text = `${cap(sideWord(B))} focal UMN weakness (${segs.length > 2 ? `${segRange(segs)[0]}–${segRange(segs)[1]}` : segs.join(', ')} territory)`;
      else text = `${cap(sideWord(B))} hemiparesis (${parts.join(', ') || 'partial'}) — upper motor neuron pattern`;
      const cross = segHits.some(u => (u.hit.atIdx ?? 0) < ((u.hit.el as Fiber).pts.length * 0.75)) && segHits[0].svc.from !== B;
      F.push({ id: `umn-${B}`, category: 'motor', side: B, els: elsOf(segHits),
        text, why: `Corticospinal fibers interrupted ${cordLevel ? 'in the lateral corticospinal tract of the cord (already crossed → weakness IPSILATERAL to the cord lesion)' : `${whereHit(segHits[0].hit)}${cross ? ' — above the pyramidal decussation, so the weakness is CONTRALATERAL to the lesion' : ''}`}.` +
          (!lowerFace && arm && !cordLevel && segHits[0].hit.station && /pyramid|decussation|basis pontis/.test(segHits[0].hit.station) && !/basis pontis/.test(segHits[0].hit.station) ? ' Face spared: corticobulbar fibers to the facial nucleus have already left the tract (lesion below the mid-pons).' : '') +
          ' Acutely tone may be flaccid with depressed reflexes ("neural shock"); spasticity and hyperreflexia evolve over days–weeks.' });
    }
    if (lowerFace && !segs.length) {
      F.push({ id: `umn-face-${B}`, category: 'cranial', side: B, els: elsOf(mine.filter(u => u.svc.part === 'face-lower')), text: `${cap(sideWord(B))} central (UMN) facial weakness — lower face only, forehead spared`,
        why: 'Corticobulbar input to the lower-face motor neurons is predominantly crossed, while the upper-face neurons receive bilateral input; a unilateral supranuclear lesion therefore spares the forehead.' });
    } else if (lowerFace) {
      F.push({ id: `umn-face2-${B}`, category: 'cranial', side: B, els: elsOf(mine.filter(u => u.svc.part === 'face-lower')), text: `${cap(sideWord(B))} lower facial weakness (UMN, forehead spared)`,
        why: 'Lower facial motor neurons get mainly contralateral corticobulbar input; forehead is spared because of bilateral supply to upper-face neurons.' });
    }
    if (tongue) F.push({ id: `umn-tongue-${B}`, category: 'cranial', side: B, els: elsOf(mine.filter(u => u.svc.part === 'tongue')), minor: true,
      text: `Mild ${sideWord(B)} tongue weakness — protruded tongue may deviate to the ${sideWord(B)} (toward the hemiparesis)`, why: 'Genioglossus receives predominantly crossed corticobulbar input; the effect is usually mild and transient.' });
    void bilateralTargets; // bilateral-supply targets are drawn only for pseudobulbar palsy (below)
  }
  // pseudobulbar palsy: bilateral loss of bilateral targets
  const pb = (['palate-pharynx-larynx', 'jaw'] as MotorTarget[]).filter(t => (['L', 'R'] as Side[]).every(B => { const s = new Set(umn.filter(u => u.svc.body === B && u.svc.part === t).map(u => u.svc.from)); return s.size === 2; }));
  if (pb.length) (['L', 'R'] as Side[]).forEach(B => pb.forEach(t => body.umn[B].add(t)));
  if (pb.length) F.push({ id: 'pseudobulbar', category: 'cranial', side: 'B', els: elsOf(umn.filter(u => pb.includes(u.svc.part))),
    text: 'Pseudobulbar palsy — spastic dysarthria, dysphagia, brisk jaw jerk, emotional lability', why: 'Bulbar motor nuclei receive BILATERAL corticobulbar input, so only bilateral supranuclear lesions produce bulbar weakness.' });
  else {
    const uni = umn.filter(u => ['jaw', 'palate-pharynx-larynx', 'face-upper'].includes(u.svc.part as string));
    if (uni.length) F.push({ id: 'bilateral-spared', category: 'cranial', els: elsOf(uni), minor: true,
      text: 'Forehead, jaw, palate and pharynx strength preserved', why: 'These motor nuclei receive bilateral corticobulbar input, so a unilateral lesion of their supranuclear fibers is compensated by the other hemisphere.' });
  }

  // ---------------------------------------------------------------- LMN
  const lmn = by('lmn');
  for (const B of ['L', 'R'] as Side[]) {
    const mine = lmn.filter(u => u.svc.body === B);
    const segs = uniq(mine.map(u => u.svc.part).filter(isSeg)) as Segment[];
    segs.forEach(s => body.lmn[B].add(s));
    if (segs.length) {
      const [a, b] = segRange(segs);
      const viaRoot = mine.some(u => u.hit.el.id.startsWith('vroot'));
      F.push({ id: `lmn-${B}`, category: 'motor', side: B, els: elsOf(mine.filter(u => isSeg(u.svc.part))),
        text: `${cap(sideWord(B))} LMN weakness in the ${a === b ? a : `${a}–${b}`} myotome${a === b ? '' : 's'} — atrophy, fasciculations, hypotonia, reduced/absent reflexes at ${a === b ? 'that level' : 'those levels'}`,
        why: `${viaRoot ? 'Ventral (motor) roots' : 'Anterior horn cells'} ${a === b ? a : `${a}–${b}`} damaged (${firstWhy(mine)}): the final common pathway itself is lost.` });
    }
    const face = mine.filter(u => u.svc.part === 'face-upper' || u.svc.part === 'face-lower');
    const fu = face.some(f => f.svc.part === 'face-upper'), fl = face.some(f => f.svc.part === 'face-lower');
    if (fu || fl) {
      body.lmn[B].add('face-upper'); body.lmn[B].add('face-lower');
      F.push({ id: `lmn-face-${B}`, category: 'cranial', side: B, els: elsOf(face), text: `${cap(sideWord(B))} peripheral (LMN) facial palsy — ${fu && fl ? 'forehead AND lower face' : fu ? 'upper face' : 'lower face'}`,
        why: `Facial ${face.some(f => f.hit.el.id.includes('nuc') || f.hit.el.id.startsWith('cn7-upper') || f.hit.el.id.startsWith('cn7-lower')) ? 'nucleus' : 'nerve/fascicle'} damaged (${firstWhy(face)}) — the whole ipsilateral hemiface is weak because the lesion is below the level where bilateral cortical input converges.` });
    }
    const jaw = mine.filter(u => u.svc.part === 'jaw');
    if (jaw.length) F.push({ id: `lmn-jaw-${B}`, category: 'cranial', side: B, els: elsOf(jaw), text: `Weak ${sideWord(B)} masseter/pterygoids — jaw deviates to the ${sideWord(B)} on opening`, why: `Trigeminal motor nucleus/root (${firstWhy(jaw)}); the intact contralateral lateral pterygoid pushes the jaw toward the weak side.` });
    const tg = mine.filter(u => u.svc.part === 'tongue');
    if (tg.length) F.push({ id: `lmn-tongue-${B}`, category: 'cranial', side: B, els: elsOf(tg), text: `${cap(sideWord(B))} tongue weakness with atrophy/fasciculations — protrudes TOWARD the ${sideWord(B)}`, why: `Hypoglossal nucleus/fascicle/nerve (${firstWhy(tg)}); the intact genioglossus pushes the tongue toward the weak side.` });
    const xi = mine.filter(u => u.svc.part === 'scm-trapezius' && u.hit.el.id.startsWith('cn11'));
    if (xi.length) F.push({ id: `lmn-xi-${B}`, category: 'cranial', side: B, els: elsOf(xi), text: `${cap(sideWord(B))} SCM and trapezius weakness — weak head turn to the ${sideWord(opp(B))}, weak ${sideWord(B)} shoulder shrug`, why: `Spinal accessory nerve (${firstWhy(xi)}).` });
  }

  // ---------------------------------------------------------------- sensory
  const sens = by('sens');
  for (const B of ['L', 'R'] as Side[]) {
    const mine = sens.filter(s => s.svc.body === B);
    if (!mine.length) continue;
    const pt = new Set<string>(), dc = new Set<string>();
    for (const s of mine) {
      if (s.svc.mod === 'pt' || s.svc.mod === 'all') pt.add(s.svc.part);
      if (s.svc.mod === 'dc' || s.svc.mod === 'all') dc.add(s.svc.part);
    }
    pt.forEach(p => body.pt[B].add(p)); dc.forEach(p => body.dc[B].add(p));
    const describe = (set: Set<string>) => {
      const segs = [...set].filter(isSeg) as Segment[];
      const face = ['V1', 'V2', 'V3'].filter(v => set.has(v));
      const bits: string[] = [];
      if (face.length === 3) bits.push('face'); else if (face.length) bits.push(`face (${face.join(', ')})`);
      if (segs.length) {
        const [a, b] = segRange(segs);
        const continuousToSacral = b === 'S5' || b === 'S4';
        const nArm = ARM.filter(s => segs.includes(s)).length, nLeg = LEG.filter(s => segs.includes(s)).length;
        if (segs.length >= 24) bits.push('body (arm, trunk, leg)');
        else if (continuousToSacral && SEGMENTS.indexOf(a) > 2) bits.push(`below ${a}`);
        else if (segs.every(s => SAC.includes(s))) bits.push('saddle (S3–S5)');
        else if (nArm && !nLeg && segs.length < 10) bits.push(`${a === b ? `${a} dermatome` : `${a}–${b} dermatomes`}`);
        else bits.push(a === b ? `${a} dermatome` : `${a}–${b}`);
      }
      return bits.join(' + ');
    };
    const both = [...pt].filter(p => dc.has(p));
    const ptOnly = [...pt].filter(p => !dc.has(p)), dcOnly = [...dc].filter(p => !pt.has(p));
    if (both.length) {
      const set = new Set(both);
      const viaTC = mine.some(m => m.hit.el.system === 'tc'), viaRoot = mine.some(m => m.hit.el.id.startsWith('droot'));
      F.push({ id: `sens-all-${B}`, category: 'sensory', side: B, els: elsOf(mine.filter(m => set.has(m.svc.part))),
        text: `${cap(sideWord(B))} loss of all sensory modalities: ${describe(set)}`,
        why: viaTC ? 'Thalamus (VPL/VPM) or thalamocortical radiation damaged — above the brainstem the modalities travel together, so the loss is not dissociated.' : viaRoot ? `Dorsal root(s) damaged (${firstWhy(mine.filter(m => m.hit.el.id.startsWith('droot')))}) — all modalities of that dermatome; often patchy because adjacent roots overlap.` : `Both the medial lemniscal and spinothalamic systems for these parts are interrupted (${firstWhy(mine)}).` });
    }
    if (ptOnly.length) {
      const set = new Set(ptOnly);
      const its = mine.filter(m => set.has(m.svc.part) && (m.svc.mod === 'pt' || m.svc.mod === 'all'));
      const face = ptOnly.some(p => p.startsWith('V'));
      const stt = its.filter(i => i.hit.el.system === 'stt'), trig = its.filter(i => i.hit.el.system === 'trig'), dh = its.filter(i => i.hit.el.id.startsWith('dh-'));
      const whyParts: string[] = [];
      if (stt.length) whyParts.push(`spinothalamic tract interrupted${whereHit(stt[0].hit)} — it has already crossed (anterior white commissure), so loss is CONTRALATERAL to the lesion` + (stt[0].hit.station?.includes('commissure') ? '; crossing fibers in the anterior commissure are hit bilaterally at these levels only (suspended, "cape" pattern)' : ''));
      if (trig.length) whyParts.push(`spinal trigeminal tract/nucleus${whereHit(trig[0].hit)} — trigeminal pain fibers descend uncrossed to C2 before crossing, so facial loss is IPSILATERAL to a medullary/upper cervical lesion`);
      if (dh.length) whyParts.push('dorsal horn (second-order pain neurons) at these segments');
      F.push({ id: `sens-pt-${B}`, category: 'sensory', side: B, els: elsOf(its), text: `${cap(sideWord(B))} loss of pain and temperature: ${describe(set)}${face ? '' : ''}`, why: cap(whyParts.join('. ')) + '.' });
    }
    if (dcOnly.length) {
      const set = new Set(dcOnly);
      const its = mine.filter(m => set.has(m.svc.part) && (m.svc.mod === 'dc' || m.svc.mod === 'all'));
      const st = its[0]?.hit.station ?? '';
      F.push({ id: `sens-dc-${B}`, category: 'sensory', side: B, els: elsOf(its), text: `${cap(sideWord(B))} loss of vibration, joint position and fine touch: ${describe(set)} (sensory ataxia, Romberg sign)`,
        why: /fasciculus/.test(st) ? 'Dorsal columns are UNCROSSED in the cord: loss is IPSILATERAL to a cord lesion.' : /lemniscus|arcuate/.test(st) ? 'Medial lemniscus (already crossed in the caudal medulla): loss is CONTRALATERAL to the lesion.' : `Interrupted at ${st}.` });
    }
  }

  // ---------------------------------------------------------------- coordination
  const coord = by('coord');
  for (const B of ['L', 'R'] as Side[]) {
    const mine = coord.filter(c => c.svc.body === B && (c.svc.part === 'limbs' || c.svc.part === 'arm' || c.svc.part === 'leg'));
    if (mine.length) {
      body.ataxia[B].add('limbs');
      const plegic = body.umn[B].size > 10 || body.lmn[B].size > 6;
      const crossed = mine.some(m => /contralateral red|VL thalamus|decussation/.test(m.hit.station ?? '') || m.hit.el.id.startsWith('mesh-thal') || m.hit.el.id.startsWith('pontine') || m.hit.el.id.startsWith('rn-'));
      F.push({ id: `ataxia-${B}`, category: 'cerebellar', side: B, els: elsOf(mine), minor: plegic,
        text: `${cap(sideWord(B))} limb ataxia — dysmetria, intention tremor, dysdiadochokinesia${plegic ? ' (may be masked by weakness)' : ''}`,
        why: `${firstWhy(mine)}. ${crossed ? 'Cerebellar pathways that have crossed (SCP decussation / pontocerebellar fibers) give ataxia CONTRALATERAL to the lesion.' : 'The cerebellum controls the IPSILATERAL limbs (its output double-crosses), so cerebellar/peduncle lesions cause ipsilateral ataxia.'}` });
    }
  }
  const gait = coord.filter(c => c.svc.part === 'gait');
  // gait cannot be examined when a leg is weak (e.g. paraplegia, hemisection): report it as masked, not as a finding
  const legWeak = (['L', 'R'] as Side[]).some(B => ['L2', 'L3', 'L4', 'L5', 'S1'].filter(g => body.umn[B].has(g) || body.lmn[B].has(g)).length >= 3);
  if (gait.length) F.push({ id: 'gait-ataxia', category: 'cerebellar', side: 'B', els: elsOf(gait), minor: legWeak, text: `Truncal/gait ataxia — wide-based unsteady gait, cannot tandem walk${legWeak ? ' (cannot be assessed while the legs are weak)' : ''}`, why: `${firstWhy(gait)} — midline (vermian/spinocerebellar) structures control axial balance.` });
  const speech = coord.filter(c => c.svc.part === 'speech');
  if (speech.length) F.push({ id: 'ataxic-dysarthria', category: 'cerebellar', els: elsOf(speech), text: 'Ataxic (scanning) dysarthria', why: 'Cerebellar (vermian/paravermian) coordination of speech.' });

  // ---------------------------------------------------------------- eye / visual
  const eye = eyeState(res);
  F.push(...eyeFindings(eye, res));
  const visual = visualState(res, visualGrid);
  F.push(...visualFindings(visual, res));

  // ---------------------------------------------------------------- other functions
  const fnText: Partial<Record<FnCode, (s?: Side) => [string, string, Category]>> = {
    hearing: s => [`${cap(sideWord(s!))} sensorineural hearing loss`, 'Cochlear nerve/nuclei or labyrinth — the only places a unilateral lesion causes unilateral deafness (central auditory pathways are bilateral above the cochlear nuclei).', 'cranial'],
    vertigo: s => ['Vertigo, nausea/vomiting', `Vestibular nuclei/nerve (${s ? sideWord(s) : ''}).`, 'cranial'],
    nystagmus: s => [`Nystagmus${s ? ` (lesion ${sideWord(s)})` : ''}`, 'Vestibular/cerebellar imbalance; central nystagmus may be direction-changing or purely vertical/torsional.', 'eye'],
    tinnitus: s => [`${cap(sideWord(s!))} tinnitus`, 'Cochlear involvement.', 'cranial'],
    dysphagia: s => [`Dysphagia — ${sideWord(s!)} pharyngeal weakness`, 'Nucleus ambiguus / IX–X: ipsilateral pharyngeal constrictors.', 'cranial'],
    dysphonia: s => ['Hoarseness (dysphonia)', `Ipsilateral (${sideWord(s!)}) vocal-cord paralysis — vagal branchiomotor fibers (nucleus ambiguus).`, 'cranial'],
    palate: s => [`${cap(sideWord(s!))} palatal weakness — uvula deviates to the ${sideWord(opp(s!))}`, 'The intact levator veli palatini pulls the uvula toward the normal side.', 'cranial'],
    'gag-afferent': s => [`Reduced ${sideWord(s!)} gag reflex (afferent IX)`, 'Glossopharyngeal sensory limb.', 'cranial'],
    hiccups: () => ['Hiccups (singultus)', 'Medullary (dorsolateral / area postrema) involvement.', 'autonomic'],
    'taste-ant': s => [`Loss of taste, anterior 2/3 of the tongue (${sideWord(s!)})`, 'Chorda tympani / nervus intermedius → nucleus of the solitary tract.', 'cranial'],
    'taste-post': s => [`Loss of taste, posterior 1/3 of the tongue (${sideWord(s!)})`, 'Glossopharyngeal afferents.', 'cranial'],
    lacrimation: s => [`Reduced ${sideWord(s!)} tear production`, 'Greater superficial petrosal nerve leaves the facial nerve at the geniculate ganglion — loss localizes the lesion at or proximal to the geniculate.', 'cranial'],
    hyperacusis: s => [`${cap(sideWord(s!))} hyperacusis`, 'Nerve to stapedius (branch of VII in the facial canal) — lesion is proximal to its origin.', 'cranial'],
    'corneal-afferent': s => [`Reduced ${sideWord(s!)} corneal reflex (afferent V1)`, 'Corneal sensation travels in V1 → spinal trigeminal nucleus.', 'cranial'],
    nausea: () => ['Nausea and vomiting', 'Vestibular nuclei / area postrema.', 'autonomic'],
    'autonomic-resp': () => ['Risk of impaired automatic respiration', 'Medullary respiratory network.', 'autonomic'],
    'aphasia-naming': () => ['Anomia (word-finding difficulty)', 'Naming is impaired by lesions almost anywhere in the dominant-hemisphere language network.', 'cognitive'],
    'apraxia-speech': () => ['Apraxia of speech (effortful, inconsistent articulatory errors)', 'Dominant inferior frontal / anterior insula (speech motor planning).', 'cognitive'],
    alexia: () => ['Alexia (impaired reading)', 'Dominant angular gyrus / visual word-form area.', 'cognitive'],
    agraphia: () => ['Agraphia', 'Dominant angular gyrus.', 'cognitive'],
    acalculia: () => ['Acalculia', 'Dominant angular gyrus (Gerstmann).', 'cognitive'],
    'finger-agnosia': () => ['Finger agnosia', 'Dominant angular gyrus (Gerstmann).', 'cognitive'],
    'lr-confusion': () => ['Right–left disorientation', 'Dominant angular gyrus (Gerstmann).', 'cognitive'],
    neglect: s => [`${cap(sideWord(opp(s!)))} hemispatial neglect`, `${cap(sideWord(s!))} (nondominant) parietal / temporoparietal attention network — the right hemisphere attends to both hemispaces, the left mainly to the right, so neglect is far more severe after right-sided lesions.`, 'cognitive'],
    anosognosia: () => ['Anosognosia (unawareness of deficit)', 'Nondominant parietal lesion.', 'cognitive'],
    'apraxia-ideomotor': () => ['Ideomotor apraxia (bilateral limbs)', 'Dominant inferior parietal lobule stores praxis representations.', 'cognitive'],
    'apraxia-constructional': () => ['Constructional apraxia', 'Parietal (especially nondominant) visuospatial processing.', 'cognitive'],
    'apraxia-dressing': () => ['Dressing apraxia', 'Nondominant parietal lesion.', 'cognitive'],
    prosopagnosia: () => ['Prosopagnosia (face blindness)', 'Right (or bilateral) fusiform face area.', 'cognitive'],
    achromatopsia: s => [`${s ? cap(sideWord(opp(s))) + ' hemi' : ''}achromatopsia (loss of color vision${s ? ' in the contralateral field' : ''})`, 'V4 in the fusiform/lingual gyri (inferior occipitotemporal, PCA territory).', 'visual'],
    akinetopsia: () => ['Impaired motion perception (akinetopsia if bilateral)', 'Area MT/V5.', 'visual'],
    'optic-ataxia': () => ['Optic ataxia (misreaching under visual guidance)', 'Superior parietal / intraparietal cortex.', 'cognitive'],
    'oculomotor-apraxia': () => ['Oculomotor apraxia', 'Bilateral parietal eye fields / FEF connections.', 'cognitive'],
    simultanagnosia: () => ['Simultanagnosia', 'Bilateral dorsal occipitoparietal (Bálint).', 'cognitive'],
    'memory-verbal': () => ['Verbal memory impairment', 'Dominant medial temporal / thalamic memory circuit.', 'cognitive'],
    'memory-visual': () => ['Visuospatial memory impairment', 'Nondominant medial temporal / thalamic memory circuit.', 'cognitive'],
    abulia: () => ['Abulia / apathy', 'Medial frontal–striatal circuits (ACA territory, caudate, anterior thalamus).', 'cognitive'],
    disinhibition: () => ['Disinhibition, impulsivity', 'Orbitofrontal cortex.', 'cognitive'],
    executive: () => ['Executive dysfunction', 'Dorsolateral prefrontal circuits.', 'cognitive'],
    'incontinence-frontal': () => ['Urinary incontinence (frontal)', 'Medial frontal micturition control (ACA territory).', 'autonomic'],
    'aprosodia-expressive': () => ['Expressive aprosodia (flat emotional tone of speech)', 'Nondominant homolog of Broca area.', 'cognitive'],
    'aprosodia-receptive': () => ['Receptive aprosodia', 'Nondominant homolog of Wernicke area.', 'cognitive'],
    'auditory-cortex': () => ['(Unilateral auditory cortex — hearing preserved; bilateral → cortical deafness)', 'Each ear projects to both hemispheres.', 'cognitive'],
    arousal: () => ['Reduced level of consciousness / hypersomnolence', 'Ascending arousal system (intralaminar/paramedian thalamus, hypothalamus) — usually requires BILATERAL involvement.', 'cognitive'],
    'cortical-sensory': s => [`${cap(sideWord(opp(s!)))} cortical sensory loss — astereognosis, agraphesthesia, impaired 2-point discrimination, extinction`, 'Primary sensory / parietal association cortex: primary modalities may be relatively preserved.', 'sensory'],
    hemiballism: s => [`${cap(sideWord(s!))} hemiballismus / hemichorea`, 'Subthalamic nucleus (or its connections) → disinhibited thalamocortical motor drive on the contralateral side.', 'movement'],
    parkinsonism: s => [`${cap(sideWord(s!))} parkinsonism`, 'Nigrostriatal dopaminergic loss on the opposite side.', 'movement'],
    'chorea-dystonia': s => [`Possible ${sideWord(s!)} chorea/dystonia`, 'Striatal/pallidal lesions disrupt the contralateral basal-ganglia motor loop.', 'movement'],
    'tremor-rubral': s => [`${cap(sideWord(s!))} rubral (Holmes) tremor`, 'Crossed dentatorubrothalamic fibers in the midbrain tegmentum.', 'movement'],
    'palatal-tremor': () => ['(Delayed) palatal tremor possible', 'Guillain–Mollaret triangle (dentate–red nucleus–inferior olive): hypertrophic olivary degeneration develops weeks–months later.', 'movement'],
    'pain-central': s => [`Risk of delayed central post-stroke pain (${sideWord(s!)})`, 'Thalamic (VPL) or spinothalamic damage — Dejerine–Roussy syndrome.', 'sensory'],
    'grasp-reflex': () => ['Grasp reflex', 'Medial frontal (SMA) release sign.', 'cognitive'],
    'alien-hand': () => ['Possible alien hand phenomena', 'SMA / anterior callosal disconnection.', 'cognitive'],
    smell: () => ['Possible anosmia', 'Orbitofrontal / olfactory tract (subfrontal masses).', 'cranial'],
    'resp-diaphragm': () => ['', '', 'autonomic'],
  };
  const fnLost = by('fn');
  const handled = new Set<FnCode>(['III-SR', 'III-IR', 'III-MR', 'III-IO', 'III-LPS', 'III-pupil', 'IV-SO', 'VI-LR', 'gaze-h', 'mlf', 'gaze-up', 'gaze-down', 'convergence', 'light-near', 'lid-retraction', 'fef', 'skew-ipsi-hypo', 'skew-ipsi-hyper', 'symp1', 'symp2', 'symp3', 'symp3-face-sweat',
    'aphasia-fluency', 'aphasia-comprehension', 'aphasia-repetition', 'reading-transfer', 'visual-input-left-angular', 'bladder-umn', 'bladder-lmn', 'bowel', 'sexual', 'resp-diaphragm', 'nystagmus']);
  const groups = new Map<string, typeof fnLost>();
  for (const l of fnLost) { if (handled.has(l.svc.code)) continue; const k = `${l.svc.code}|${l.svc.side ?? ''}`; (groups.get(k) ?? groups.set(k, []).get(k)!).push(l); }
  const BILATERAL_ONLY: Partial<Record<FnCode, string>> = { 'oculomotor-apraxia': 'Ocular (oculomotor) apraxia — cannot direct gaze voluntarily to targets', akinetopsia: 'Akinetopsia (loss of motion perception) — bilateral MT/V5', simultanagnosia: 'Simultanagnosia (part of Bálint syndrome)', 'auditory-cortex': 'Cortical deafness / auditory agnosia (bilateral auditory cortex)', arousal: 'Reduced level of consciousness / hypersomnolence', 'autonomic-resp': 'Impaired automatic respiration (Ondine curse)' };
  for (const code of Object.keys(BILATERAL_ONLY) as FnCode[]) {
    const keys = [...groups.keys()].filter(k => k.startsWith(code + '|'));
    const arr = keys.flatMap(k => groups.get(k)!);
    keys.forEach(k => groups.delete(k));
    const sides = new Set(arr.map(a => a.svc.side ?? 'M'));
    const w = arr.reduce((a, l) => a + (l.svc.weight ?? 1), 0);
    if ((sides.has('L') && sides.has('R')) || sides.has('M') || (code === 'arousal' && w >= 0.9)) {
      if (w >= 0.8) F.push({ id: `fn-${code}|`, category: code === 'autonomic-resp' ? 'autonomic' : 'cognitive', side: 'B', els: elsOf(arr), text: BILATERAL_ONLY[code]!, why: `${fnText[code]?.()[1] ?? ''} Requires BILATERAL involvement. [${firstWhy(arr, 2)}]` });
    }
  }
  for (const [k, arr] of groups) {
    const [code, side] = k.split('|') as [FnCode, Side | ''];
    const w = arr.reduce((a, l) => a + (l.svc.weight ?? 1), 0);
    if (w < 0.3) continue;
    const f = fnText[code];
    if (!f) continue;
    const [text, why, cat] = f(side || undefined);
    if (!text) continue;
    F.push({ id: `fn-${k}`, category: cat, side: side || undefined, els: elsOf(arr), text: w < 0.99 ? `${text} (possible)` : text, why: `${why} [${firstWhy(arr, 2)}]`, minor: w < 0.99 });
  }
  // nystagmus once
  const ny = fn('nystagmus');
  if (ny.length) F.push({ id: 'nystagmus', category: 'eye', els: elsOf(ny), text: 'Nystagmus', why: `Vestibular nuclei/nerve or cerebellar involvement (${firstWhy(ny)}).` });

  // aphasia classification (dominant hemisphere)
  const dom = (c: FnCode) => hasFn(c, dominant, 0.5);
  const fl = dom('aphasia-fluency'), co = dom('aphasia-comprehension'), rep = dom('aphasia-repetition');
  if (fl || co || rep) {
    const type = fl && co ? (rep ? 'Global aphasia' : 'Mixed transcortical aphasia') : fl ? (rep ? "Broca's (nonfluent) aphasia" : 'Transcortical motor aphasia') : co ? (rep ? "Wernicke's (fluent) aphasia" : 'Transcortical sensory aphasia') : 'Conduction aphasia';
    const detail = `fluency ${fl ? 'impaired' : 'preserved'}, comprehension ${co ? 'impaired' : 'preserved'}, repetition ${rep ? 'impaired' : 'preserved'}`;
    F.push({ id: 'aphasia', category: 'cognitive', side: dominant, els: elsOf([...fn('aphasia-fluency'), ...fn('aphasia-comprehension'), ...fn('aphasia-repetition')]), text: `${type} — ${detail}`,
      why: 'Classic (Wernicke–Lichtheim–Geschwind) model: anterior perisylvian = output/fluency; posterior superior temporal = comprehension; the perisylvian loop (incl. arcuate fasciculus/supramarginal) = repetition. Modern dual-stream models refine this but the bedside triad still localizes well.' });
  }
  // alexia without agraphia
  const leftV1Blind = visual.lost.L.length > 0 && visual.lost.R.length > 0 && fieldHalfLost(visual, 'right');
  if (hasFn('reading-transfer') && leftV1Blind && !hasFn('alexia', dominant)) {
    F.push({ id: 'alexia-without-agraphia', category: 'cognitive', side: 'L', els: elsOf(fn('reading-transfer')), text: 'Alexia WITHOUT agraphia (pure alexia) — cannot read, can still write',
      why: 'Left occipital cortex is blind (right hemianopia) and the splenium is cut, so words seen by the intact right occipital lobe cannot reach the left angular gyrus; the angular gyrus itself is intact, so writing is preserved.' });
  }
  // bladder / respiration / Horner handled here
  const bU = (['L', 'R'] as Side[]).every(s => hasFn('bladder-umn', s));
  if (bU) F.push({ id: 'bladder-umn', category: 'autonomic', side: 'B', els: elsOf(fn('bladder-umn')), text: 'Neurogenic bladder (UMN/spastic): urgency, frequency, urge incontinence; detrusor–sphincter dyssynergia', why: 'Bilateral interruption of descending pontine micturition pathways above the sacral cord.' });
  const bL = (['L', 'R'] as Side[]).every(s => hasFn('bladder-lmn', s));
  if (bL) F.push({ id: 'bladder-lmn', category: 'autonomic', side: 'B', els: elsOf(fn('bladder-lmn')), text: 'Areflexic (LMN) bladder & bowel: retention with overflow, lax anal tone, absent anal wink/bulbocavernosus, erectile dysfunction', why: 'Sacral parasympathetic nuclei / S2–S4 roots (conus or cauda equina).' });
  const rsp = (['L', 'R'] as Side[]).every(s => hasFn('resp-diaphragm', s, 0.66));
  if (rsp) F.push({ id: 'resp', category: 'autonomic', side: 'B', els: elsOf(fn('resp-diaphragm')), text: 'Diaphragmatic paralysis — ventilatory failure', why: 'Bilateral loss of bulbospinal respiratory drive or of the phrenic nuclei (C3–C5): "C3, 4, 5 keeps the diaphragm alive".' });

  // ---------------------------------------------------------------- redundancy & syndrome-level rules
  const has = (id: string) => F.some(f => f.id === id);
  const drop = (id: string) => { const i = F.findIndex(f => f.id === id); if (i >= 0) F.splice(i, 1); };
  for (const S of ['L', 'R'] as Side[]) {
    if (has(`lmn-face-${S}`)) { drop(`umn-face-${S}`); drop(`umn-face2-${S}`); }
    if (has(`lmn-tongue-${S}`)) drop(`umn-tongue-${S}`);
  }
  if (has('bladder-lmn')) drop('bladder-umn');
  if (F.some(f => f.id.startsWith('fn-simultanagnosia')) && fn('optic-ataxia', 'L').length && fn('optic-ataxia', 'R').length) {
    F.unshift({ id: 'balint', category: 'cognitive', side: 'B', els: elsOf(fn('optic-ataxia')), text: 'BÁLINT SYNDROME — simultanagnosia, optic ataxia, oculomotor apraxia',
      why: 'Bilateral dorsal occipitoparietal ("where/how" stream) damage, typically posterior watershed infarction.' });
  }
  // locked-in: bilateral hemiparesis incl. face + pseudobulbar palsy with vertical gaze intact
  if (has('umn-L') && has('umn-R') && has('pseudobulbar') && !eye.upgaze && !F.some(f => f.id === 'fn-arousal|')) {
    F.unshift({ id: 'locked-in', category: 'motor', side: 'B', els: [], text: 'LOCKED-IN STATE — quadriplegia and anarthria with preserved consciousness; vertical eye movements and blinking preserved',
      why: 'Bilateral corticospinal and corticobulbar fibers are interrupted in the basis pontis, while the tegmentum (reticular activating system, vertical gaze centers in the midbrain) is spared. Communicate with vertical gaze / blinking.' });
  }
  return { findings: F, eye, visual, body, summary: summarize(F) };
}

function fieldHalfLost(v: VisualState, half: 'right' | 'left') {
  for (const E of ['L', 'R'] as Side[]) {
    const all = v.all[E].filter(p => (half === 'right' ? p.az > 3 : p.az < -3));
    const lost = v.lost[E].filter(p => (half === 'right' ? p.az > 3 : p.az < -3));
    if (all.length === 0 || lost.length / all.length < 0.6) return false;
  }
  return true;
}

// ------------------------------------------------------------------ eye model
export function eyeState(res: EvalResult): EyeState {
  const L = res.lost;
  const has = (code: FnCode, side?: Side) => L.some(l => l.svc.t === 'fn' && l.svc.code === code && (side === undefined || l.svc.side === side) && (l.svc.weight ?? 1) >= 0.5);
  const sum = (code: FnCode) => L.filter(l => l.svc.t === 'fn' && l.svc.code === code).reduce((a, l) => a + ((l.svc as { weight?: number }).weight ?? 1), 0);
  // optic tract: crossed fibers (from the CONTRALATERAL eye's nasal retina) outnumber uncrossed -> contralateral RAPD
  const tractCount = (E: Side) => L.filter(l => l.svc.t === 'vis' && l.svc.eye === E && l.hit.station === 'optic tract' && (E === 'R' ? l.svc.az > 0 : l.svc.az < 0)).length;
  const tractRapd = (E: Side) => { const a = tractCount(E), b = tractCount(opp(E)); return a > 20 && a > b * 1.3; };
  const e = (S: Side) => {
    const symp = has('symp1', S) || has('symp2', S) || has('symp3', S);
    const pupilPara = has('III-pupil', S);
    // optic nerve fibers of this eye hit (before chiasm) -> RAPD
    const onHits = L.filter(l => l.svc.t === 'vis' && l.svc.eye === S && /optic nerve|retina/.test(l.hit.station ?? '')).length;
    return {
      LR: !has('VI-LR', S), MR: !has('III-MR', S), SR: !has('III-SR', S), IR: !has('III-IR', S), IO: !has('III-IO', S), SO: !has('IV-SO', S),
      ptosis: (has('III-LPS', S) ? 2 : symp ? 1 : 0) as 0 | 1 | 2,
      pupil: (pupilPara ? 'dilated' : symp ? 'small' : 'normal') as 'normal' | 'dilated' | 'small',
      rapd: onHits > 8 || tractRapd(S),
    };
  };
  const fefHit = (S: Side) => L.some(l => l.svc.t === 'fn' && l.svc.code === 'fef' && l.svc.side === S && (l.hit.el.kind === 'zone' || (l.hit.atIdx ?? 0) < (l.hit.el.pts.length * 0.3)));
  let skew: EyeState['skew'] = null;
  const sk = L.find(l => l.svc.t === 'fn' && (l.svc.code === 'skew-ipsi-hypo' || l.svc.code === 'skew-ipsi-hyper'));
  if (sk && sk.svc.t === 'fn') skew = { side: sk.svc.side!, hyper: sk.svc.code === 'skew-ipsi-hyper' };
  const vest = L.filter(l => l.svc.t === 'fn' && l.svc.code === 'nystagmus');
  return {
    eye: { L: e('L'), R: e('R') },
    gazeLost: { L: has('gaze-h', 'L'), R: has('gaze-h', 'R') },
    mlf: { L: has('mlf', 'L'), R: has('mlf', 'R') },
    fef: { L: fefHit('L'), R: fefHit('R') },
    upgaze: sum('gaze-up') >= 1, downgaze: sum('gaze-down') >= 1, lightNear: has('light-near'), lidRetraction: has('lid-retraction'), convergence: has('convergence'),
    skew, nystagmus: vest.length ? ((vest[0].svc as { side?: Side }).side ?? 'B') : null,
  };
}

/** Eye positions for a commanded gaze (h,v in -1..1; +h = to patient's right, +v = up). Returns per eye
 *  [h,v] achieved, in the same units. Models muscle palsies, conjugate gaze centers, MLF and vertical centers. */
export function eyePositions(st: EyeState, h: number, v: number): Record<Side, [number, number]> {
  const out = {} as Record<Side, [number, number]>;
  const fefDev = (st.fef.L ? -0.35 : 0) + (st.fef.R ? 0.35 : 0); // eyes deviate toward the damaged FEF (acute)
  for (const E of ['L', 'R'] as Side[]) {
    const m = st.eye[E];
    // abduction: right eye moves to the right (+h); left eye abducts to the left (-h)
    const abdDir = E === 'R' ? 1 : -1;
    let hh = h + fefDev * (h === 0 ? 1 : 0.5);
    const towardAbd = hh * abdDir > 0;
    // conjugate gaze centers: gaze to side X needs the X PPRF/VI nucleus (and opposite FEF)
    const gazeSide: Side = hh > 0 ? 'R' : 'L';
    if (hh !== 0 && st.gazeLost[gazeSide]) hh = fefDev * 0.3;
    else if (hh !== 0 && st.fef[opp(gazeSide)]) hh *= 0.6;
    let x = hh;
    if (towardAbd && !m.LR) x = Math.min(Math.abs(x), 0.05) * Math.sign(x) - abdDir * 0.25;
    if (!towardAbd && x !== 0) {
      // adduction: needs MR and (for conjugate versions) the MLF of this eye
      if (!m.MR || st.mlf[E]) x = abdDir * 0.0 - (m.MR ? 0.15 : 0) * abdDir * -1 + (m.MR ? 0 : abdDir * 0.25);
    }
    // primary-position deviations
    if (h === 0) {
      if (!m.LR) x -= abdDir * 0.25;                // esotropia
      if (!m.MR) x += abdDir * 0.3;                 // exotropia ("down and out")
    }
    let y = v;
    if (v > 0) { const up = (m.SR ? 0.6 : 0) + (m.IO ? 0.4 : 0); y = v * up; if (st.upgaze) y = Math.min(y, 0.1); }
    if (v < 0) { const dn = (m.IR ? 0.6 : 0) + (m.SO ? 0.4 : 0); y = v * dn; if (st.downgaze) y = Math.max(y, -0.1); }
    if (v === 0) {
      if (!m.SR && !m.IR && !m.IO) y -= 0.2;       // CN III: SO unopposed -> down
      if (!m.SO) y += 0.18;                         // IV: hypertropia
    }
    if (st.skew) { const ipsiEye = E === st.skew.side; y += (ipsiEye ? (st.skew.hyper ? 0.15 : -0.15) : 0); }
    out[E] = [Math.max(-1, Math.min(1, x)), Math.max(-1, Math.min(1, y))];
  }
  return out;
}

function eyeFindings(st: EyeState, res: EvalResult): Finding[] {
  const F: Finding[] = [];
  const sympLost = (E: Side) => res.lost.some(l => l.svc.t === 'fn' && ['symp1', 'symp2', 'symp3'].includes(l.svc.code) && l.svc.side === E);
  const els = (codes: FnCode[], side?: Side) => uniq(res.lost.filter(l => l.svc.t === 'fn' && codes.includes(l.svc.code) && (!side || l.svc.side === side)).map(l => l.hit.el.id));
  const whyOf = (codes: FnCode[], side?: Side) => uniq(res.lost.filter(l => l.svc.t === 'fn' && codes.includes(l.svc.code) && (!side || l.svc.side === side)).map(l => `${l.hit.el.name}${whereHit(l.hit)}`)).slice(0, 2).join('; ');
  for (const E of ['L', 'R'] as Side[]) {
    const m = st.eye[E], w = sideWord(E);
    const iii = [!m.MR, !m.SR, !m.IR, !m.IO].filter(Boolean).length;
    if (iii >= 3) {
      F.push({ id: `iii-${E}`, category: 'eye', side: E, els: els(['III-MR', 'III-SR', 'III-IR', 'III-IO', 'III-LPS', 'III-pupil'], E),
        text: `${cap(w)} oculomotor palsy — eye "down and out", ${m.ptosis === 2 ? 'ptosis, ' : ''}${m.pupil === 'dilated' ? (sympLost(E) ? 'pupil mid-position & unreactive (parasympathetic AND sympathetic loss)' : 'dilated unreactive pupil') : 'PUPIL SPARED'}`,
        why: `${whyOf(['III-MR', 'III-SR'], E)}. ${m.pupil === 'dilated' ? 'Parasympathetic pupillomotor fibers are involved (superficial in the nerve → compressive lesions such as a PComm aneurysm affect the pupil early).' : 'Pupil sparing: the superficial pupillomotor fibers escape — typical of microvascular (diabetic) ischemia of the nerve core; a complete, pupil-sparing III palsy is reassuring but partial palsies still need imaging.'}` });
    } else {
      if (!m.SR && iii < 3) F.push({ id: `sr-${E}`, category: 'eye', side: E, els: els(['III-SR'], E), text: `Weak ${w} superior rectus (limited elevation)`, why: `${whyOf(['III-SR'], E)} — the superior rectus subnucleus projects to the CONTRALATERAL eye.` });
      if (!m.MR && iii < 3) F.push({ id: `mr-${E}`, category: 'eye', side: E, els: els(['III-MR'], E), text: `Weak ${w} medial rectus`, why: whyOf(['III-MR'], E) });
      if (m.pupil === 'dilated') F.push({ id: `pupil-${E}`, category: 'eye', side: E, els: els(['III-pupil'], E), text: `${cap(w)} dilated, poorly reactive pupil`, why: whyOf(['III-pupil'], E) });
    }
    if (m.ptosis === 2 && iii < 3) F.push({ id: `ptosis-${E}`, category: 'eye', side: E, els: els(['III-LPS'], E), text: `${cap(w)} ptosis (levator)`, why: `${whyOf(['III-LPS'], E)} — the central caudal subnucleus supplies BOTH levators, so nuclear III lesions give bilateral ptosis.` });
    if (!m.SO) F.push({ id: `iv-${E}`, category: 'eye', side: E, els: els(['IV-SO'], E), text: `${cap(w)} superior oblique palsy — ${w} hypertropia worse on looking ${sideWord(opp(E))} & down and on tilting the head to the ${w}; compensatory head tilt to the ${sideWord(opp(E))}`,
      why: `${whyOf(['IV-SO'], E)}. The trochlear nerve crosses: a nuclear/fascicular lesion affects the CONTRALATERAL superior oblique.` });
    if (!m.LR && !st.gazeLost[E]) F.push({ id: `vi-${E}`, category: 'eye', side: E, els: els(['VI-LR'], E), text: `${cap(w)} abducens palsy — esotropia, cannot abduct the ${w} eye, horizontal diplopia worse looking ${w}`,
      why: `${whyOf(['VI-LR'], E)}. ${els(['VI-LR'], E).some(i => i.includes('nerve')) ? 'Long subarachnoid course along the clivus — a classic false-localizing sign of raised intracranial pressure.' : 'Fascicular lesion: an abducens NUCLEUS lesion would give a gaze palsy instead.'}` });
    if (m.pupil === 'small') {
      const order = res.lost.some(l => l.svc.t === 'fn' && l.svc.code === 'symp1' && l.svc.side === E) ? 1 : res.lost.some(l => l.svc.t === 'fn' && l.svc.code === 'symp2' && l.svc.side === E) ? 2 : 3;
      F.push({ id: `horner-${E}`, category: 'autonomic', side: E, els: els(['symp1', 'symp2', 'symp3'], E),
        text: `${cap(w)} Horner syndrome (${order === 1 ? 'central, 1st-order' : order === 2 ? 'preganglionic, 2nd-order' : 'postganglionic, 3rd-order'}) — mild ptosis, miosis, ${order === 3 ? 'facial sweating largely preserved' : 'facial anhidrosis'}`,
        why: `${whyOf(['symp1', 'symp2', 'symp3'], E)}. The oculosympathetic pathway is uncrossed throughout. ${order === 3 ? 'Sudomotor fibers to the face leave with the EXTERNAL carotid, so a lesion along the internal carotid (e.g. dissection) spares facial sweating.' : 'Lesion proximal to the superior cervical ganglion also removes facial sweating.'}` });
    }
    if (m.rapd) F.push({ id: `rapd-${E}`, category: 'eye', side: E, els: [], text: `${cap(w)} relative afferent pupillary defect`, why: 'Asymmetric optic nerve input to the pretectal nuclei (swinging-flashlight test).' });
  }
  for (const S of ['L', 'R'] as Side[]) {
    if (st.gazeLost[S]) F.push({ id: `gaze-${S}`, category: 'eye', side: S, els: els(['gaze-h'], S), text: `Conjugate horizontal gaze palsy to the ${sideWord(S)} (neither eye crosses midline toward the ${sideWord(S)}; eyes may rest deviated to the ${sideWord(opp(S))})`,
      why: `${whyOf(['gaze-h'], S)}. The abducens nucleus drives both the ipsilateral LR and — via internuclear neurons and the contralateral MLF — the contralateral MR. Vestibulo-ocular reflexes cannot overcome an abducens nucleus lesion (unlike a frontal gaze palsy, and unlike a pure PPRF lesion, which mainly abolishes saccades).` });
    const inoMasked = !st.eye[S].MR || st.gazeLost[opp(S)];
    if (st.mlf[S] && !inoMasked) F.push({ id: `ino-${S}`, category: 'eye', side: S, els: els(['mlf'], S), text: `${cap(sideWord(S))} internuclear ophthalmoplegia — ${sideWord(S)} eye fails to adduct on gaze to the ${sideWord(opp(S))}, with abducting nystagmus of the ${sideWord(opp(S))} eye; convergence typically preserved`,
      why: `${whyOf(['mlf'], S)}. The INO is named for the side of the MLF lesion (= the eye that cannot adduct).` });
    if (st.fef[S]) F.push({ id: `fef-${S}`, category: 'eye', side: S, els: els(['fef'], S), text: `Eyes deviate toward the ${sideWord(S)} (gaze preference), impaired voluntary gaze to the ${sideWord(opp(S))} — overcome by oculocephalic maneuvers`,
      why: 'Each frontal eye field drives saccades to the opposite side; with one destroyed, the intact FEF pushes the eyes toward the lesion ("eyes look at the lesion" — opposite of a pontine gaze palsy, and opposite during a seizure).' });
  }
  for (const S of ['L', 'R'] as Side[]) if (st.gazeLost[S] && st.mlf[S]) F.push({ id: `one-half-${S}`, category: 'eye', side: S, els: els(['gaze-h', 'mlf'], S),
    text: `ONE-AND-A-HALF SYNDROME (${sideWord(S)}): the only horizontal movement left is abduction of the ${sideWord(opp(S))} eye (with nystagmus)`,
    why: `Ipsilateral PPRF/abducens nucleus (gaze palsy = "one") + ipsilateral MLF (INO = "half"). ${st.eye[S].MR ? '' : ''}With the facial genu also involved = "eight-and-a-half" syndrome.` });
  if (st.mlf.L && st.mlf.R && st.eye.L.MR && st.eye.R.MR && !st.gazeLost.L && !st.gazeLost.R) F.push({ id: 'ino-bilat', category: 'eye', side: 'B', els: els(['mlf']), text: 'Bilateral INO (WEBINO if exotropic) — think multiple sclerosis in the young, brainstem stroke in the elderly', why: 'Both MLFs lie close together near the midline under the floor of the fourth ventricle.' });
  if (st.upgaze) F.push({ id: 'upgaze', category: 'eye', side: 'B', els: els(['gaze-up']), text: `Vertical (up-gaze) palsy${st.lightNear ? ', light–near dissociation' : ''}${st.lidRetraction ? ', eyelid retraction (Collier sign)' : ''}${st.convergence ? ', convergence–retraction nystagmus' : ''}`,
    why: `${whyOf(['gaze-up', 'light-near'])} — dorsal midbrain / posterior commissure (Parinaud syndrome).` });
  if (st.downgaze && !st.upgaze) F.push({ id: 'downgaze', category: 'eye', side: 'B', els: els(['gaze-down']), text: 'Down-gaze palsy', why: 'Bilateral riMLF lesions (e.g. paramedian thalamomesencephalic infarction) often affect down-gaze.' });
  if (st.skew) F.push({ id: 'skew', category: 'eye', side: st.skew.side, els: els(['skew-ipsi-hypo', 'skew-ipsi-hyper']), text: `Skew deviation (${sideWord(st.skew.side)} eye ${st.skew.hyper ? 'higher' : 'lower'})`, why: 'Asymmetric otolith–ocular (utricular) input; lateral medullary lesions → ipsilesional hypotropia, pontomesencephalic → ipsilesional hypertropia.' });
  return F;
}

// ------------------------------------------------------------------ visual fields
export function visualState(res: EvalResult, grid: Record<Side, { az: number; el: number }[]>): VisualState {
  const lost: VisualState['lost'] = { L: [], R: [] };
  const seen = new Set<string>();
  for (const l of res.lost) if (l.svc.t === 'vis') {
    const k = `${l.svc.eye}${l.svc.az.toFixed(1)}${l.svc.el.toFixed(1)}`;
    if (seen.has(k)) continue; seen.add(k);
    lost[l.svc.eye].push({ az: l.svc.az, el: l.svc.el });
  }
  return { lost, all: grid };
}

function visualFindings(v: VisualState, res: EvalResult): Finding[] {
  const nL = v.lost.L.length, nR = v.lost.R.length;
  if (!nL && !nR) return [];
  const els = uniq(res.lost.filter(l => l.svc.t === 'vis').map(l => l.hit.el.id)).slice(0, 60);
  type Pt = { az: number; el: number };
  const frac = (E: Side, pred: (p: Pt) => boolean) => { const a = v.all[E].filter(pred), b = v.lost[E].filter(pred); return a.length ? b.length / a.length : 0; };
  const RF = (p: Pt) => p.az > 0.3, LF = (p: Pt) => p.az < -0.3, UP = (p: Pt) => p.el > 0.3, DN = (p: Pt) => p.el < -0.3;
  const CEN = (p: Pt) => Math.hypot(p.az, p.el) < 3;
  const temporal = (E: Side) => (E === 'R' ? RF : LF), nasal = (E: Side) => (E === 'R' ? LF : RF);
  const tot = { L: frac('L', () => true), R: frac('R', () => true) };
  const station = res.lost.find(l => l.svc.t === 'vis')?.hit.station ?? '';
  let text = '', why = '';
  const affected = (['L', 'R'] as Side[]).filter(E => tot[E] > 0.02);
  if (affected.length === 1) {
    const E = affected[0], o = opp(E);
    void o;
    const c = frac(E, CEN), up = frac(E, UP), dn = frac(E, DN);
    text = tot[E] > 0.85 ? `${cap(sideWord(E))} monocular blindness` : c > 0.6 && tot[E] < 0.35 ? `${cap(sideWord(E))} central scotoma` : Math.abs(up - dn) > 0.5 ? `${cap(sideWord(E))} ${up > dn ? 'superior' : 'inferior'} altitudinal defect` : `${cap(sideWord(E))} monocular field defect`;
    why = 'Lesion ANTERIOR to the chiasm (retina / optic nerve): only one eye is affected; expect an ipsilateral relative afferent pupillary defect.';
  } else {
    const big: Side = tot.L >= tot.R ? 'L' : 'R', small = opp(big);
    const tS = frac(small, temporal(small)), nS = frac(small, nasal(small));
    const tL = frac('L', temporal('L')), tR = frac('R', temporal('R')), nLf = frac('L', nasal('L')), nRf = frac('R', nasal('R'));
    // right hemifield = temporal R eye + nasal L eye
    const rightHemi = (frac('R', RF) + frac('L', RF)) / 2, leftHemi = (frac('R', LF) + frac('L', LF)) / 2;
    if (tot[big] > 0.7 && tS > 0.15 && nS < 0.1) {
      text = `Junctional scotoma — ${sideWord(big)} eye visual loss + ${sideWord(small)} superotemporal defect`;
      why = 'Lesion at the junction of the optic nerve and chiasm: the ipsilateral nerve plus crossing nasal fibers of the fellow eye (historically attributed to "Wilbrand\'s knee", now debated). Always test the fellow eye\'s temporal field in an optic neuropathy.';
    } else if (tL > 0.3 && tR > 0.3 && nLf < 0.15 && nRf < 0.15) {
      const u = frac('L', p => temporal('L')(p) && UP(p)) + frac('R', p => temporal('R')(p) && UP(p)), d = frac('L', p => temporal('L')(p) && DN(p)) + frac('R', p => temporal('R')(p) && DN(p));
      text = `Bitemporal ${Math.abs(u - d) > 0.5 ? (u > d ? 'superior quadrantanopia (early)' : 'inferior quadrantanopia (early)') : 'hemianopia'}`;
      why = 'Crossing fibers from both nasal hemiretinas are damaged in the body of the chiasm. A pituitary macroadenoma compresses from below — inferior crossing fibers (= SUPERIOR temporal fields) go first; a craniopharyngioma from above tends to affect inferior fields first.';
    } else if (rightHemi > 0.55 && leftHemi > 0.55) {
      const mac = frac('L', CEN) < 0.3 && frac('R', CEN) < 0.3;
      text = `Bilateral homonymous hemianopia — cortical blindness${mac ? ' with sparing of central (macular) vision' : ''}`;
      why = 'Both occipital lobes / radiations (e.g. top-of-the-basilar or bilateral PCA infarction). Pupillary light reflexes are preserved (the afferent limb leaves before the LGN); denial of blindness = Anton syndrome.';
    } else {
      const side: 'right' | 'left' = rightHemi >= leftHemi ? 'right' : 'left';
      const H = side === 'right' ? RF : LF;
      const up = (frac('L', p => H(p) && UP(p)) + frac('R', p => H(p) && UP(p))) / 2, dn = (frac('L', p => H(p) && DN(p)) + frac('R', p => H(p) && DN(p))) / 2;
      const hemi = side === 'right' ? rightHemi : leftHemi;
      const cen = (frac('L', p => H(p) && CEN(p)) + frac('R', p => H(p) && CEN(p))) / 2;
      const quad = up > 0.55 && dn < 0.25 ? 'superior' : dn > 0.55 && up < 0.25 ? 'inferior' : null;
      const onlyCentral = cen > 0.5 && hemi < 0.3;
      const macSpared = !onlyCentral && hemi > 0.5 && cen < 0.25;
      const eyeDiff = Math.abs(frac('L', H) - frac('R', H));
      const congr = eyeDiff < 0.12 ? 'congruous' : 'incongruous';
      text = onlyCentral ? `${cap(side)} homonymous central (paracentral) scotomas` : `${cap(side)} homonymous ${quad ? `${quad} quadrantanopia` : hemi > 0.85 ? 'hemianopia' : 'hemianopic defect'}${macSpared ? ' with macular sparing' : ''} (${congr})`;
      why = `RETROCHIASMAL lesion of the ${side === 'right' ? 'LEFT' : 'RIGHT'} visual pathway (${station}). ` +
        (onlyCentral ? 'The macula is represented at the occipital pole — a pole lesion gives congruous homonymous central scotomas. ' : '') +
        (quad === 'superior' ? 'Upper-field fibers (inferior retina) loop forward through the temporal lobe — Meyer\'s loop: "pie in the sky". ' : quad === 'inferior' ? 'Lower-field fibers run in the parietal optic radiation: "pie on the floor". ' : '') +
        (macSpared ? 'Macular sparing: the occipital pole has dual MCA/PCA supply and a large cortical representation — typical of PCA occlusion. ' : '') +
        (congr === 'incongruous' ? 'Incongruity points anteriorly (optic tract/LGN/anterior radiation) where fibers from corresponding retinal points are not yet aligned; an optic tract lesion also gives a contralateral RAPD.' : 'Congruity increases as you move posteriorly toward the occipital cortex.');
    }
  }
  return [{ id: 'visual-field', category: 'visual', els, text, why }];
}

function summarize(F: Finding[]): string[] { return F.filter(f => !f.minor).map(f => f.text); }
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export { cap };
