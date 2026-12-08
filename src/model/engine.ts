/**
 * Lesion engine. A lesion is a union of parts (sphere, local brainstem/cord region, vascular territory,
 * or a selection of elements for "system" diseases). Fibers are interrupted if any sample point is inside;
 * zones are damaged when the hit fraction exceeds their threshold. Result = damaged elements + lost services.
 */
import { V3 } from './vec';
import { Element, Fiber, Zone, Service, Side } from './anatomy';
import { frameAt, outlineAt, CORD_TOP, cordDims, CONUS_TIP } from './neuraxis';
import { CortexData, territoryOf, CorticalTerritory } from './cortex';
import type { Etiology } from '../content/types';

export type Territory = CorticalTerritory | 'LS' | 'AChA' | 'Heubner' | 'thal-geniculate' | 'thal-paramedian' | 'thal-tubero' | 'none';
const TERR_CODES: Territory[] = ['none', 'ACA', 'MCA-sup', 'MCA-inf', 'PCA', 'LS', 'AChA', 'Heubner', 'thal-geniculate', 'thal-paramedian', 'thal-tubero'];

export interface LesionPart {
  shape: 'sphere' | 'local' | 'territory' | 'elements' | 'world';
  center?: V3; radius?: number;
  /** local predicate (s along axis, x lateral (+right), y anterior). Applied only to points inside the neuraxis unless `outside` */
  s0?: number; s1?: number; local?: (s: number, x: number, y: number) => boolean; outside?: boolean;
  territories?: Territory[]; side?: Side;
  elements?: (el: Element) => boolean;
  test?: (p: V3) => boolean;
  /** for sphere/world shapes: ignore points inside the brainstem/cord */
  excludeNeuraxis?: boolean;
  /** for world shapes: only points inside the cerebellum */
  cerebellumOnly?: boolean;
  /** restrict this part to elements of these systems */
  systems?: string[];
}
export interface Lesion { parts: LesionPart[]; etiology?: Etiology; label?: string; irritative?: boolean }

export interface Hit { el: Element; frac: number; atIdx?: number; station?: string }
export interface EvalResult { hits: Hit[]; lost: { svc: Service; hit: Hit }[] }

interface Prepared { el: Element; xyz: Float32Array; loc: Float32Array; inside: Uint8Array; terr: Uint8Array; terrReady?: boolean; bbox: [number, number, number, number, number, number] }

// ------------------------------------------------------------------ world -> local (fast, axis z is monotonic)
const AX: { s: number; y: number; z: number; ty: number; tz: number; ay: number; az: number }[] = [];
for (let s = -40; s <= 800; s += 0.5) { const f = frameAt(s); AX.push({ s, y: f.p[1], z: f.p[2], ty: f.t[1], tz: f.t[2], ay: f.a[1], az: f.a[2] }); }
export function worldToLocal(p: V3): [number, number, number] {
  // binary search on z (decreasing with s), then project
  let lo = 0, hi = AX.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (AX[m].z > p[2]) lo = m; else hi = m; }
  let best = lo, bd = Infinity;
  for (let i = Math.max(0, lo - 30); i < Math.min(AX.length, lo + 30); i++) {
    const a = AX[i];
    const d = Math.abs((p[1] - a.y) * a.ty + (p[2] - a.z) * a.tz);
    if (d < bd) { bd = d; best = i; }
  }
  const a = AX[best];
  const dy = p[1] - a.y, dz = p[2] - a.z;
  return [a.s + dy * a.ty + dz * a.tz, p[0], dy * a.ay + dz * a.az];
}

const OUTLINES = new Map<number, [number, number][]>();
function outlineCached(s: number) {
  const k = Math.round(s * 2) / 2;
  let o = OUTLINES.get(k);
  if (!o) { o = outlineAt(k); OUTLINES.set(k, o); }
  return o;
}
export function insideNeuraxis(s: number, x: number, y: number): boolean {
  if (s < -6 || s > CONUS_TIP + 2) return false;
  if (s >= CORD_TOP) { const { W, H } = cordDims(s); return (x / (W + 0.3)) ** 2 + (y / (H + 0.3)) ** 2 <= 1; }
  const poly = outlineCached(s);
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i], [xj, yj] = poly[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}

