/**
 * Builds every fiber of the model as an ordered polyline in MNI space.
 * The anatomical decision points that drive localization are explicit here:
 *  - CST decussates at the cervicomedullary junction; corticobulbar input is bilateral except lower face (& mostly XII)
 *  - DCML ascends ipsilaterally, crosses as internal arcuate fibers in the caudal medulla
 *  - STT crosses in the anterior white commissure within ~1-2 segments of entry
 *  - trigeminal pain fibers descend ipsilaterally (spinal tract of V) to C2, then cross
 *  - visual: nasal hemiretina fibers cross in the chiasm; Meyer loop carries the upper field
 *  - MLF links the abducens internuclear neurons to the contralateral medial rectus subnucleus
 *  - sympathetic: uncrossed 3-neuron chain hypothalamus -> IML (C8-T2) -> SCG -> ICA -> eye
 */
import { V3, catmull, lerp, add, sub, scale, norm } from './vec';
import { toWorld, SEGMENTS, Segment, SEG_RANGE, segMid, cordDims, foramenS, CORD_TOP } from './neuraxis';
import { Fiber, Side, sideSign, opp, Service, MotorTarget, SensPart } from './anatomy';
import { CortexData, pickSomatotopic, homunculusTarget, buildV1Map, v1Target, V1Map } from './cortex';

const L = (s: number, x: number, y: number) => toWorld(s, x, y);

// Atlas landmarks (right side; MNI). From AAL3 centroids unless noted.
export const LM = {
  VPL: [17.7, -21.3, 6.4] as V3,
  VPM: [12.6, -20.5, 3.0] as V3,          // medial to VPL (not in AAL3; schematic)
  VL: [13.4, -12.2, 7.9] as V3,
  LGN: [22.3, -24.8, -4.6] as V3,
  MGN: [15.6, -24.9, -4.6] as V3,
  hypothal: [4.5, -6, -11] as V3,
  dentate: [14, -57, -34] as V3,
  STN: [11.5, -13, -4.5] as V3,
  globe: [32, 58, -38] as V3,
  chiasm: [0, 3, -13] as V3,
  trigGanglion: [24, -12, -38] as V3,
  cavSinus: [14.5, 2, -27] as V3,
  sof: [17, 28, -31] as V3,
  iac: [22, -33, -45] as V3,
  jugFor: [27, -40, -63] as V3,
  hypoCanal: [19, -38, -71] as V3,
  splenium: [0, -38, 12] as V3,
};
export const mir = (p: V3, s: Side): V3 => [s === 'R' ? p[0] : -p[0], p[1], p[2]];

/** catmull through local brainstem control points (s,x,y) then map to world */
function bs(ctrl: [number, number, number][], step = 0.8): V3[] {
  return catmull(ctrl as V3[], step).map(([s, x, y]) => L(s, x, y));
}
function world(ctrl: V3[], step = 1): V3[] { return catmull(ctrl, step); }
function join(...parts: V3[][]): V3[] {
  const out: V3[] = [];
  for (const p of parts) for (const q of p) {
    const last = out[out.length - 1];
    if (!last || Math.hypot(q[0] - last[0], q[1] - last[1], q[2] - last[2]) > 0.05) out.push(q);
  }
  return out;
}
/** path inside the cord: f(s) -> [x,y] local, from sA to sB (either direction) */
function cord(sA: number, sB: number, f: (s: number, W: number, H: number) => [number, number], step = 2): V3[] {
  const out: V3[] = [];
  const n = Math.max(2, Math.ceil(Math.abs(sB - sA) / step));
  for (let i = 0; i <= n; i++) {
    const s = sA + ((sB - sA) * i) / n;
    const { W, H } = cordDims(s);
    const [x, y] = f(s, W, H);
    out.push(L(s, x, y));
  }
  return out;
}
const segLen = (g: Segment) => SEG_RANGE[g][1] - SEG_RANGE[g][0];
const segFrac = (g: Segment) => SEGMENTS.indexOf(g) / (SEGMENTS.length - 1); // 0 cervical .. 1 coccygeal

/** which body region a spinal segment mainly serves (for somatotopic placement) */
export function segRegion(g: Segment): 'neck' | 'arm' | 'trunk' | 'leg' | 'sacral' {
  const i = SEGMENTS.indexOf(g);
  if (i <= 3) return 'neck';
  if (i <= 8) return 'arm';      // C5–T1
  if (i <= 20) return 'trunk';   // T2–L1
  if (i <= 26) return 'leg';     // L2–S2
  return 'sacral';
}
const legness = (g: Segment) => ({ neck: 0, arm: 0.1, trunk: 0.45, leg: 0.85, sacral: 1 })[segRegion(g)];

export const SENS_SEGS = SEGMENTS.filter(g => g !== 'C1' && g !== 'Co') as Segment[];
export const MOTOR_SEGS = SEGMENTS.filter(g => g !== 'Co') as Segment[];

export interface BuildContext { cortex: CortexData; v1: Record<Side, V1Map> }

// ------------------------------------------------------------------ descending motor
function cstFiber(ctx: BuildContext, H: Side, target: Segment, draw: boolean): Fiber {
  const sg = sideSign(H);
  const h = homunculusTarget(target);
  const ctxV = pickSomatotopic(ctx.cortex[H], 'M1', h);
  const reg = segRegion(target);
  const icY = reg === 'neck' ? -9 : reg === 'arm' ? -11 : reg === 'trunk' ? -13.5 : -16;
  const icX = 17.5 + 0.28 * -icY;
  const crusX = reg === 'neck' ? 8.6 : reg === 'arm' ? 9.4 : reg === 'trunk' ? 10.4 : 11.4;
  const cr: V3 = [sg * (Math.abs(ctxV[0]) * 0.45 + 23 * 0.55), ctxV[1] * 0.45 + icY * 0.55, ctxV[2] * 0.4 + 30 * 0.6];
  const top = world([lerp(ctxV, cr, 0.08), cr, [sg * icX, icY, 10], [sg * (icX - 0.5), icY - 2.5, 1], [sg * (crusX + 4.5), -14, -7.5], L(4, sg * crusX, 19.4)], 1);
  const lam = segFrac(target); // lateral CST lamination: cervical medial -> sacral lateral (classic teaching; debated)
  const stem = bs([[4, sg * crusX, 19.4], [8, sg * (crusX - 0.3), 19.3], [13, sg * (crusX - 1.6), 17.8],
    [20, sg * (crusX * 0.55 + 1), 17.8], [27, sg * (4.4 + (crusX - 8) * 0.5), 18], [35, sg * (4.8 + (crusX - 8) * 0.4), 17.6],
    [42, sg * (4.4 + (crusX - 8) * 0.25), 16.2], [48, sg * 3.6, 14.2], [54, sg * 3.0, 13.6], [60, sg * 2.7, 12.6], [66, sg * 2.3, 9.8],
    [70, sg * 1.6, 7.2], [72.3, 0, 4.4], [74.2, -sg * 3.0, 1.0]]);
  const sEnd = segMid(target);
  const desc = cord(76, sEnd - 1, (s, W, Hh) => [-sg * (0.56 + 0.2 * lam) * W, (-0.1 - 0.12 * lam) * Hh]);
  const { W, H: Hh } = cordDims(sEnd);
  const horn = [L(sEnd, -sg * 0.5 * W, 0.25 * Hh), L(sEnd, -sg * 0.45 * W, 0.42 * Hh)];
  const pts = join(top, stem, desc, horn);
  const i1 = top.length, i2 = i1 + stem.length;
  return {
    kind: 'fiber', id: `cst-${H}-${target}`, system: 'cst', name: `Corticospinal fiber (${H === 'L' ? 'left' : 'right'} hemisphere → ${opp(H) === 'L' ? 'left' : 'right'} ${target})`,
    side: H, pts, draw, svc: [{ t: 'umn', body: opp(H), part: target, from: H }],
    stations: [[0, 'primary motor cortex'], [Math.floor(i1 * 0.35), 'corona radiata'], [Math.floor(i1 * 0.7), 'posterior limb of internal capsule'],
      [i1 + Math.floor(stem.length * 0.08), 'cerebral peduncle (middle 3/5)'], [i1 + Math.floor(stem.length * 0.45), 'basis pontis'],
      [i1 + Math.floor(stem.length * 0.75), 'medullary pyramid'], [i1 + Math.floor(stem.length * 0.93), 'pyramidal decussation'],
      [i2, 'lateral corticospinal tract (contralateral)'], [pts.length - 2, `anterior horn ${target}`]],
  };
}

