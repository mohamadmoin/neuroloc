/**
 * The neuraxis frame: one continuous curved axis from the rostral midbrain (s = 0) down the brainstem
 * and spinal cord to the conus. Every brainstem / cord structure is defined in LOCAL coordinates
 * (s = mm along the axis, x = mm lateral (+ = right, MNI convention), y = mm anterior from the axis),
 * which is how neuroanatomy atlases present cross-sections. `toWorld` converts to MNI space so the
 * procedural brainstem meets the atlas-derived meshes (thalamus, red nucleus, SN, cerebellum).
 *
 * Calibration: red nucleus / SN / locus coeruleus centroids from AAL3, brainstem extents from
 * Harvard-Oxford (see tools/landmarks.py). Axis origin at each level = aqueduct / floor of 4th
 * ventricle / central canal.
 */
import { V2, V3, catmull, interp1, interpSmooth, norm, cross, add, scale } from './vec';

// ---------------------------------------------------------------- axis (MNI y,z by control points)
const AXIS_CTRL: V3[] = [
  // [x, y, z] in MNI mm. Brainstem part
  [0, -30.5, 4], [0, -31, -2], [0, -32, -10], [0, -34, -18], [0, -37, -26], [0, -39, -34],
  [0, -42, -44], [0, -44, -50], [0, -46, -60], [0, -46.5, -68], [0, -46, -76],
  // spinal cord (gentle cervical lordosis, thoracic kyphosis, lumbar lordosis)
  [0, -44.5, -100], [0, -44, -130], [0, -46.5, -170], [0, -51, -220], [0, -56, -280], [0, -57, -330],
  [0, -54, -390], [0, -49, -440], [0, -45, -490], [0, -43, -540], [0, -44, -600], [0, -50, -660], [0, -60, -720], [0, -68, -760],
];

const AXIS_PTS: V3[] = catmull(AXIS_CTRL, 0.5);
const AXIS_S: number[] = [];
{
  let acc = 0;
  for (let i = 0; i < AXIS_PTS.length; i++) {
    if (i > 0) acc += Math.hypot(...(AXIS_PTS[i].map((v, j) => v - AXIS_PTS[i - 1][j]) as V3));
    AXIS_S.push(acc);
  }
}
/** s offset so that s = 0 is at MNI z = -2 (rostral midbrain, superior colliculus level). */
const S0 = (() => { let i = 0; while (AXIS_PTS[i][2] > -2) i++; return AXIS_S[i]; })();
export const S_MIN = -S0;
export const S_MAX = AXIS_S[AXIS_S.length - 1] - S0;

export interface Frame { p: V3; t: V3; a: V3; x: V3 }

export function frameAt(s: number): Frame {
  const ss = s + S0;
  let i = 1;
  while (i < AXIS_S.length - 1 && AXIS_S[i] < ss) i++;
  const s0 = AXIS_S[i - 1], s1 = AXIS_S[i];
  const k = Math.max(0, Math.min(1, (ss - s0) / ((s1 - s0) || 1)));
  const p0 = AXIS_PTS[i - 1], p1 = AXIS_PTS[i];
  const p: V3 = [p0[0] + (p1[0] - p0[0]) * k, p0[1] + (p1[1] - p0[1]) * k, p0[2] + (p1[2] - p0[2]) * k];
  // extrapolate beyond the ends along the end tangent
  const t = norm([p1[0] - p0[0], p1[1] - p0[1], p1[2] - p0[2]]); // points caudally
  const xh: V3 = [1, 0, 0];
  const a = norm(cross(xh, t)); // anterior
  let pp = p;
  if (ss < AXIS_S[0]) pp = add(AXIS_PTS[0], scale(t, ss - AXIS_S[0]));
  if (ss > AXIS_S[AXIS_S.length - 1]) pp = add(AXIS_PTS[AXIS_PTS.length - 1], scale(t, ss - AXIS_S[AXIS_S.length - 1]));
  return { p: pp, t, a, x: xh };
}

/** local (s, x lateral, y anterior) -> MNI world */
export function toWorld(s: number, x: number, y: number): V3 {
  const f = frameAt(s);
  return [f.p[0] + x, f.p[1] + f.a[1] * y, f.p[2] + f.a[2] * y];
}