// ------------------------------------------------------------------ territory atlas (nearest-vertex + deep rules)
class VertexHash {
  cell = 6; map = new Map<number, number[]>();
  constructor(public pos: Float32Array[], public terr: Uint8Array[]) {
    pos.forEach((P, h) => { for (let i = 0; i < P.length / 3; i++) { const k = this.key(P[3 * i], P[3 * i + 1], P[3 * i + 2]); (this.map.get(k) ?? this.map.set(k, []).get(k)!).push(h * 1e6 + i); } });
  }
  key(x: number, y: number, z: number) { return (Math.floor(x / this.cell) + 100) * 1e6 + (Math.floor(y / this.cell) + 100) * 1e3 + (Math.floor(z / this.cell) + 100); }
  nrm: (Float32Array | undefined)[] = [];
  nearest(p: V3, maxR = 18): { d: number; terr: number; out: boolean } {
    let bd = Infinity, bt = 0, bh = -1, bv = -1;
    const lateral = Math.abs(p[0]) > 14; // deep white matter: supplied from the convexity lateral/above it
    const R = Math.ceil(maxR / this.cell);
    const cx = Math.floor(p[0] / this.cell), cy = Math.floor(p[1] / this.cell), cz = Math.floor(p[2] / this.cell);
    for (let r = 0; r <= R; r++) {
      for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) for (let k = -r; k <= r; k++) {
        if (Math.max(Math.abs(i), Math.abs(j), Math.abs(k)) !== r) continue; // shell only
        const arr = this.map.get((cx + i + 100) * 1e6 + (cy + j + 100) * 1e3 + (cz + k + 100));
        if (!arr) continue;
        for (const code of arr) {
          const h = Math.floor(code / 1e6), v = code % 1e6, P = this.pos[h];
          if (lateral && Math.abs(P[3 * v]) < Math.abs(p[0]) - 2) continue;
          const d = (P[3 * v] - p[0]) ** 2 + (P[3 * v + 1] - p[1]) ** 2 + (P[3 * v + 2] - p[2]) ** 2;
          if (d < bd) { bd = d; bt = this.terr[h][v]; bh = h; bv = v; }
        }
      }
      if (bd <= (r * this.cell) ** 2) break;
    }
    let out = false;
    const N = bh >= 0 ? this.nrm[bh] : undefined;
    if (N) { const P = this.pos[bh]; out = (p[0] - P[3 * bv]) * N[3 * bv] + (p[1] - P[3 * bv + 1]) * N[3 * bv + 1] + (p[2] - P[3 * bv + 2]) * N[3 * bv + 2] > 0.8; }
    return { d: Math.sqrt(bd), terr: bt, out };
  }
}

const inThalamus = (x: number, y: number, z: number) => { const ax = Math.abs(x); return ax > 1.5 && ((ax - 10.5) / 8.5) ** 2 + ((y + 18) / 15) ** 2 + ((z - 7) / 10) ** 2 < 1; };

function deepTerritory(p: V3): Territory | null {
  const [x, y, z] = p, ax = Math.abs(x);
  if (inThalamus(x, y, z)) {
    if (y > -12) return 'thal-tubero';
    if (ax < 10) return 'thal-paramedian';
    return 'thal-geniculate';
  }
  if (ax >= 8 && ax <= 21 && y >= 4 && y <= 26 && z >= -6 && z <= 16 && ax < 14 + (z < 4 ? 6 : 0)) return 'Heubner';
  if (ax >= 13 && ax <= 27 && y >= -22 && y <= -4 && z >= -14 && z <= 5) return 'AChA';            // lower posterior limb of IC, optic tract
  if (ax >= 16 && ax <= 34 && y >= -38 && y < -22 && z >= -14 && z <= 8) return 'AChA';             // LGN, retrolenticular IC (origin of the optic radiation)
  if (ax >= 8 && ax <= 26 && y >= -26 && y <= 2 && z >= -16 && z <= -6) return 'AChA';
  if (ax >= 10 && ax <= 34 && y >= -26 && y <= 26 && z >= -8 && z <= 30) return 'LS';                // striatum, capsule, corona radiata
  return null;
}

// ------------------------------------------------------------------ engine
export class LesionEngine {
  elements: Element[];
  prepared: Prepared[];
  hash: VertexHash;

  infra: Set<number>;
  static vox = (p: V3) => (Math.floor(p[0] / 3) + 100) * 1e6 + (Math.floor(p[1] / 3) + 100) * 1e3 + (Math.floor(p[2] / 3) + 100);
  isInfra(p: V3) { return this.infra.has(LesionEngine.vox(p)); }