interface CbtTarget { part: MotorTarget; s: number; x: number; y: number; contraOnly?: boolean; ipsiMinor?: boolean; name: string }
const CBT_TARGETS: CbtTarget[] = [
  { part: 'face-upper', s: 44, x: 6.2, y: 7.0, name: 'upper facial motor neurons' },
  { part: 'face-lower', s: 44, x: 6.5, y: 9.0, contraOnly: true, name: 'lower facial motor neurons' },
  { part: 'jaw', s: 31, x: 5.6, y: 4.5, name: 'trigeminal motor nucleus' },
  { part: 'palate-pharynx-larynx', s: 58, x: 5.6, y: 7, name: 'nucleus ambiguus' },
  { part: 'tongue', s: 60, x: 1.05, y: 1.8, ipsiMinor: true, name: 'hypoglossal nucleus' },
];

function cbtFiber(ctx: BuildContext, H: Side, T: CbtTarget, targetSide: Side, draw: boolean): Fiber {
  const sg = sideSign(H), tg = sideSign(targetSide);
  const ctxV = pickSomatotopic(ctx.cortex[H], 'M1', homunculusTarget(T.part));
  const cr: V3 = [sg * (Math.abs(ctxV[0]) * 0.4 + 22 * 0.6), ctxV[1] * 0.5 + 0, ctxV[2] * 0.4 + 26 * 0.6];
  const top = world([lerp(ctxV, cr, 0.08), cr, [sg * 16.5, -3, 8], [sg * 16, -8, 0], [sg * 10.5, -14, -8], L(4, sg * 7.4, 19.2)], 1);
  const ctrl: [number, number, number][] = [[4, sg * 7.4, 19.2], [8, sg * 6.6, 19], [16, sg * 5.5, 17.5]];
  const sT = T.s;
  // travel in the medial basis until near the target level, then leave dorsally to the nucleus
  if (sT > 24) ctrl.push([Math.min(sT - 5, 40), sg * 3.5, 17]);
  if (sT > 46) ctrl.push([sT - 4, sg * 2.6, 13.5]);
  const crossing = H !== targetSide;
  if (crossing) ctrl.push([sT - 1.2, 0, Math.min(T.y + 1, 8)]);
  else ctrl.push([sT - 1.2, sg * (T.x + 1.2), T.y + 1.5]);
  ctrl.push([sT, tg * T.x, T.y]);
  const stem = bs(ctrl);
  const minor = T.ipsiMinor && !crossing;
  return {
    kind: 'fiber', id: `cbt-${H}-${T.part}-${targetSide}`, system: 'cbt',
    name: `Corticobulbar fiber (${H === 'L' ? 'left' : 'right'} hemisphere → ${targetSide === 'L' ? 'left' : 'right'} ${T.name})`,
    side: H, pts: join(top, stem), draw, svc: [{ t: 'umn', body: targetSide, part: T.part, from: H, minor }],
    stations: [[0, 'motor cortex (face area)'], [Math.floor(top.length * 0.6), 'genu of internal capsule'], [top.length + 2, 'medial cerebral peduncle'], [top.length + stem.length - 2, T.name]],
  };
}

// ------------------------------------------------------------------ ascending sensory
function drgEntry(g: Segment, B: Side): V3[] {
  const sg = sideSign(B);
  const sF = foramenS(g), sM = segMid(g);
  const { W, H } = cordDims(sM);
  return join(
    world([L(sF, sg * 26, -2), L(sF, sg * 16, -1.5)], 1.5),          // spinal nerve -> DRG
    world([L(sF, sg * 16, -1.5), L((sF + sM) / 2, sg * 9.5, -3), L(sM + 1, sg * 0.75 * W, -0.85 * H), L(sM, sg * 0.62 * W, -0.78 * H)], 1.2), // dorsal root (descends in cauda equina for low segments)
  );
}

const thalamicRelay = (B: Side, part: SensPart | Segment) => {
  const C = opp(B), sc = sideSign(C);
  const face = part === 'V1' || part === 'V2' || part === 'V3';
  const base = face ? LM.VPM : LM.VPL;
  const lg = face ? 0 : legness(part as Segment);
  return mir([base[0] + (face ? 0 : lg * 2.5 - 1), base[1] - lg * 1.5, base[2] + lg * 1.2], C).map((v, i) => i === 0 ? sc * Math.abs(v) : v) as V3;
};

/** medial lemniscus & STT brainstem course as local control points for the CONTRALATERAL side sign `c` */
function mlCourse(c: number, lg: number): [number, number, number][] {
  return [[62.5, 0, 5.2], [59, c * 1.3, 5 + 5.5 * lg], [53, c * 1.6, 6 + 4.5 * lg], [48, c * (2 + 4 * lg), 10], [43, c * (2 + 6 * lg), 10.6],
    [32, c * (2.6 + 6.4 * lg), 10.2], [24, c * (4.6 + 6 * lg), 8.4], [16, c * (7.6 + 3 * lg), 7.4], [8, c * (9.4 + 2 * lg), 6.2], [0, c * (10.6 + 1.6 * lg), 5], [-6, c * (12 + 1.4 * lg), 4]];
}
function sttCourse(c: number): [number, number, number][] {
  return [[CORD_TOP, c * 4.6, 2.4], [66, c * 6.6, 5.2], [57, c * 7.7, 6.8], [49, c * 9.2, 7.6], [43, c * 10.5, 8.6], [32, c * 10.9, 8.6], [22, c * 10.6, 6.6],
    [13, c * 10.9, 4.6], [4, c * 11.6, 3.4], [-6, c * 12.6, 3]];
}

function dcmlFiber(g: Segment, B: Side, draw: boolean): Fiber {
  const sg = sideSign(B), c = -sg;
  const i = SEGMENTS.indexOf(g);
  const gracile = i >= SEGMENTS.indexOf('T7');
  const lgn = legness(g);
  // lamination: fibers added laterally as you ascend -> sacral most medial in gracilis
  const xf = gracile ? 0.1 + 0.2 * (1 - (i - 14) / 16) : 0.32 + 0.24 * (1 - i / 13);
  const entry = drgEntry(g, B);
  const col = cord(segMid(g), CORD_TOP + 1, (s, W, H) => [sg * xf * W, -0.62 * H]);
  const nuc = gracile ? [66.5, sg * 1.6, -2] : [64.5, sg * 4.0, -1.6];
  const med = bs([[CORD_TOP + 1, sg * (gracile ? 1.6 : 3.6), -2.6], nuc as [number, number, number], [63.6, sg * 2.6, 2.2], ...mlCourse(c, lgn)]);
  const thal = world([L(-6, c * (12 + 1.4 * lgn), 4), thalamicRelay(B, g)], 1);
  const pts = join(entry, col, med, thal);
  const a = entry.length, b = a + col.length;
  return {
    kind: 'fiber', id: `dcml-${B}-${g}`, system: 'dcml', name: `Dorsal column–medial lemniscus fiber (${B === 'L' ? 'left' : 'right'} ${g})`,
    side: B, pts, draw, svc: [{ t: 'sens', body: B, part: g, mod: 'dc' }],
    stations: [[0, `dorsal root ganglion ${g}`], [a, gracile ? 'fasciculus gracilis (ipsilateral)' : 'fasciculus cuneatus (ipsilateral)'],
      [b + 2, gracile ? 'nucleus gracilis' : 'nucleus cuneatus'], [b + 8, 'internal arcuate fibers / sensory decussation'],
      [b + Math.floor(med.length * 0.45), 'medial lemniscus (contralateral)'], [pts.length - 2, 'VPL thalamus']],
  };
}