/** world -> approx local (s, x, y). Nearest axis sample search (used for 2D cross-section picking). */
export function toLocal(w: V3): [number, number, number] {
  let best = 0, bd = Infinity;
  for (let i = 0; i < AXIS_PTS.length; i += 2) {
    const d = (AXIS_PTS[i][1] - w[1]) ** 2 + (AXIS_PTS[i][2] - w[2]) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  const s = AXIS_S[best] - S0;
  const f = frameAt(s);
  const dy = w[1] - f.p[1], dz = w[2] - f.p[2];
  return [s + dy * f.t[1] + dz * f.t[2], w[0], dy * f.a[1] + dz * f.a[2]];
}

// ---------------------------------------------------------------- spinal segments & vertebrae
export const SEGMENTS = [
  'C1', 'C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8',
  'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12',
  'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2', 'S3', 'S4', 'S5', 'Co',
] as const;
export type Segment = typeof SEGMENTS[number];
export const segIndex = (seg: Segment) => SEGMENTS.indexOf(seg);

export const CORD_TOP = 74;          // cervicomedullary junction (pyramidal decussation)
/** [s_start, s_end] of each cord segment. Segment-vertebra relation follows standard teaching:
 *  C8 seg ~ C7 body, T6 seg ~ T4-5, T12 seg ~ T9-10, L segs ~ T11-T12, sacral segs/conus ~ T12-L1, tip L1-L2. */
export const SEG_RANGE: Record<Segment, [number, number]> = (() => {
  const r = {} as Record<Segment, [number, number]>;
  const blocks: [Segment[], number, number][] = [
    [SEGMENTS.slice(0, 8) as unknown as Segment[], 74, 176],
    [SEGMENTS.slice(8, 20) as unknown as Segment[], 176, 401],
    [SEGMENTS.slice(20, 25) as unknown as Segment[], 401, 454],
    [SEGMENTS.slice(25, 31) as unknown as Segment[], 454, 495],
  ];
  for (const [segs, a, b] of blocks) {
    const h = (b - a) / segs.length;
    segs.forEach((sg, i) => { r[sg] = [a + i * h, a + (i + 1) * h]; });
  }
  return r;
})();
export const segMid = (seg: Segment) => (SEG_RANGE[seg][0] + SEG_RANGE[seg][1]) / 2;
export const CONUS_TIP = 495;

export function segmentAt(s: number): Segment | null {
  for (const sg of SEGMENTS) { const [a, b] = SEG_RANGE[sg]; if (s >= a && s < b) return sg; }
  return null;
}

export interface Vertebra { id: string; s0: number; s1: number; region: 'C' | 'T' | 'L' | 'S' | 'Co' }
export const VERTEBRAE: Vertebra[] = (() => {
  const v: Vertebra[] = [];
  const spec: [string, number][] = [
    ['C1', 8], ['C2', 18], ['C3', 15], ['C4', 15], ['C5', 15], ['C6', 15], ['C7', 16],
    ['T1', 20], ['T2', 21], ['T3', 21], ['T4', 22], ['T5', 22], ['T6', 23], ['T7', 23], ['T8', 24], ['T9', 24], ['T10', 25], ['T11', 26], ['T12', 27],
    ['L1', 33], ['L2', 34], ['L3', 35], ['L4', 35], ['L5', 35], ['Sacrum', 100], ['Coccyx', 26],
  ];
  let s = 72;
  for (const [id, h] of spec) {
    const region = id === 'Sacrum' ? 'S' : id === 'Coccyx' ? 'Co' : (id[0] as 'C' | 'T' | 'L');
    v.push({ id, s0: s, s1: s + h, region });
    s += h;
  }
  return v;
})();
export const vertebra = (id: string) => VERTEBRAE.find(v => v.id === id)!;

/** s-coordinate of the intervertebral foramen through which a root exits.
 *  C1-C7 exit ABOVE their vertebra; C8 between C7 and T1; T1 and below exit BELOW their vertebra. */
export function foramenS(seg: Segment): number {
  const i = segIndex(seg);
  if (i <= 6) return vertebra(seg).s0 + 1.5;
  if (seg === 'C8') return vertebra('T1').s0;
  if (seg[0] === 'T' || seg[0] === 'L') return vertebra(seg).s1;
  const sac = vertebra('Sacrum');
  if (seg === 'Co') return sac.s1 + 8;
  const k = Number(seg.slice(1)); // S1..S5
  return sac.s0 + 14 + (k - 1) * 19;
}

// ---------------------------------------------------------------- cord dimensions
/** half-width W and half-AP H of the cord in mm at axial position s (enlargements C4-T1, L2-S2). */
export function cordDims(s: number): { W: number; H: number } {
  const xs = [74, 90, 118, 150, 176, 200, 300, 401, 425, 445, 462, 480, 495];
  const Ws = [6.0, 5.6, 6.6, 6.9, 5.6, 4.9, 4.6, 4.8, 5.4, 5.6, 4.6, 2.6, 0.9];
  const Hs = [4.4, 4.1, 4.2, 4.3, 4.0, 3.9, 3.8, 3.9, 4.1, 4.2, 3.6, 2.4, 0.9];
  return { W: interpSmooth(xs, Ws, s), H: interpSmooth(xs, Hs, s) };
}

// ---------------------------------------------------------------- brainstem outlines
/** right-half outlines (dorsal midline -> lateral -> ventral midline), local (x, y) mm. */
const BS_SECTIONS: { s: number; label: string; pts: V2[] }[] = [
  { s: -6, label: 'diencephalic junction', pts: [[0, -4], [4, -4.5], [8, -3.5], [11, -1], [13, 3], [14, 8], [14, 13], [13, 17], [11, 20.5], [8, 22], [5, 21], [2.5, 18], [0, 17]] },
  { s: 4, label: 'Rostral midbrain (superior colliculus)', pts: [[0, -6.5], [3.5, -7.6], [7, -6.6], [10, -3.6], [12.5, 0.5], [14, 5], [14.5, 10], [14, 14.5], [12.5, 18.5], [10, 21.5], [7, 22.5], [4.5, 21], [2.5, 18], [0, 17]] },
  { s: 13, label: 'Caudal midbrain (inferior colliculus)', pts: [[0, -6], [4, -7.6], [8, -6], [11, -2.5], [13, 2], [13.5, 7], [13, 12], [11.5, 16.5], [9, 19.5], [6, 20.5], [3.5, 19], [1.5, 17], [0, 16.5]] },
  { s: 22, label: 'Rostral pons', pts: [[0, -1.5], [3, -2.5], [6, -3.8], [8.5, -2.8], [11, 0.5], [13.5, 5], [15, 10], [15, 15], [13.5, 20], [10.5, 23.5], [6, 25.5], [3, 25.6], [0, 25]] },
  { s: 32, label: 'Mid pons (trigeminal level)', pts: [[0, 0.3], [4, 0], [8, 0], [11.5, 2], [14.5, 5.5], [16.5, 10], [16.5, 15], [15, 20], [12, 24], [7.5, 26.5], [3.5, 27], [0, 26.3]] },
  { s: 43, label: 'Caudal pons (facial colliculus)', pts: [[0, 0.2], [2.5, -0.7], [5, 0], [8.5, 0.5], [12, 2.5], [14.5, 6], [15, 10], [14, 15], [11.5, 19.5], [7.5, 22], [3.5, 22.8], [0, 22.3]] },
  { s: 49, label: 'Pontomedullary junction', pts: [[0, 0], [3, -0.3], [6, 0.3], [9, 1.5], [11, 4], [11.5, 8], [10.5, 12], [8, 15], [5, 16.5], [2.5, 16.5], [0, 15.5]] },
  { s: 57, label: 'Rostral (open) medulla', pts: [[0, 0], [3, -0.3], [6, 0], [8.5, 1.5], [10, 4], [10, 7], [9.2, 9.5], [9.6, 12], [8, 14.5], [5.5, 15.5], [3, 16], [1.2, 15.3], [0, 14.5]] },
  { s: 66, label: 'Caudal (closed) medulla', pts: [[0, -3.5], [2, -4.2], [4.5, -3.8], [6.8, -2], [8, 1], [8.3, 4], [7.8, 7], [6.5, 9.5], [4.5, 11.3], [2.5, 12], [1, 11.5], [0, 11]] },
];

/** cord outline at s from cordDims (right half). y: dorsal negative. Slightly flattened dorsally,
 *  anterior median fissure ventrally. */
function cordOutline(s: number): V2[] {
  const { W, H } = cordDims(s);
  return [[0, -H * 0.94], [0.45 * W, -H], [0.8 * W, -0.72 * H], [W, -0.1 * H], [0.96 * W, 0.45 * H], [0.72 * W, 0.86 * H], [0.36 * W, 1.0 * H], [0.1 * W, 0.97 * H], [0, 0.84 * H]];
}

const N_HALF = 40;
function resample(pts: V2[], n = N_HALF): V2[] {
  const L: number[] = [0];
  for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const tot = L[L.length - 1];
  const out: V2[] = [];
  for (let k = 0; k <= n; k++) {
    const d = (k / n) * tot;
    let i = 1;
    while (i < L.length - 1 && L[i] < d) i++;
    const t = (d - L[i - 1]) / ((L[i] - L[i - 1]) || 1);
    out.push([pts[i - 1][0] + (pts[i][0] - pts[i - 1][0]) * t, pts[i - 1][1] + (pts[i][1] - pts[i - 1][1]) * t]);
  }
  // smooth a little (Chaikin-ish averaging, keep endpoints on the midline)
  for (let it = 0; it < 2; it++) for (let k = 1; k < out.length - 1; k++) {
    out[k] = [(out[k - 1][0] + 2 * out[k][0] + out[k + 1][0]) / 4, (out[k - 1][1] + 2 * out[k][1] + out[k + 1][1]) / 4];
  }
  out[0][0] = 0; out[out.length - 1][0] = 0;
  return out;
}

const RESAMPLED = [...BS_SECTIONS.map(b => ({ s: b.s, pts: resample(b.pts) })), { s: CORD_TOP, pts: resample(cordOutline(CORD_TOP)) }];

/** Full closed outline (right half + mirrored left half) at axial position s. */
export function outlineAt(s: number): V2[] {
  let half: V2[];
  if (s >= CORD_TOP) half = resample(cordOutline(s));
  else {
    const xs = RESAMPLED.map(r => r.s);
    half = [];
    for (let k = 0; k <= N_HALF; k++) {
      half.push([
        interpSmooth(xs, RESAMPLED.map(r => r.pts[k][0]), s),
        interpSmooth(xs, RESAMPLED.map(r => r.pts[k][1]), s),
      ]);
    }
  }
  const left = half.slice(1, -1).reverse().map(([x, y]) => [-x, y] as V2);
  return [...half, ...left];
}

export function levelName(s: number): string {
  if (s < 0) return 'Diencephalon / midbrain junction';
  if (s < 9) return 'Rostral midbrain (superior colliculus, CN III)';
  if (s < 18) return 'Caudal midbrain (inferior colliculus, CN IV)';
  if (s < 27) return 'Rostral pons';
  if (s < 37) return 'Mid pons (CN V)';
  if (s < 47) return 'Caudal pons (CN VI, VII)';
  if (s < 52) return 'Pontomedullary junction (CN VI, VII, VIII exit)';
  if (s < 62) return 'Rostral (open) medulla (CN IX, X, XII)';
  if (s < CORD_TOP) return 'Caudal (closed) medulla / decussations';
  const sg = segmentAt(s);
  return sg ? `Spinal cord segment ${sg}` : 'Filum terminale';
}

export const REGION_OF = (s: number): 'midbrain' | 'pons' | 'medulla' | 'cord' | 'diencephalon' =>
  s < -1 ? 'diencephalon' : s < 18 ? 'midbrain' : s < 49 ? 'pons' : s < CORD_TOP ? 'medulla' : 'cord';

/** Build the lofted neuraxis surface (brainstem + cord). Returns flat arrays for a BufferGeometry. */
export function buildNeuraxisMesh(sStart = -6, sEnd = CONUS_TIP, step = 1): { positions: Float32Array; indices: Uint32Array; sCoord: Float32Array } {
  const rings: V3[][] = [];
  const sv: number[] = [];
  const ss: number[] = [];
  for (let s = sStart; s <= sEnd + 1e-6; s += s < CORD_TOP + 4 ? step : step * 3) ss.push(Math.min(s, sEnd));
  for (const s of ss) {
    const ring = outlineAt(s).map(([x, y]) => toWorld(s, x, y));
    rings.push(ring);
    sv.push(s);
  }
  const M = rings[0].length;
  const pos = new Float32Array((rings.length * M + 2) * 3);
  const sc = new Float32Array(rings.length * M + 2);
  rings.forEach((r, i) => r.forEach((p, j) => { pos.set(p, (i * M + j) * 3); sc[i * M + j] = sv[i]; }));
  const idx: number[] = [];
  for (let i = 0; i < rings.length - 1; i++) for (let j = 0; j < M; j++) {
    const a = i * M + j, b = i * M + (j + 1) % M, c = (i + 1) * M + j, d = (i + 1) * M + (j + 1) % M;
    idx.push(a, c, b, b, c, d);
  }
  // caps
  const capTop = rings.length * M, capBot = capTop + 1;
  const c0 = toWorld(sv[0], 0, 6), c1 = toWorld(sv[sv.length - 1], 0, 0);
  pos.set(c0, capTop * 3); pos.set(c1, capBot * 3); sc[capTop] = sv[0]; sc[capBot] = sv[sv.length - 1];
  for (let j = 0; j < M; j++) {
    idx.push(capTop, j, (j + 1) % M);
    const o = (rings.length - 1) * M;
    idx.push(capBot, o + (j + 1) % M, o + j);
  }
  return { positions: pos, indices: new Uint32Array(idx), sCoord: sc };
}

/** Is local point (x,y) inside the neuraxis outline at s? (ray casting) */
export function insideOutline(s: number, x: number, y: number): boolean {
  const poly = outlineAt(s);
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

export { interp1 };
