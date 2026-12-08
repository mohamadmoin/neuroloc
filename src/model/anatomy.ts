/**
 * Anatomy registry: the elements the lesion engine tests against.
 *  - Fibers: ordered polylines (origin -> target) carrying one function ("service").
 *  - Nuclei / zones: point clouds (ellipsoids in the local brainstem frame, atlas meshes, cortical areas).
 * Each element lists the services lost when it is damaged. All coordinates end up in MNI mm.
 *
 * Brainstem positions follow standard atlas cross-sections (Haines; Blumenfeld; Duvernoy) re-scaled to
 * the neuraxis frame. They are schematic-but-topologically-faithful: relative medial/lateral,
 * dorsal/ventral and rostral/caudal relations are what drive the clinical logic.
 */
import { V3 } from './vec';
import { toWorld, Segment } from './neuraxis';

export type Side = 'L' | 'R';
export const opp = (s: Side): Side => (s === 'L' ? 'R' : 'L');
export const sideSign = (s: Side) => (s === 'R' ? 1 : -1);
export const sideWord = (s: Side) => (s === 'R' ? 'right' : 'left');

export type CranialMotor = 'face-upper' | 'face-lower' | 'jaw' | 'palate-pharynx-larynx' | 'tongue' | 'scm-trapezius';
export type MotorTarget = Segment | CranialMotor;
export type SensPart = Segment | 'V1' | 'V2' | 'V3';
export type Modality = 'pt' | 'dc' | 'all';

export type FnCode =
  // ocular motor (side = the EYE affected unless noted)
  | 'III-SR' | 'III-IR' | 'III-MR' | 'III-IO' | 'III-LPS' | 'III-pupil' | 'IV-SO' | 'VI-LR'
  | 'gaze-h'        // side = direction of conjugate horizontal gaze that is lost
  | 'mlf'           // side = eye that cannot adduct on conjugate gaze (INO named by this side)
  | 'gaze-up' | 'gaze-down' | 'convergence' | 'light-near' | 'lid-retraction'
  | 'fef'           // side = hemisphere damaged (eyes deviate toward it)
  | 'skew-ipsi-hypo' // side = side of lesion; ipsilesional eye lower (lateral medulla)
  | 'skew-ipsi-hyper'
  | 'symp1' | 'symp2' | 'symp3' // Horner by neuron order; side = side of Horner
  | 'symp3-face-sweat'
  // other cranial nerve functions (side = side of the affected organ)
  | 'hearing' | 'vertigo' | 'nystagmus' | 'tinnitus' | 'dysphagia' | 'dysphonia' | 'palate' | 'gag-afferent'
  | 'hiccups' | 'taste-ant' | 'taste-post' | 'lacrimation' | 'hyperacusis' | 'corneal-afferent'
  | 'jaw-weak' | 'smell' | 'nausea' | 'autonomic-resp'
  // cerebral
  | 'aphasia-fluency' | 'aphasia-comprehension' | 'aphasia-repetition' | 'aphasia-naming'
  | 'apraxia-speech' | 'alexia' | 'agraphia' | 'acalculia' | 'finger-agnosia' | 'lr-confusion'
  | 'neglect' | 'anosognosia' | 'apraxia-ideomotor' | 'apraxia-constructional' | 'apraxia-dressing'
  | 'prosopagnosia' | 'achromatopsia' | 'akinetopsia' | 'optic-ataxia' | 'simultanagnosia' | 'oculomotor-apraxia'
  | 'memory-verbal' | 'memory-visual' | 'abulia' | 'disinhibition' | 'executive' | 'incontinence-frontal'
  | 'aprosodia-expressive' | 'aprosodia-receptive' | 'auditory-cortex' | 'arousal' | 'cortical-sensory'
  | 'hemiballism' | 'parkinsonism' | 'chorea-dystonia' | 'tremor-rubral' | 'palatal-tremor' | 'pain-central'
  | 'grasp-reflex' | 'alien-hand' | 'reading-transfer' | 'visual-input-left-angular'
  // spinal autonomic
  | 'bladder-umn' | 'bladder-lmn' | 'bowel' | 'sexual' | 'resp-diaphragm' | 'autonomic-dysreflexia-risk';