function sttFiber(g: Segment, B: Side, draw: boolean): Fiber {
  const sg = sideSign(B), c = -sg;
  const i = SEGMENTS.indexOf(g);
  const lam = i / (SEGMENTS.length - 1); // sacral lateral/dorsal, cervical medial/ventral
  const sM = segMid(g), L1 = segLen(g);
  const { W, H } = cordDims(sM);
  const entry = drgEntry(g, B);
  const cross = [L(sM, sg * 0.36 * W, -0.42 * H), L(sM - 0.35 * L1, sg * 0.15 * W, 0.12 * H), L(sM - 0.7 * L1, 0, 0.22 * H), L(sM - 1.0 * L1, c * 0.35 * W, 0.35 * H)];
  const ax = (W2: number, H2: number): [number, number] => [c * (0.62 + 0.26 * lam) * W2, (0.52 - 0.32 * lam) * H2];
  const asc = cord(sM - 1.3 * L1, CORD_TOP, (s, W2, H2) => ax(W2, H2));
  const stem = bs(sttCourse(c));
  const thal = world([L(-6, c * 12.6, 3), thalamicRelay(B, g)], 1);
  const pts = join(entry, world(cross, 0.8), asc, stem, thal);
  const a = entry.length;
  return {
    kind: 'fiber', id: `stt-${B}-${g}`, system: 'stt', name: `Spinothalamic fiber (${B === 'L' ? 'left' : 'right'} ${g})`,
    side: B, pts, draw, svc: [{ t: 'sens', body: B, part: g, mod: 'pt' }],
    stations: [[0, `dorsal root ganglion ${g}`], [a, 'dorsal horn (2nd-order neuron)'], [a + 3, 'anterior white commissure (crossing)'],
      [a + 6, 'contralateral anterolateral system'], [a + cross.length + asc.length + 4, 'lateral medulla'], [pts.length - 2, 'VPL thalamus']],
  };
}

const FACE_START: Record<'V1' | 'V2' | 'V3', V3> = { V1: [22, 88, 22], V2: [38, 70, -56], V3: [48, 40, -86] };
function trigPeripheral(div: 'V1' | 'V2' | 'V3', B: Side): V3[] {
  const s = sideSign(B);
  const m = (p: V3) => mir(p, B);
  if (div === 'V1') return world([m(FACE_START.V1), m([24, 84, -24]), m([28, 60, -30]), m(LM.sof), m([16, 12, -29]), m([16.5, 2, -29]), m(LM.trigGanglion)], 1); // through SOF & lateral wall of cavernous sinus
  if (div === 'V2') return world([m(FACE_START.V2), m([30, 30, -46]), m([22, 12, -40]), m([16.5, 4, -31]), m(LM.trigGanglion)], 1);   // foramen rotundum; lower lateral wall of cavernous sinus
  void s;
  return world([m(FACE_START.V3), m([34, 0, -66]), m([24, -4, -50]), m(LM.trigGanglion)], 1);                                     // foramen ovale (NOT in cavernous sinus)
}

function trigFibers(B: Side, draw: boolean): Fiber[] {
  const sg = sideSign(B), c = -sg;
  const out: Fiber[] = [];
  for (const div of ['V1', 'V2', 'V3'] as const) {
    const dy = div === 'V1' ? 1.1 : div === 'V2' ? 0 : -1.1; // inverted face in the spinal tract (V1 ventral)
    const periph = trigPeripheral(div, B);
    const root = world([mir(LM.trigGanglion, B), L(31, sg * 15, 11), L(31.5, sg * 11, 7)], 1);
    // pain/temperature: spinal tract of V down to ~C2, then cross to the ventral trigeminothalamic tract
    const tract = bs([[31.5, sg * 11, 7], [35, sg * 9.4, 5 + dy * 0.5], [43, sg * 9.7, 4.8 + dy], [49, sg * 9.1, 4.6 + dy], [57, sg * 8.2, 4.2 + dy], [64, sg * 7.1, 2.4 + dy * 0.6],
      [70, sg * 6.1, 0.6 + dy * 0.4], [78, sg * 4.6, -1.8 + dy * 0.3], [86, sg * 3.2, -2.2], [86.8, sg * 1.4, 0.2], [86, 0, 1.6], [84, c * 2.5, 2.8],
      [CORD_TOP, c * 3.6, 3.6], [64, c * 4.2, 6.2], [57, c * 4.4, 8.6], [49, c * 4.6, 10], [43, c * 6.2, 9.6], [32, c * 6.6, 9.4], [22, c * 7.4, 7.6], [13, c * 8.4, 6.2], [4, c * 9.4, 4.8], [-6, c * 10.4, 4.2]]);
    const thal = world([L(-6, c * 10.4, 4.2), thalamicRelay(B, div)], 1);
    const ptsP = join(periph, root, tract, thal);
    out.push({
      kind: 'fiber', id: `trig-pt-${B}-${div}`, system: 'trig', name: `Trigeminal pain/temperature fiber (${B === 'L' ? 'left' : 'right'} ${div})`, side: B, pts: ptsP, draw, terrFrom: periph.length + root.length,
      svc: [{ t: 'sens', body: B, part: div, mod: 'pt' }, ...(div === 'V1' ? [{ t: 'fn' as const, code: 'corneal-afferent' as const, side: B }] : [])],
      stations: [[0, `${div} branch`], [periph.length - 1, 'trigeminal (Gasserian) ganglion'], [periph.length + root.length - 1, 'trigeminal root (mid-pons)'],
        [periph.length + root.length + 8, 'spinal tract & nucleus of V (ipsilateral)'], [periph.length + root.length + Math.floor(tract.length * 0.55), 'crossing → ventral trigeminothalamic tract'], [ptsP.length - 2, 'VPM thalamus']],
    });
    // discriminative touch: principal sensory nucleus -> crosses -> VPM
    const touch = bs([[31.5, sg * 11, 7], [31.8, sg * 8.3, 4], [31, sg * 4, 6.5], [30.5, 0, 8.4], [30, c * 2.4, 9.8], [22, c * 5.4, 8.2], [13, c * 8.8, 6.6], [4, c * 9.8, 5.6], [-6, c * 10.4, 4.6]]);
    const ptsT = join(periph, root, touch, world([L(-6, c * 10, 4.4), thalamicRelay(B, div)], 1));
    out.push({
      kind: 'fiber', id: `trig-dc-${B}-${div}`, system: 'trig', name: `Trigeminal touch fiber (${B === 'L' ? 'left' : 'right'} ${div})`, side: B, pts: ptsT, draw: false, terrFrom: periph.length + root.length,
      svc: [{ t: 'sens', body: B, part: div, mod: 'dc' }],
      stations: [[0, `${div} branch`], [periph.length - 1, 'trigeminal ganglion'], [periph.length + root.length + 1, 'principal sensory nucleus of V'], [ptsT.length - 2, 'VPM thalamus']],
    });
  }
  return out;
}