  constructor(elements: Element[], cortex: CortexData, infra?: Set<number>) {
    this.elements = elements;
    const terrArr = (['L', 'R'] as Side[]).map(S => {
      const h = cortex[S]; const t = new Uint8Array(h.n);
      for (let i = 0; i < h.n; i++) t[i] = TERR_CODES.indexOf(territoryOf(h.label[i], h.pos[3 * i], h.pos[3 * i + 1], h.pos[3 * i + 2]));
      return t;
    });
    this.hash = new VertexHash([cortex.L.pos, cortex.R.pos], terrArr);
    this.hash.nrm = [cortex.L.nrm, cortex.R.nrm];
    this.infra = infra ?? new Set();
    this.prepared = elements.map(el => this.prepare(el));
  }

  private prepare(el: Element): Prepared {
    const n = el.pts.length;
    const xyz = new Float32Array(n * 3), loc = new Float32Array(n * 3), inside = new Uint8Array(n), terr = new Uint8Array(n);
    const bb: [number, number, number, number, number, number] = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
    for (let i = 0; i < n; i++) {
      const p = el.pts[i];
      xyz[3 * i] = p[0]; xyz[3 * i + 1] = p[1]; xyz[3 * i + 2] = p[2];
      for (let k = 0; k < 3; k++) { bb[k] = Math.min(bb[k], p[k]); bb[k + 3] = Math.max(bb[k + 3], p[k]); }
      const l = worldToLocal(p);
      loc[3 * i] = l[0]; loc[3 * i + 1] = l[1]; loc[3 * i + 2] = l[2];
      inside[i] = insideNeuraxis(l[0], l[1], l[2]) ? 1 : 0;
    }
    return { el, xyz, loc, inside, terr, bbox: bb };
  }

  private ensureTerritory(P: Prepared) {
    if (P.terrReady) return;
    const n = P.el.pts.length;
    const from = P.el.kind === 'fiber' ? (P.el.terrFrom ?? 0) : 0;
    for (let i = 0; i < n; i++) {
      if (i < from) { P.terr[i] = 0; continue; }
      if (i % 2 === 1 && i < n - 1) continue;
      const p = P.el.pts[i];
      P.terr[i] = this.territoryCode(p, P.inside[i] === 1 || p[2] < -22);
      if (i > 0 && i % 2 === 0) P.terr[i - 1] = P.terr[i];
    }
    P.terrReady = true;
  }

  territoryCode(p: V3, infratentorial: boolean): number {
    if (infratentorial || this.isInfra(p)) return 0;
    const deep = deepTerritory(p);
    if (deep) return TERR_CODES.indexOf(deep);
    // basal forebrain / suprasellar region (optic apparatus, hypothalamus): perforator territories only
    if (p[2] < -8 && Math.abs(p[1]) < 30 && Math.abs(p[0]) < 22) return 0;
    const nn = this.hash.nearest(p, 30);
    if (nn.d > 32 || nn.out) return 0;
    return nn.terr;
  }

  /** returns per-point boolean array for one prepared element */
  private pointHits(P: Prepared, lesion: Lesion): Uint8Array {
    const n = P.el.pts.length;
    const out = new Uint8Array(n);
    for (const part of lesion.parts) {
      if (part.systems && !part.systems.includes(P.el.system)) continue;
      if (part.shape === 'elements') { if (part.elements!(P.el)) out.fill(1); continue; }
      if (part.shape === 'sphere') {
        const c = part.center!, r = part.radius!, r2 = r * r, b = P.bbox;
        if (c[0] + r < b[0] || c[0] - r > b[3] || c[1] + r < b[1] || c[1] - r > b[4] || c[2] + r < b[2] || c[2] - r > b[5]) continue;
        for (let i = 0; i < n; i++) {
          if (part.excludeNeuraxis && P.inside[i]) continue;
          const dx = P.xyz[3 * i] - c[0], dy = P.xyz[3 * i + 1] - c[1], dz = P.xyz[3 * i + 2] - c[2];
          if (dx * dx + dy * dy + dz * dz <= r2) out[i] = 1;
        }
      } else if (part.shape === 'local') {
        const s0 = part.s0 ?? -1e9, s1 = part.s1 ?? 1e9;
        for (let i = 0; i < n; i++) {
          const s = P.loc[3 * i];
          if (s < s0 || s > s1) continue;
          if (!part.outside && !P.inside[i]) continue;
          if (part.local!(s, P.loc[3 * i + 1], P.loc[3 * i + 2])) out[i] = 1;
        }
      } else if (part.shape === 'territory') {
        this.ensureTerritory(P);
        const codes = new Set(part.territories!.map(t => TERR_CODES.indexOf(t)));
        for (let i = 0; i < n; i++) {
          if (!codes.has(P.terr[i])) continue;
          if (part.side && (part.side === 'R' ? P.xyz[3 * i] < 0.5 : P.xyz[3 * i] > -0.5)) continue;
          out[i] = 1;
        }
      } else if (part.shape === 'world') {
        for (let i = 0; i < n; i++) { if (part.excludeNeuraxis && P.inside[i]) continue; if (part.cerebellumOnly && !this.isInfra([P.xyz[3 * i], P.xyz[3 * i + 1], P.xyz[3 * i + 2]])) continue; if (part.test!([P.xyz[3 * i], P.xyz[3 * i + 1], P.xyz[3 * i + 2]])) out[i] = 1; }
      }
    }
    return out;
  }