export type Service =
  | { t: 'umn'; body: Side; part: MotorTarget; from: Side; minor?: boolean }
  | { t: 'lmn'; body: Side; part: MotorTarget }
  | { t: 'sens'; body: Side; part: SensPart; mod: Modality }
  | { t: 'coord'; body: Side; part: 'arm' | 'leg' | 'limbs' | 'gait' | 'speech' }
  | { t: 'vis'; eye: Side; az: number; el: number; stage?: 'nerve' | 'post' }
  | { t: 'fn'; code: FnCode; side?: Side; weight?: number };

export type SystemId =
  | 'cst' | 'cbt' | 'dcml' | 'stt' | 'trig' | 'tc' | 'visual' | 'pupil' | 'symp' | 'mlf' | 'gaze'
  | 'cn3' | 'cn4' | 'cn5' | 'cn6' | 'cn7' | 'cn8' | 'cn9-10' | 'cn11' | 'cn12' | 'cerebellar' | 'scb'
  | 'auditory' | 'vestibular' | 'bg' | 'thalamus' | 'cortex' | 'language' | 'callosal' | 'root' | 'lmn' | 'autonomic' | 'misc';

export interface Fiber {
  kind: 'fiber';
  id: string;
  system: SystemId;
  name: string;
  side: Side;            // side of the neuraxis where the cell body lies
  pts: V3[];
  svc: Service[];
  draw?: boolean;        // representative fiber to render
  /** index ranges naming the stations along the fiber (for explanations): [startIdx, label] */
  stations?: [number, string][];
  /** sample index from which a supratentorial arterial territory may apply (earlier points are extracerebral) */
  terrFrom?: number;
}

export interface Zone {
  kind: 'zone';
  id: string;
  system: SystemId;
  name: string;
  side: Side | 'M';
  pts: V3[];             // sample points
  svc: Service[];
  /** fraction of points that must be hit for the zone to count as damaged */
  threshold: number;
  /** alternatively damaged when at least this many sample points are hit (large cortical areas) */
  minCount?: number;
  render?: { type: 'ellipsoid'; center: V3; radii: V3; axisS?: number } | { type: 'mesh'; mesh: string } | { type: 'none' };
  color?: string;
  info?: string;
}

export type Element = Fiber | Zone;

// ------------------------------------------------------------------ brainstem nuclei (local frame)
export interface NucleusDef {
  id: string;           // without side suffix
  name: string;
  s: [number, number];  // rostro-caudal extent
  x: number; y: number; // right-side center (mirrored for left)
  rx: number; ry: number;
  color: string;
  system: SystemId;
  /** services for the RIGHT-sided copy; mirrored automatically */
  svc: (side: Side) => Service[];
  midline?: boolean;
  threshold?: number;
  info: string;
}

const segs = (a: Segment, b: Segment, all: readonly Segment[]) => all.slice(all.indexOf(a), all.indexOf(b) + 1);