function thalamocortical(ctx: BuildContext, H: Side, part: SensPart | Segment, draw: boolean): Fiber {
  const B = opp(H), sg = sideSign(H);
  const start = thalamicRelay(B, part);
  const v = pickSomatotopic(ctx.cortex[H], 'S1', homunculusTarget(part));
  const cr: V3 = [sg * (Math.abs(v[0]) * 0.45 + 25 * 0.55), v[1] * 0.45 - 22 * 0.55, v[2] * 0.4 + 30 * 0.6];
  const pts = world([start, [sg * 22, -21, 8], [sg * 24, -22, 16], cr, lerp(v, cr, 0.08)], 1);
  return {
    kind: 'fiber', id: `tc-${H}-${part}`, system: 'tc', name: `Thalamocortical sensory fiber (${H === 'L' ? 'left' : 'right'} VPL/VPM → S1, ${part})`, side: H, pts, draw,
    svc: [{ t: 'sens', body: B, part, mod: 'all' }],
    stations: [[0, part.startsWith('V') ? 'VPM thalamus' : 'VPL thalamus'], [3, 'posterior limb of internal capsule'], [Math.floor(pts.length * 0.6), 'corona radiata'], [pts.length - 1, 'primary somatosensory cortex']],
  };
}

// ------------------------------------------------------------------ visual system
export interface VisualFieldPoint { az: number; el: number; ecc: number; polar: number }
export function visualFieldGrid(eye: Side): VisualFieldPoint[] {
  const pts: VisualFieldPoint[] = [];
  const eccs = [1.5, 4, 8, 13, 19, 26, 34, 43, 53, 64, 76, 88];
  for (const e of eccs) {
    const nAng = e < 5 ? 12 : 24;
    for (let k = 0; k < nAng; k++) {
      const polar = (360 * (k + 0.5)) / nAng - 180;
      const pr = (polar * Math.PI) / 180;
      const az = e * Math.cos(pr), el = e * Math.sin(pr);
      // monocular field limits: temporal ~90, nasal ~60, superior ~55, inferior ~70
      const temporal = eye === 'R' ? az > 0 : az < 0;
      const hLim = temporal ? 90 : 60;
      const vLim = el > 0 ? 55 : 70;
      if ((az / hLim) ** 2 + (el / vLim) ** 2 > 1) continue;
      pts.push({ az, el, ecc: e, polar });
    }
  }
  return pts;
}

function visualFiber(ctx: BuildContext, E: Side, p: VisualFieldPoint, draw: boolean): Fiber {
  const se = sideSign(E);
  const D: Side = p.az >= 0 ? 'L' : 'R'; // right hemifield -> left hemisphere
  const sd = sideSign(D);
  const crosses = D !== E;              // nasal hemiretina crosses
  const g = mir(LM.globe, E);
  const azr = (p.az * Math.PI) / 180, elr = (p.el * Math.PI) / 180;
  const dir: V3 = [Math.sin(azr) * Math.cos(elr), Math.cos(azr) * Math.cos(elr), Math.sin(elr)];
  const retina = sub(g, scale(dir, 11.5));
  const upperField = p.el > 0; // -> inferior retina
  const vz = Math.max(-1, Math.min(1, p.el / 30));
  const hx = Math.max(-1, Math.min(1, Math.abs(p.az) / 30));
  // nerve: temporal fibers lateral, nasal medial; inferior retina inferior
  const nOff = (k: number): V3 => [se * (crosses ? -0.8 : 0.8) * hx * k, 0, -vz * 0.9 * k];
  const nerve = world([retina, add(mir([30, 47, -38.5], E), [0, 0, -vz * 0.6]), add(mir([24, 40, -36], E), nOff(1)), add(mir([14, 27, -29], E), nOff(1)), add(mir([9, 18, -23], E), nOff(0.9)), add(mir([4.5, 9, -16], E), nOff(0.8))], 1);
  // chiasm: crossing fibers traverse the center (inferior crossing fibers lie inferiorly/anteriorly; Wilbrand knee is debated & omitted)
  const chi: V3[] = crosses
    ? world([add(mir([4.5, 9, -16], E), nOff(0.8)), [0, 4 + (upperField ? 1.2 : -0.6), -13.2 - vz * 1.2], add(mir([5, -1, -12.5], D), [0, 0, -vz * 0.5])], 0.8)
    : world([add(mir([4.5, 9, -16], E), nOff(0.8)), add(mir([6, 3, -13], E), [0, 0, -vz * 0.6]), add(mir([7, -1, -12.5], D), [0, 0, -vz * 0.5])], 0.8);
  // optic tract -> LGN (incongruous fiber mixing: fibers from the two eyes are not yet aligned)
  const lgnP = add(mir(LM.LGN, D), [0, 0, upperField ? -1.2 : 1.2]);
  const tract = world([chi[chi.length - 1], add(mir([12, -8, -11], D), [(crosses ? 1.4 : -1.4) * sd, 0, -vz * 0.4]), add(mir([18, -17, -9], D), [(crosses ? 0.9 : -0.9) * sd, 0, -vz * 0.4]), lgnP], 1);
  // optic radiation: upper field through Meyer loop (temporal), lower field through parietal white matter
  const t = (p.el / Math.max(p.ecc, 1e-6)); // sin(polar): +1 upper vertical meridian
  const up: V3[] = [mir([30, -14, -11], D), mir([36, -12, -10], D), mir([39, -30, -5], D), mir([35, -55, 1], D), mir([24, -74, 0], D)];
  const lo: V3[] = [mir([27, -30, 4], D), mir([30, -34, 9], D), mir([31, -48, 12], D), mir([29, -62, 11], D), mir([20, -78, 10], D)];
  const mid: V3[] = [mir([28, -26, -1], D), mir([34, -28, 2], D), mir([36, -44, 5], D), mir([31, -60, 5], D), mir([22, -77, 5], D)];
  const w = Math.max(-1, Math.min(1, t));
  const blend = (i: number): V3 => (w >= 0 ? lerp(mid[i], up[i], w) : lerp(mid[i], lo[i], -w));
  const target = v1Target(ctx.v1[D], p.ecc, p.polar);
  // macular fibers run in the lateral radiation and reach the pole from laterally (watershed MCA/PCA supply)
  const mac = Math.max(0, Math.min(1, (8 - p.ecc) / 5));
  const late = (q: V3, r: V3) => lerp(q, r, mac);
  const rad = world([lgnP, blend(0), blend(1), blend(2), late(blend(3), mir([38, -66, 6], D)), late(blend(4), mir([27, -90, 4], D)), lerp(late(blend(4), mir([27, -90, 4], D)), target, 0.7), target], 1);
  const pts = join(nerve, chi, tract, rad);
  const a = nerve.length, b = a + chi.length, c = b + tract.length;
  return {
    kind: 'fiber', id: `vis-${E}-${p.az.toFixed(1)}_${p.el.toFixed(1)}`, system: 'visual',
    name: `Visual fiber (${E === 'L' ? 'left' : 'right'} eye, field ${p.az > 0 ? 'right' : 'left'} ${p.el > 0 ? 'upper' : 'lower'})`,
    side: E, pts, draw, svc: [{ t: 'vis', eye: E, az: p.az, el: p.el }], terrFrom: b,
    stations: [[0, crosses ? 'nasal retina' : 'temporal retina'], [3, 'optic nerve'], [a, crosses ? 'optic chiasm (crossing)' : 'optic chiasm (lateral, uncrossed)'],
      [b, 'optic tract'], [c - 2, 'lateral geniculate nucleus'], [c + Math.floor(rad.length * 0.3), upperField ? "Meyer's loop (temporal lobe)" : 'optic radiation (parietal)'],
      [pts.length - 1, upperField ? 'calcarine cortex, lower bank (lingual)' : 'calcarine cortex, upper bank (cuneus)']],
  };
}