  evaluate(lesion: Lesion): EvalResult {
    const hits: Hit[] = [];
    for (const P of this.prepared) {
      const ph = this.pointHits(P, lesion);
      const el = P.el;
      if (el.kind === 'fiber') {
        const idx = ph.indexOf(1);
        if (idx >= 0) hits.push({ el, frac: 1, atIdx: idx, station: stationAt(el, idx) });
      } else {
        let c = 0; for (let i = 0; i < ph.length; i++) c += ph[i];
        const frac = ph.length ? c / ph.length : 0;
        if (frac > 0 && (frac >= el.threshold || (el.minCount !== undefined && c >= el.minCount))) hits.push({ el, frac });
      }
    }
    const lost: EvalResult['lost'] = [];
    for (const h of hits) for (const svc of h.el.svc) lost.push({ svc, hit: h });
    return { hits, lost };
  }

  /** is an arbitrary world point inside the lesion? (for drawing lesion volumes) */
  testPoint(p: V3, lesion: Lesion): boolean {
    const l = worldToLocal(p);
    const inside = insideNeuraxis(l[0], l[1], l[2]);
    for (const part of lesion.parts) {
      if (part.shape === 'sphere') { const c = part.center!; if ((p[0] - c[0]) ** 2 + (p[1] - c[1]) ** 2 + (p[2] - c[2]) ** 2 <= part.radius! ** 2 && !(part.excludeNeuraxis && inside)) return true; }
      else if (part.shape === 'local') { if (l[0] >= (part.s0 ?? -1e9) && l[0] <= (part.s1 ?? 1e9) && (part.outside || inside) && part.local!(l[0], l[1], l[2])) return true; }
      else if (part.shape === 'world') { if ((!part.excludeNeuraxis || !inside) && (!part.cerebellumOnly || this.isInfra(p)) && part.test!(p)) return true; }
      else if (part.shape === 'territory') {
        if (part.side && (part.side === 'R' ? p[0] < 0.5 : p[0] > -0.5)) continue;
        const code = this.territoryCode(p, inside || p[2] < -22);
        if (part.territories!.includes(TERR_CODES[code])) return true;
      }
    }
    return false;
  }

  /** fibers crossing the axial plane at level s (local coordinates), for cross-section drawings */
  sectionAt(sLevel: number): { x: number; y: number; el: Fiber }[] {
    const out: { x: number; y: number; el: Fiber }[] = [];
    for (const P of this.prepared) {
      if (P.el.kind !== 'fiber') continue;
      const L = P.loc, n = P.el.pts.length;
      for (let i = 1; i < n; i++) {
        const a = L[3 * (i - 1)] - sLevel, b = L[3 * i] - sLevel;
        if (a === b || (a > 0) === (b > 0)) continue;
        const t = a / (a - b);
        const x = L[3 * (i - 1) + 1] + (L[3 * i + 1] - L[3 * (i - 1) + 1]) * t, y = L[3 * (i - 1) + 2] + (L[3 * i + 2] - L[3 * (i - 1) + 2]) * t;
        if (Math.abs(x) < 26 && y > -16 && y < 36) out.push({ x, y, el: P.el });
      }
    }
    return out;
  }

  /** territory of each cortical vertex (for coloring the surface) */
  cortexTerritory(side: 'L' | 'R'): Territory[] { return Array.from(this.hash.terr[side === 'L' ? 0 : 1], c => TERR_CODES[c]); }

  /** per-point hit mask for rendering a fiber/zone as interrupted */
  hitMask(el: Element, lesion: Lesion): Uint8Array { const P = this.prepared[this.elements.indexOf(el)]; return this.pointHits(P, lesion); }

  byId(id: string) { return this.elements.find(e => e.id === id); }
}

export function stationAt(f: Fiber | Zone, idx: number): string | undefined {
  if (f.kind !== 'fiber' || !f.stations) return undefined;
  let name = f.stations[0]?.[1];
  for (const [i, n] of f.stations) if (i <= idx) name = n;
  return name;
}

export const sphere = (center: V3, radius: number): LesionPart => ({ shape: 'sphere', center, radius });