export const BRAINSTEM_NUCLEI = (SEG: readonly Segment[]): NucleusDef[] => [
  // ---------------- midbrain
  { id: 'cn3-nuc', name: 'Oculomotor nuclear complex (CN III)', s: [2.5, 10], x: 1.7, y: 3.6, rx: 1.4, ry: 1.5, color: '#f6c445', system: 'cn3', threshold: 0.2,
    svc: s => [{ t: 'fn', code: 'III-MR', side: s }, { t: 'fn', code: 'III-IR', side: s }, { t: 'fn', code: 'III-IO', side: s },
      // superior rectus subnucleus projects to the CONTRALATERAL superior rectus; central caudal nucleus (levator) is unpaired midline -> bilateral ptosis
      { t: 'fn', code: 'III-SR', side: s === 'L' ? 'R' : 'L' }, { t: 'fn', code: 'III-LPS', side: 'L' }, { t: 'fn', code: 'III-LPS', side: 'R' }],
    info: 'Paired subnuclei: MR, IR, IO ipsilateral; SR subnucleus innervates the CONTRALATERAL SR; the single central caudal subnucleus supplies BOTH levators. A nuclear III lesion therefore gives ipsilateral III palsy + contralateral SR weakness + bilateral ptosis.' },
  { id: 'ew', name: 'Edinger–Westphal nucleus (preganglionic parasympathetic)', s: [2, 7.5], x: 0.7, y: 2.4, rx: 0.6, ry: 0.8, color: '#ffd966', system: 'pupil', threshold: 0.3,
    svc: s => [{ t: 'fn', code: 'III-pupil', side: s }], info: 'Pupillary constriction & accommodation; output travels in CN III to the ciliary ganglion.' },
  { id: 'rimlf', name: 'Rostral interstitial nucleus of the MLF (riMLF) & interstitial nucleus of Cajal', s: [-4, 1.5], x: 2.6, y: 4.6, rx: 1.3, ry: 1.3, color: '#b4e7ff', system: 'gaze', threshold: 0.3,
    svc: () => [{ t: 'fn', code: 'gaze-down', weight: 0.5 }, { t: 'fn', code: 'gaze-up', weight: 0.5 }],
    info: 'Vertical saccade generator (riMLF) and vertical gaze-holding (INC). Bilateral lesions give vertical gaze palsy, often down-gaze first.' },
  { id: 'pc', name: 'Posterior commissure & pretectum', s: [-3.5, 1], x: 0, y: -3.2, rx: 4.5, ry: 1.3, midline: true, color: '#9ad0f5', system: 'gaze', threshold: 0.25,
    svc: () => [{ t: 'fn', code: 'gaze-up' }, { t: 'fn', code: 'light-near' }, { t: 'fn', code: 'convergence' }, { t: 'fn', code: 'lid-retraction' }],
    info: 'Dorsal midbrain (Parinaud): up-gaze palsy, light-near dissociation, convergence-retraction nystagmus, eyelid retraction (Collier sign).' },
  { id: 'rn', name: 'Red nucleus (+ dentatorubrothalamic fibers)', s: [4, 13], x: 4.3, y: 11.8, rx: 2.6, ry: 2.6, color: '#e06666', system: 'cerebellar', threshold: 0.25,
    svc: s => [{ t: 'fn', code: 'tremor-rubral', side: s === 'L' ? 'R' : 'L' }],
    info: 'Crossed cerebellar output (after the SCP decussation) passes through/around the red nucleus: lesions give CONTRALATERAL ataxia and "rubral" (Holmes) tremor.' },
  { id: 'sn', name: 'Substantia nigra', s: [1, 16], x: 8, y: 15, rx: 3.6, ry: 1.4, color: '#444', system: 'bg', threshold: 0.4,
    svc: s => [{ t: 'fn', code: 'parkinsonism', side: s === 'L' ? 'R' : 'L', weight: 0.5 }], info: 'Dopaminergic pars compacta; unilateral destruction gives contralateral parkinsonism.' },
  { id: 'sc', name: 'Superior colliculus', s: [0.5, 9], x: 3.8, y: -4.6, rx: 3, ry: 1.8, color: '#86c5da', system: 'gaze', threshold: 0.6,
    svc: () => [], info: 'Saccade map / orienting; involved in dorsal midbrain syndromes.' },
  { id: 'ic', name: 'Inferior colliculus', s: [10.5, 17], x: 4.4, y: -4.6, rx: 3, ry: 1.9, color: '#a4c2f4', system: 'auditory', threshold: 0.6,
    svc: () => [], info: 'Auditory relay (bilateral input; unilateral lesions rarely cause hearing loss).' },
  { id: 'cn4-nuc', name: 'Trochlear nucleus (CN IV)', s: [12, 16.5], x: 1.6, y: 3.2, rx: 1.0, ry: 1.0, color: '#f9cb9c', system: 'cn4', threshold: 0.3,
    svc: s => [{ t: 'fn', code: 'IV-SO', side: s === 'L' ? 'R' : 'L' }],
    info: 'Fascicles cross dorsally in the superior medullary velum: a nuclear/fascicular lesion weakens the CONTRALATERAL superior oblique.' },
  { id: 'cn5-mes', name: 'Mesencephalic trigeminal nucleus', s: [2, 26], x: 4.6, y: 0.2, rx: 0.6, ry: 0.6, color: '#c9a0dc', system: 'cn5', threshold: 0.8, svc: () => [], info: 'Jaw proprioception (jaw jerk afferent).' },
  // ---------------- pons
  { id: 'lc', name: 'Locus coeruleus', s: [17, 29], x: 3.9, y: 1.4, rx: 1.0, ry: 0.8, color: '#5b7aa6', system: 'misc', threshold: 0.9, svc: () => [], info: 'Noradrenergic arousal nucleus.' },
  { id: 'cn5-motor', name: 'Trigeminal motor nucleus', s: [29, 33.5], x: 5.6, y: 4.5, rx: 1.3, ry: 1.5, color: '#b4a7d6', system: 'cn5', threshold: 0.3,
    svc: s => [{ t: 'lmn', body: s, part: 'jaw' }], info: 'Muscles of mastication; jaw deviates TOWARD the weak side on opening.' },
  { id: 'cn5-pr', name: 'Principal (chief) sensory nucleus of V', s: [29, 34.5], x: 8.3, y: 4.0, rx: 1.5, ry: 1.8, color: '#d5a6f5', system: 'trig', threshold: 0.3,
    svc: s => [{ t: 'sens', body: s, part: 'V1', mod: 'dc' }, { t: 'sens', body: s, part: 'V2', mod: 'dc' }, { t: 'sens', body: s, part: 'V3', mod: 'dc' }],
    info: 'Discriminative touch of the ipsilateral face.' },
  { id: 'pprf', name: 'Paramedian pontine reticular formation (PPRF)', s: [34, 43], x: 2.2, y: 4.8, rx: 1.4, ry: 1.6, color: '#7ce0c3', system: 'gaze', threshold: 0.3,
    svc: s => [{ t: 'fn', code: 'gaze-h', side: s }], info: 'Horizontal saccade generator: drives the ipsilateral abducens nucleus -> ipsilateral conjugate gaze.' },
  { id: 'cn6-nuc', name: 'Abducens nucleus (CN VI) — motoneurons + internuclear neurons', s: [40.8, 43.6], x: 2.4, y: 1.3, rx: 1.0, ry: 0.95, color: '#ff9966', system: 'cn6', threshold: 0.3,
    svc: s => [{ t: 'fn', code: 'gaze-h', side: s }],
    info: 'Contains LR motoneurons AND internuclear neurons whose axons cross and ascend in the contralateral MLF to the medial rectus subnucleus — so a nuclear VI lesion causes an ipsilateral horizontal GAZE palsy, not just LR weakness.' },
  { id: 'cn7-upper', name: 'Facial motor nucleus — upper-face (dorsal) cell group', s: [42.5, 46], x: 6.2, y: 7.0, rx: 1.2, ry: 0.9, color: '#f4a261', system: 'cn7', threshold: 0.3,
    svc: s => [{ t: 'lmn', body: s, part: 'face-upper' }], info: 'Receives BILATERAL corticobulbar input — why the forehead is spared in UMN facial palsy.' },
  { id: 'cn7-lower', name: 'Facial motor nucleus — lower-face (ventral) cell group', s: [42.5, 46], x: 6.5, y: 9.0, rx: 1.2, ry: 0.9, color: '#e76f51', system: 'cn7', threshold: 0.3,
    svc: s => [{ t: 'lmn', body: s, part: 'face-lower' }], info: 'Receives predominantly CONTRALATERAL corticobulbar input.' },
  { id: 'sup-olive', name: 'Superior olivary complex / trapezoid body', s: [40, 47.5], x: 7.6, y: 10.6, rx: 1.3, ry: 1.2, color: '#a4c2f4', system: 'auditory', threshold: 0.7,
    svc: () => [], info: 'First binaural station — the reason central auditory lesions rarely cause unilateral deafness.' },
  { id: 'vest', name: 'Vestibular nuclei', s: [40, 61], x: 6.2, y: 1.6, rx: 2.8, ry: 1.5, color: '#93c47d', system: 'vestibular', threshold: 0.25,
    svc: s => [{ t: 'fn', code: 'vertigo', side: s }, { t: 'fn', code: 'nystagmus', side: s }, { t: 'fn', code: 'nausea', side: s }, { t: 'fn', code: 'skew-ipsi-hypo', side: s, weight: 0.5 }],
    info: 'Lesions cause vertigo, nausea/vomiting, nystagmus, lateropulsion toward the lesion; with otolith pathway involvement, skew deviation.' },
  { id: 'cochlear', name: 'Cochlear nuclei (dorsal & ventral)', s: [47, 53], x: 10.4, y: 3.2, rx: 1.4, ry: 1.8, color: '#6fa8dc', system: 'auditory', threshold: 0.3,
    svc: s => [{ t: 'fn', code: 'hearing', side: s }], info: 'Only brainstem site where a unilateral lesion causes ipsilateral sensorineural deafness (besides the nerve) — as in AICA infarction.' },
  { id: 'pontine-nuc', name: 'Pontine nuclei (corticopontocerebellar relay)', s: [20, 47], x: 5.5, y: 18.5, rx: 4.5, ry: 4.5, color: '#c27ba0', system: 'cerebellar', threshold: 0.25,
    svc: s => [{ t: 'coord', body: s === 'L' ? 'R' : 'L', part: 'limbs' }],
    info: 'Project ACROSS the midline into the contralateral middle cerebellar peduncle. A basis pontis lesion therefore gives ataxia on the SAME side as the hemiparesis (ataxic hemiparesis, dysarthria–clumsy hand).' },
  // ---------------- medulla
  { id: 'cn12-nuc', name: 'Hypoglossal nucleus (CN XII)', s: [52, 69], x: 1.05, y: 1.8, rx: 0.9, ry: 1.0, color: '#ffe599', system: 'cn12', threshold: 0.25,
    svc: s => [{ t: 'lmn', body: s, part: 'tongue' }], info: 'Tongue deviates TOWARD the side of a nuclear/nerve lesion (unopposed contralateral genioglossus), with atrophy and fasciculations.' },
  { id: 'dmn-x', name: 'Dorsal motor nucleus of the vagus', s: [52, 69], x: 2.4, y: 1.2, rx: 0.8, ry: 0.8, color: '#d9ead3', system: 'cn9-10', threshold: 0.4, svc: () => [], info: 'Parasympathetic preganglionic output to thoracoabdominal viscera.' },
  { id: 'nts', name: 'Nucleus of the solitary tract', s: [50, 69], x: 3.9, y: 1.8, rx: 1.0, ry: 1.0, color: '#b6d7a8', system: 'cn9-10', threshold: 0.3,
    svc: s => [{ t: 'fn', code: 'taste-ant', side: s, weight: 0.5 }, { t: 'fn', code: 'taste-post', side: s, weight: 0.5 }], info: 'Taste and visceral afferents (VII, IX, X).' },
  { id: 'n-ambiguus', name: 'Nucleus ambiguus (IX, X branchiomotor)', s: [50, 66], x: 5.6, y: 7.0, rx: 0.8, ry: 0.8, color: '#f1c232', system: 'cn9-10', threshold: 0.25,
    svc: s => [{ t: 'lmn', body: s, part: 'palate-pharynx-larynx' }, { t: 'fn', code: 'dysphagia', side: s }, { t: 'fn', code: 'dysphonia', side: s }, { t: 'fn', code: 'palate', side: s }, { t: 'fn', code: 'hiccups', side: s, weight: 0.5 }],
    info: 'Ipsilateral palatal, pharyngeal and laryngeal weakness: dysphagia, hoarseness, uvula deviates AWAY from the lesion, reduced gag (efferent).' },
  { id: 'olive', name: 'Inferior olivary nucleus', s: [50, 64], x: 5.6, y: 10.6, rx: 2.4, ry: 2.6, color: '#d5a6bd', system: 'cerebellar', threshold: 0.4,
    svc: s => [{ t: 'fn', code: 'palatal-tremor', side: s, weight: 0.3 }], info: 'Climbing fibers to the contralateral cerebellum; part of the Guillain–Mollaret triangle (hypertrophic olivary degeneration -> palatal tremor, delayed).' },
  { id: 'gracilis', name: 'Nucleus gracilis', s: [59, 75], x: 1.6, y: -2.0, rx: 1.0, ry: 1.0, color: '#8e7cc3', system: 'dcml', threshold: 0.3, svc: () => [], info: 'Second-order DCML neurons for the leg and lower trunk.' },
  { id: 'cuneatus', name: 'Nucleus cuneatus', s: [57, 75], x: 4.0, y: -1.6, rx: 1.1, ry: 1.1, color: '#8e7cc3', system: 'dcml', threshold: 0.3, svc: () => [], info: 'Second-order DCML neurons for the arm and upper trunk.' },
  { id: 'area-postrema', name: 'Area postrema', s: [63, 67], x: 0, y: -0.2, rx: 1.4, ry: 0.6, midline: true, color: '#e6b8af', system: 'misc', threshold: 0.4,
    svc: () => [{ t: 'fn', code: 'nausea' }, { t: 'fn', code: 'hiccups' }], info: 'Chemoreceptor trigger zone — area postrema syndrome (intractable hiccups, nausea, vomiting) is a core NMOSD presentation.' },
  { id: 'resp-center', name: 'Medullary respiratory network (pre-Bötzinger / ventral respiratory group)', s: [53, 68], x: 5.2, y: 8.2, rx: 1.5, ry: 1.2, color: '#cfe2f3', system: 'misc', threshold: 0.5,
    svc: s => [{ t: 'fn', code: 'autonomic-resp', side: s, weight: 0.5 }], info: 'Bilateral lesions impair automatic breathing (Ondine curse).' },
  // spinal accessory nucleus in upper cervical anterior horn (handled in cord) — listed here for completeness
  ...(SEG.length ? [] : []),
];