// ------------------------------------------------------------------ ocular motor & autonomic
function ocularFibers(S: Side): Fiber[] {
  const sg = sideSign(S);
  const m = (p: V3) => mir(p, S);
  const out: Fiber[] = [];
  const iii_all: Service[] = (['III-SR', 'III-IR', 'III-MR', 'III-IO', 'III-LPS'] as const).map(code => ({ t: 'fn', code, side: S }));
  // CN III fascicle through the tegmentum, red nucleus, medial SN & crus
  const fasc = bs([[6.5, sg * 1.9, 4.6], [7, sg * 3, 8], [7.6, sg * 3.9, 11.6], [8.2, sg * 4.6, 15.2], [8.8, sg * 3.6, 18.6]]);
  out.push({ kind: 'fiber', id: `cn3-fasc-${S}`, system: 'cn3', terrFrom: 1e9, name: `Oculomotor fascicle (${S === 'L' ? 'left' : 'right'})`, side: S, pts: fasc, draw: true,
    svc: [...iii_all, { t: 'fn', code: 'III-pupil', side: S }], stations: [[0, 'CN III nucleus'], [3, 'through red nucleus'], [6, 'medial cerebral peduncle'], [fasc.length - 1, 'interpeduncular fossa (exit)']] });
  // peripheral CN III: core (somatic) and superficial pupillomotor fibers (dorsomedial periphery of the nerve)
  const exit = L(8.8, sg * 3.6, 18.6);
  const course = (o: V3): V3[] => world([exit, add(m([6, -10, -14.5]), o), add(m([10, -4, -19.5]), o), add(m([15, 1, -24.5]), o), add(m([16.2, 14, -28]), o), add(m(LM.sof), o), m([24, 40, -34])], 1);
  out.push({ kind: 'fiber', id: `cn3-nerve-${S}`, system: 'cn3', terrFrom: 1e9, name: `Oculomotor nerve — somatic core (${S === 'L' ? 'left' : 'right'})`, side: S, pts: course([0, 0, 0]), draw: true, svc: iii_all,
    stations: [[0, 'interpeduncular cistern'], [8, 'between PCA and SCA, alongside PComm'], [18, 'cavernous sinus (lateral wall)'], [30, 'superior orbital fissure']] });
  out.push({ kind: 'fiber', id: `cn3-pupil-${S}`, system: 'cn3', terrFrom: 1e9, name: `Oculomotor nerve — superficial pupillomotor fibers (${S === 'L' ? 'left' : 'right'})`, side: S, pts: course([-sg * 1.1, 0.4, 1.1]), draw: false,
    svc: [{ t: 'fn', code: 'III-pupil', side: S }], stations: [[0, 'superficial (dorsomedial) parasympathetic fibers'], [20, 'cavernous sinus'], [30, 'ciliary ganglion']] });

  // CN IV: nucleus -> dorsal decussation -> contralateral exit -> around the midbrain -> cavernous sinus -> SOF
  const o = -sg, mo = (p: V3) => mir(p, opp(S));
  const iv = join(bs([[14, sg * 1.6, 3.2], [16, sg * 3, 0.6], [18.6, sg * 3.1, -3.6], [20.3, sg * 0.9, -5.7], [20.6, o * 0.9, -5.7], [21.2, o * 3, -6.1]]),
    world([L(21.2, o * 3, -6.1), L(19, o * 9, -6), mo([14, -30, -19]), mo([16, -14, -22]), mo([17.2, 2, -26]), mo(LM.sof), mo([26, 46, -30])], 1));
  out.push({ kind: 'fiber', id: `cn4-${S}`, system: 'cn4', terrFrom: 1e9, name: `Trochlear fascicle/nerve (from ${S === 'L' ? 'left' : 'right'} nucleus → ${opp(S) === 'L' ? 'left' : 'right'} superior oblique)`, side: S, pts: iv, draw: true,
    svc: [{ t: 'fn', code: 'IV-SO', side: opp(S) }], stations: [[0, 'trochlear nucleus'], [6, 'dorsal decussation (superior medullary velum)'], [12, 'exits dorsally — the only CN to do so'], [Math.floor(iv.length * 0.55), 'around the cerebral peduncle'], [Math.floor(iv.length * 0.8), 'cavernous sinus lateral wall']] });

  // CN VI: fascicle through the pontine tegmentum & basis (near CST) -> long subarachnoid course up the clivus
  const vi_f = bs([[42.2, sg * 2.6, 1.9], [44, sg * 3.4, 8], [46, sg * 4, 14], [48.6, sg * 4.4, 18.6]]);
  out.push({ kind: 'fiber', id: `cn6-fasc-${S}`, system: 'cn6', terrFrom: 1e9, name: `Abducens fascicle (${S === 'L' ? 'left' : 'right'})`, side: S, pts: vi_f, draw: true,
    svc: [{ t: 'fn', code: 'VI-LR', side: S }], stations: [[0, 'abducens nucleus'], [6, 'medial lemniscus region'], [10, 'basis pontis (near CST)'], [vi_f.length - 1, 'pontomedullary junction (exit)']] });
  const vi_n = world([L(48.6, sg * 4.4, 18.6), L(47, sg * 5, 23.5), L(42, sg * 6, 29.5), L(35, sg * 8.5, 32), m([12.5, -7, -31.5]), m([14, 0, -27.5]), m([15.2, 14, -29]), m(LM.sof), m([40, 52, -38])], 1);
  out.push({ kind: 'fiber', id: `cn6-nerve-${S}`, system: 'cn6', terrFrom: 1e9, name: `Abducens nerve (${S === 'L' ? 'left' : 'right'})`, side: S, pts: vi_n, draw: true,
    svc: [{ t: 'fn', code: 'VI-LR', side: S }], stations: [[0, 'prepontine cistern'], [10, 'clivus — vulnerable to raised ICP (false-localizing)'], [20, "Dorello's canal / petrous apex"], [30, 'cavernous sinus (free, beside the ICA)'], [45, 'superior orbital fissure']] });

  // MLF: from the CONTRALATERAL abducens internuclear neurons, crossing at once, ascending to this side's MR subnucleus
  const mlf = bs([[42, -sg * 2.4, 1.3], [41.6, 0, 2.3], [40, sg * 1.6, 2.3], [32, sg * 1.6, 2.2], [24, sg * 1.8, 2.8], [16, sg * 2, 4.2], [10, sg * 2.2, 5.0], [7, sg * 1.7, 3.8]]);
  out.push({ kind: 'fiber', id: `mlf-${S}`, system: 'mlf', name: `Medial longitudinal fasciculus (${S === 'L' ? 'left' : 'right'})`, side: S, pts: mlf, draw: true,
    svc: [{ t: 'fn', code: 'mlf', side: S }], stations: [[0, `${opp(S) === 'L' ? 'left' : 'right'} abducens internuclear neurons`], [2, 'cross the midline'], [6, `${S === 'L' ? 'left' : 'right'} MLF (ascending)`], [mlf.length - 1, `${S === 'L' ? 'left' : 'right'} medial rectus subnucleus`]] });

  // FEF -> contralateral PPRF (frontopontine saccade command)
  return out;
}