/** sample points inside an ellipsoid in the local brainstem frame. */
export function ellipsoidSamples(sRange: [number, number], x: number, y: number, rx: number, ry: number, n = 3): V3[] {
  const pts: V3[] = [];
  const [s0, s1] = sRange;
  const rs = (s1 - s0) / 2, sc = (s0 + s1) / 2;
  const ns = Math.max(2, Math.ceil(rs / 0.8));
  for (let i = -ns; i <= ns; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
    const u = i / ns, v = j / n, w = k / n;
    if (u * u + v * v + w * w <= 1.0001) pts.push(toWorld(sc + u * rs, x + v * rx, y + w * ry));
  }
  return pts;
}

export function nucleusZones(SEG: readonly Segment[]): Zone[] {
  const out: Zone[] = [];
  for (const d of BRAINSTEM_NUCLEI(SEG)) {
    const sides: (Side | 'M')[] = d.midline ? ['M'] : ['L', 'R'];
    for (const sd of sides) {
      const sgn = sd === 'L' ? -1 : 1;
      const x = d.midline ? 0 : d.x * sgn;
      const sc = (d.s[0] + d.s[1]) / 2;
      out.push({
        kind: 'zone', id: d.midline ? d.id : `${d.id}-${sd}`, system: d.system,
        name: d.midline ? d.name : `${d.name} — ${sd === 'L' ? 'left' : 'right'}`,
        side: sd, pts: ellipsoidSamples(d.s, x, d.y, d.rx, d.ry), svc: d.svc(sd === 'M' ? 'R' : sd),
        threshold: d.threshold ?? 0.3, color: d.color, info: d.info,
        render: { type: 'ellipsoid', center: toWorld(sc, x, d.y), radii: [d.rx, d.ry, (d.s[1] - d.s[0]) / 2], axisS: sc },
      });
    }
  }
  return out;
}

export { segs };