function fefFiber(ctx: BuildContext, H: Side): Fiber {
  const sg = sideSign(H);
  // FEF vertex: posterior middle frontal gyrus
  const hemi = ctx.cortex[H];
  let best = 0, bd = Infinity;
  for (let i = 0; i < hemi.n; i++) {
    const x = hemi.pos[3 * i], y = hemi.pos[3 * i + 1], z = hemi.pos[3 * i + 2];
    const d = (Math.abs(x) - 32) ** 2 + (y + 2) ** 2 + (z - 50) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  const v: V3 = [hemi.pos[3 * best], hemi.pos[3 * best + 1], hemi.pos[3 * best + 2]];
  const pts = join(world([v, [sg * 24, 2, 30], [sg * 16, 3, 10], [sg * 14, -3, 1], [sg * 10.5, -10, -10], L(4, sg * 6, 17.5)], 1),
    bs([[4, sg * 6, 17.5], [16, sg * 4.5, 16], [30, sg * 2.5, 13], [36, 0, 9], [38, -sg * 2.2, 4.8]]));
  return { kind: 'fiber', id: `fef-${H}`, system: 'gaze', name: `Frontal eye field → contralateral PPRF (${H === 'L' ? 'left' : 'right'})`, side: H, pts, draw: true,
    svc: [{ t: 'fn', code: 'fef', side: H }], stations: [[0, 'frontal eye field'], [10, 'anterior limb/genu of internal capsule'], [pts.length - 8, 'crosses in the pons'], [pts.length - 1, 'contralateral PPRF']] };
}

function sympatheticFibers(S: Side): Fiber[] {
  const sg = sideSign(S);
  const m = (p: V3) => mir(p, S);
  const sT1 = segMid('T1');
  const first = join(world([m(LM.hypothal), m([6, -12, -6]), L(-2, sg * 6.6, 6)], 1),
    bs([[-2, sg * 7.4, 6], [4, sg * 9.2, 5.8], [13, sg * 9.4, 5.0], [22, sg * 9.1, 5], [32, sg * 9.6, 6.6], [43, sg * 9.3, 6.6], [49, sg * 8.6, 6.2], [57, sg * 7.1, 5.6], [66, sg * 6.2, 3.6], [CORD_TOP, sg * 4.2, 0.6]]),
    cord(CORD_TOP + 1, sT1, (s, W, H) => [sg * 0.7 * W, 0.06 * H]), [L(sT1, sg * 0.42 * cordDims(sT1).W, 0)]);
  const sF = foramenS('T1');
  const second = world([L(sT1, sg * 0.42 * cordDims(sT1).W, 0), L(sT1, sg * 0.7 * cordDims(sT1).W, 0.6 * cordDims(sT1).H), L(sF, sg * 12, 2), L(sF, sg * 19, 20),
    L(segMid('C8'), sg * 24, 28), L(150, sg * 24, 31), L(120, sg * 24, 31), L(98, sg * 24, 30)], 1.2);
  const scg = L(98, sg * 24, 30);
  // third order: along the internal carotid artery into the cavernous sinus, then with V1 (nasociliary/long ciliary) to the dilator & Müller muscle
  const third = world([scg, L(80, sg * 25, 33), m([24, -10, -52]), m([20, -6, -42]), m([16, -1, -31]), m([14.5, 4, -27]), m([16, 14, -29]), m(LM.sof), m([29, 52, -37])], 1);
  const sweat = world([scg, L(90, sg * 34, 40), m([42, 10, -70]), m([42, 40, -55])], 1.5);
  return [
    { kind: 'fiber', id: `symp1-${S}`, system: 'symp', terrFrom: 1e9, name: `Central (1st-order) sympathetic pathway (${S === 'L' ? 'left' : 'right'})`, side: S, pts: first, draw: true,
      svc: [{ t: 'fn', code: 'symp1', side: S }], stations: [[0, 'hypothalamus'], [10, 'dorsolateral midbrain/pontine tegmentum'], [Math.floor(first.length * 0.3), 'lateral medulla'], [Math.floor(first.length * 0.6), 'cervical cord lateral funiculus'], [first.length - 1, 'intermediolateral column C8–T2 (ciliospinal center)']] },
    { kind: 'fiber', id: `symp2-${S}`, system: 'symp', terrFrom: 1e9, name: `Preganglionic (2nd-order) sympathetic (${S === 'L' ? 'left' : 'right'})`, side: S, pts: second, draw: true,
      svc: [{ t: 'fn', code: 'symp2', side: S }], stations: [[0, 'IML T1'], [3, 'T1 ventral root'], [6, 'sympathetic chain over the lung apex'], [second.length - 1, 'superior cervical ganglion']] },
    { kind: 'fiber', id: `symp3-${S}`, system: 'symp', terrFrom: 1e9, name: `Postganglionic (3rd-order) sympathetic (${S === 'L' ? 'left' : 'right'})`, side: S, pts: third, draw: true,
      svc: [{ t: 'fn', code: 'symp3', side: S }], stations: [[0, 'superior cervical ganglion'], [10, 'internal carotid artery wall'], [Math.floor(third.length * 0.6), 'cavernous sinus'], [third.length - 1, 'pupil dilator & Müller muscle']] },
    { kind: 'fiber', id: `symp3sw-${S}`, system: 'symp', terrFrom: 1e9, name: `Sudomotor fibers to the face via external carotid (${S === 'L' ? 'left' : 'right'})`, side: S, pts: sweat, draw: false,
      svc: [{ t: 'fn', code: 'symp3-face-sweat', side: S }], stations: [[0, 'superior cervical ganglion'], [sweat.length - 1, 'facial sweat glands (external carotid)']] },
  ];
}

// ------------------------------------------------------------------ other cranial nerves
function cranialNerveFibers(S: Side): Fiber[] {
  const sg = sideSign(S), m = (p: V3) => mir(p, S);
  const out: Fiber[] = [];
  const sw = S === 'L' ? 'left' : 'right';
  // VII: nucleus -> internal genu around VI nucleus -> CPA -> IAC -> geniculate -> facial canal -> stylomastoid foramen
  const fasc = bs([[44.2, sg * 6.4, 8], [43.4, sg * 4, 3.2], [42.4, sg * 1.7, 1.2], [41.2, sg * 2.4, 0.05], [41.8, sg * 3.7, 0.5], [44.4, sg * 6.6, 3.6], [46.4, sg * 9.4, 5.4], [47.8, sg * 12.4, 7.2]]);
  out.push({ kind: 'fiber', id: `cn7-fasc-${S}`, system: 'cn7', terrFrom: 1e9, name: `Facial nerve fascicle (${sw})`, side: S, pts: fasc, draw: true,
    svc: [{ t: 'lmn', body: S, part: 'face-upper' }, { t: 'lmn', body: S, part: 'face-lower' }], stations: [[0, 'facial nucleus'], [3, 'internal genu (around the abducens nucleus — facial colliculus)'], [fasc.length - 1, 'cerebellopontine angle (exit)']] });
  const exit = L(47.8, sg * 12.4, 7.2);
  const canalBase = [exit, m(LM.iac), m([28, -29.5, -44]), m([31, -25.5, -42])];
  const ni = [m(LM.iac), m([28, -29.5, -44]), m([31, -25.5, -42])]; // nervus intermedius & branches (from the IAC)
  const genic = m([31, -25.5, -42]);
  const rest = [m([36, -31, -46]), m([40, -34, -55]), m([42, -32, -64]), m([50, -14, -66]), m([56, 18, -55])];
  const mk = (id: string, name: string, pts: V3[], svc: Service[], draw = false): Fiber => ({ kind: 'fiber', id: `${id}-${S}`, system: 'cn7', terrFrom: 1e9, name: `${name} (${sw})`, side: S, pts, draw, svc,
    stations: [[0, 'cerebellopontine angle'], [6, 'internal auditory canal'], [14, 'geniculate ganglion'], [22, 'facial canal (mastoid segment)'], [pts.length - 1, name]] });
  out.push(mk('cn7-motor', 'Facial nerve — motor to muscles of facial expression', world([...canalBase, ...rest], 1), [{ t: 'lmn', body: S, part: 'face-upper' }, { t: 'lmn', body: S, part: 'face-lower' }], true));
  out.push(mk('cn7-gspn', 'Greater superficial petrosal nerve (lacrimation)', world([...ni, m([27, -14, -40]), m([22, 10, -42])], 1), [{ t: 'fn', code: 'lacrimation', side: S }]));
  out.push(mk('cn7-stapedius', 'Nerve to stapedius', world([...ni, rest[0], m([38, -33, -50])], 1), [{ t: 'fn', code: 'hyperacusis', side: S }]));
  out.push(mk('cn7-chorda', 'Chorda tympani (taste anterior 2/3)', world([...ni, rest[0], rest[1], m([41, -33, -60]), m([38, -10, -64]), m([28, 30, -70])], 1), [{ t: 'fn', code: 'taste-ant', side: S }]));
  void genic;
  // VIII: labyrinth -> IAC -> CPA -> cochlear & vestibular nuclei
  const lab = m([36, -30, -45]);
  out.push({ kind: 'fiber', id: `cn8-coch-${S}`, system: 'cn8', terrFrom: 1e9, name: `Cochlear nerve (${sw})`, side: S, pts: world([lab, m(LM.iac), L(48.5, sg * 12.4, 6.5), L(50, sg * 10.4, 3.2)], 1), draw: true,
    svc: [{ t: 'fn', code: 'hearing', side: S }], stations: [[0, 'cochlea'], [8, 'internal auditory canal'], [16, 'cerebellopontine angle'], [22, 'cochlear nuclei']] });
  out.push({ kind: 'fiber', id: `cn8-vest-${S}`, system: 'cn8', terrFrom: 1e9, name: `Vestibular nerve (${sw})`, side: S, pts: world([add(lab, [0, -2, 1.5]), m([22, -34, -44]), L(47, sg * 12, 5), L(48, sg * 7, 2)], 1), draw: true,
    svc: [{ t: 'fn', code: 'vertigo', side: S }, { t: 'fn', code: 'nystagmus', side: S }], stations: [[0, 'semicircular canals / otoliths'], [8, 'internal auditory canal'], [16, 'cerebellopontine angle'], [22, 'vestibular nuclei']] });
  // IX/X from nucleus ambiguus through the lateral medulla to the post-olivary sulcus -> jugular foramen
  const ix = join(bs([[57, sg * 5.6, 7], [57, sg * 8, 7.3], [57.2, sg * 9.8, 7.6]]), world([L(57.2, sg * 9.8, 7.6), m([18, -40, -62]), m(LM.jugFor), m([28, -32, -90])], 1));
  out.push({ kind: 'fiber', id: `cn9-10-${S}`, system: 'cn9-10', terrFrom: 1e9, name: `Glossopharyngeal & vagus nerves (${sw})`, side: S, pts: ix, draw: true,
    svc: [{ t: 'lmn', body: S, part: 'palate-pharynx-larynx' }, { t: 'fn', code: 'dysphagia', side: S }, { t: 'fn', code: 'dysphonia', side: S }, { t: 'fn', code: 'palate', side: S }, { t: 'fn', code: 'gag-afferent', side: S }, { t: 'fn', code: 'taste-post', side: S }],
    stations: [[0, 'nucleus ambiguus'], [4, 'post-olivary sulcus (exit)'], [Math.floor(ix.length * 0.6), 'jugular foramen'], [ix.length - 1, 'palate, pharynx, larynx']] });
  // XI: spinal accessory nucleus (C1–C5 ventral horn) -> ascends through foramen magnum -> jugular foramen -> SCM/trapezius
  const xi = world([L(segMid('C4'), sg * 0.6 * cordDims(segMid('C4')).W, 0.2), L(segMid('C4'), sg * 8, 0), L(segMid('C1'), sg * 9, 0), L(CORD_TOP - 2, sg * 11, 1), m(LM.jugFor), m([40, -30, -110]), m([60, -50, -150])], 1.2);
  out.push({ kind: 'fiber', id: `cn11-${S}`, system: 'cn11', terrFrom: 1e9, name: `Spinal accessory nerve (${sw})`, side: S, pts: xi, draw: true, svc: [{ t: 'lmn', body: S, part: 'scm-trapezius' }],
    stations: [[0, 'spinal accessory nucleus (C1–C5)'], [8, 'ascends through the foramen magnum'], [Math.floor(xi.length * 0.5), 'jugular foramen'], [xi.length - 1, 'SCM & trapezius']] });
  // XII: nucleus -> fascicle lateral to the medial lemniscus -> pre-olivary sulcus -> hypoglossal canal -> tongue
  const xii = join(bs([[58, sg * 1.2, 2.6], [58, sg * 2.4, 7], [58.5, sg * 3.6, 12], [59, sg * 4.6, 15]]), world([L(59, sg * 4.6, 15), m(LM.hypoCanal), m([20, 0, -78]), m([12, 40, -68])], 1));
  out.push({ kind: 'fiber', id: `cn12-${S}`, system: 'cn12', terrFrom: 1e9, name: `Hypoglossal fascicle & nerve (${sw})`, side: S, pts: xii, draw: true, svc: [{ t: 'lmn', body: S, part: 'tongue' }],
    stations: [[0, 'hypoglossal nucleus'], [5, 'fascicle lateral to the medial lemniscus'], [10, 'exits between pyramid and olive'], [Math.floor(xii.length * 0.5), 'hypoglossal canal'], [xii.length - 1, 'tongue']] });
  return out;
}

// ------------------------------------------------------------------ cerebellar connections
function cerebellarFibers(S: Side): Fiber[] {
  const sg = sideSign(S), m = (p: V3) => mir(p, S), c = -sg;
  const sw = S === 'L' ? 'left' : 'right';
  const vl = mir(LM.VL, opp(S));
  const scp = join(world([m(LM.dentate), m([12, -50, -28]), L(26, sg * 7.6, -1.4)], 1),
    bs([[26, sg * 7.6, -1.4], [20, sg * 5.6, 2.6], [15.4, sg * 2.2, 7.4], [14.2, 0, 8.6], [12.6, c * 2.6, 10], [8.6, c * 4.3, 11.8], [2, c * 5, 9], [-4, c * 6, 7]]),
    world([L(-4, c * 6, 7), [c * 11.5, -17, 0], vl], 1));
  const dec = scp.findIndex(p => Math.abs(p[0]) < 0.3);
  return [
    { kind: 'fiber', id: `scp-${S}`, system: 'cerebellar', name: `Dentatorubrothalamic pathway (${sw} dentate → ${opp(S) === 'L' ? 'left' : 'right'} red nucleus & VL thalamus)`, side: S, pts: scp, draw: true,
      svc: [{ t: 'coord', body: S, part: 'limbs' }], stations: [[0, 'dentate nucleus'], [8, 'superior cerebellar peduncle (uncrossed: ipsilateral ataxia)'], [dec, 'decussation of the SCP (caudal midbrain)'], [dec + 5, 'contralateral red nucleus (crossed: contralateral ataxia)'], [scp.length - 1, 'VL thalamus → motor cortex']] },
    { kind: 'fiber', id: `mcp-${S}`, system: 'cerebellar', name: `Middle cerebellar peduncle (${sw})`, side: S, pts: join(bs([[30, sg * 9.5, 19], [31, sg * 12.5, 17], [32, sg * 15, 13]]), world([L(32, sg * 15, 13), m([22, -46, -34]), m([30, -60, -36])], 1)), draw: true,
      svc: [{ t: 'coord', body: S, part: 'limbs' }], stations: [[0, 'lateral basis pontis'], [4, 'middle cerebellar peduncle'], [12, 'cerebellar hemisphere (ipsilateral limbs)']] },
    { kind: 'fiber', id: `icp-${S}`, system: 'scb', name: `Inferior cerebellar peduncle & dorsal spinocerebellar tract (${sw})`, side: S,
      pts: join(cord(segMid('T6'), CORD_TOP + 1, (s, W, H) => [sg * 0.9 * W, -0.28 * H], 3), bs([[CORD_TOP + 1, sg * 5.6, -0.6], [66, sg * 7.3, -0.4], [57, sg * 9.2, 2.6], [50, sg * 10.6, 1.2]]), world([L(50, sg * 10.6, 1.2), m([12, -50, -42]), m([8, -55, -36])], 1)), draw: true,
      svc: [{ t: 'coord', body: S, part: 'limbs' }, { t: 'coord', body: S, part: 'gait' }], stations: [[0, "dorsal spinocerebellar tract (Clarke's column)"], [30, 'restiform body (ICP)'], [40, 'cerebellum (ipsilateral)']] },
  ];
}

// ------------------------------------------------------------------ language & callosal
function languageFibers(ctx: BuildContext): Fiber[] {
  const out: Fiber[] = [];
  for (const S of ['L', 'R'] as Side[]) {
    const m = (p: V3) => mir(p, S);
    out.push({ kind: 'fiber', id: `arcuate-${S}`, system: 'language', name: `Arcuate fasciculus (${S === 'L' ? 'left' : 'right'})`, side: S,
      pts: world([m([58, -42, 12]), m([46, -46, 24]), m([40, -34, 30]), m([38, -12, 28]), m([42, 6, 20]), m([50, 16, 12])], 1), draw: true,
      svc: S === 'L' ? [{ t: 'fn', code: 'aphasia-repetition', side: 'L' }] : [],
      stations: [[0, "Wernicke's area"], [12, 'deep to the supramarginal gyrus'], [40, "toward Broca's area"]] });
  }
  void ctx;
  out.push({ kind: 'fiber', id: 'callosal-reading', system: 'callosal', name: 'Splenial (callosal) visual fibers: right occipital → left angular gyrus', side: 'R',
    pts: world([[22, -88, 8], [10, -60, 14], LM.splenium, [-12, -50, 22], [-30, -60, 30], [-44, -64, 32]], 1), draw: true,
    svc: [{ t: 'fn', code: 'reading-transfer' }], stations: [[0, 'right visual cortex'], [30, 'splenium of corpus callosum'], [60, 'left angular gyrus']] });
  out.push({ kind: 'fiber', id: 'left-visual-angular', system: 'language', name: 'Left occipital → left angular gyrus', side: 'L',
    pts: world([[-22, -90, 6], [-30, -78, 18], [-44, -64, 32]], 1), draw: false, svc: [{ t: 'fn', code: 'visual-input-left-angular' }], stations: [[0, 'left visual cortex'], [20, 'left angular gyrus']] });
  return out;
}

// ------------------------------------------------------------------ roots (cord <-> foramen)
function rootFibers(g: Segment, S: Side): Fiber[] {
  const sg = sideSign(S);
  const sM = segMid(g), sF = foramenS(g);
  const { W, H } = cordDims(sM);
  const sw = S === 'L' ? 'left' : 'right';
  // in the canal, lower roots descend medially/dorsally (cauda equina), exit laterally at their foramen
  const inCanal = (k: number) => (sF - sM > 20 ? [L(sM + 2, sg * (W + 1.2), k * 0.8 * H), L(Math.min(sM + 15, sF - 6), sg * (W * 0.8 + 2.5), k * 2.2), L(sF - 6, sg * 7.5, k * 1.5)] : []);
  const ventral = world([L(sM, sg * 0.45 * W, 0.45 * H), L(sM, sg * 0.75 * W, 0.86 * H), ...inCanal(1), L(sF, sg * 11, 0.8), L(sF, sg * 17, 0.4), L(sF, sg * 26, -1)], 1);
  const dorsal = world([L(sM, sg * 0.62 * W, -0.78 * H), L(sM + 1, sg * 0.8 * W, -0.9 * H), ...inCanal(-1), L(sF, sg * 11, -1.4), L(sF, sg * 16, -1.5), L(sF, sg * 26, -2)], 1);
  return [
    { kind: 'fiber', id: `vroot-${S}-${g}`, system: 'root', name: `Ventral (motor) root ${g} (${sw})`, side: S, pts: ventral, draw: true, svc: [{ t: 'lmn', body: S, part: g }, ...(['S2', 'S3', 'S4'].includes(g) ? [{ t: 'fn' as const, code: 'bladder-lmn' as const, side: S, weight: 0.34 }] : [])],
      stations: [[0, `anterior horn ${g}`], [2, 'ventral root'], [ventral.length - 4, `intervertebral foramen (${g})`]] },
    { kind: 'fiber', id: `droot-${S}-${g}`, system: 'root', name: `Dorsal (sensory) root ${g} (${sw})`, side: S, pts: dorsal, draw: true, svc: [{ t: 'sens', body: S, part: g, mod: 'all' }],
      stations: [[0, 'dorsal root entry zone'], [2, 'dorsal root'], [dorsal.length - 3, 'dorsal root ganglion']] },
  ];
}

// ------------------------------------------------------------------ bladder / respiration descending control
function autonomicDescending(S: Side): Fiber[] {
  const sg = sideSign(S);
  const bl = join(bs([[22, sg * 5, 6], [43, sg * 6, 7], [57, sg * 6, 6], [CORD_TOP, sg * 4.6, 0.2]]), cord(CORD_TOP + 1, segMid('S3'), (s, W, H) => [sg * 0.72 * W, 0.12 * H], 3));
  const resp = join(bs([[57, sg * 5.2, 8.2], [66, sg * 5, 6.5], [CORD_TOP, sg * 4.4, 2.8]]), cord(CORD_TOP + 1, segMid('C4'), (s, W, H) => [sg * 0.7 * W, 0.5 * H], 2));
  return [
    { kind: 'fiber', id: `bladder-${S}`, system: 'autonomic', name: `Pontine micturition center → sacral cord (${S === 'L' ? 'left' : 'right'} reticulospinal)`, side: S, pts: bl, draw: false,
      svc: [{ t: 'fn', code: 'bladder-umn', side: S }], stations: [[0, 'pontine micturition center'], [20, 'lateral funiculus'], [bl.length - 1, 'sacral parasympathetic nucleus S2–S4']] },
    { kind: 'fiber', id: `resp-${S}`, system: 'autonomic', name: `Bulbospinal respiratory drive → phrenic nucleus (${S === 'L' ? 'left' : 'right'})`, side: S, pts: resp, draw: false,
      svc: [{ t: 'fn', code: 'resp-diaphragm', side: S }], stations: [[0, 'medullary respiratory groups'], [resp.length - 1, 'phrenic nucleus C3–C5']] },
  ];
}

// ------------------------------------------------------------------ build all
export function buildAllFibers(cortex: CortexData): Fiber[] {
  const ctx: BuildContext = { cortex, v1: { L: buildV1Map(cortex.L), R: buildV1Map(cortex.R) } };
  const F: Fiber[] = [];
  const drawSeg = new Set<Segment>(['C5', 'C7', 'T1', 'T6', 'T12', 'L3', 'L5', 'S1', 'S4']);
  for (const H of ['L', 'R'] as Side[]) {
    for (const g of MOTOR_SEGS) F.push(cstFiber(ctx, H, g, drawSeg.has(g)));
    for (const T of CBT_TARGETS) for (const tS of ['L', 'R'] as Side[]) {
      if (T.contraOnly && tS === H) continue;
      F.push(cbtFiber(ctx, H, T, tS, tS !== H));
    }
    for (const part of [...SENS_SEGS, 'V1', 'V2', 'V3'] as (Segment | SensPart)[]) F.push(thalamocortical(ctx, H, part, drawSeg.has(part as Segment) || part === 'V2'));
    F.push(fefFiber(ctx, H));
  }
  for (const B of ['L', 'R'] as Side[]) {
    for (const g of SENS_SEGS) { F.push(dcmlFiber(g, B, drawSeg.has(g))); F.push(sttFiber(g, B, drawSeg.has(g))); }
    F.push(...trigFibers(B, true));
    F.push(...ocularFibers(B));
    F.push(...sympatheticFibers(B));
    F.push(...cranialNerveFibers(B));
    F.push(...cerebellarFibers(B));
    F.push(...autonomicDescending(B));
    for (const g of MOTOR_SEGS) if (g !== 'C1') F.push(...rootFibers(g, B));
  }
  for (const E of ['L', 'R'] as Side[]) {
    const grid = visualFieldGrid(E);
    grid.forEach((p, i) => F.push(visualFiber(ctx, E, p, i % 5 === 0 && p.ecc > 3)));
  }
  F.push(...languageFibers(ctx));
  return F;
}

export { norm };
