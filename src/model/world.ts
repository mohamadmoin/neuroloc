/** Load brain.bin/brain.json, build every anatomical element and the lesion engine. */
import { V3 } from './vec';
import { Element, Side } from './anatomy';
import { CortexData } from './cortex';
import { buildAllFibers, visualFieldGrid } from './fibers';
import { allBrainstemZones, cordZones, meshZones, extraZones, cortexZones, MeshSamples } from './zones';
import { LesionEngine } from './engine';

export interface MeshEntry {
  name: string; group: string; side: 'L' | 'R' | 'M';
  positions: Float32Array; indices: Uint32Array; attrs: Record<string, Uint8Array>;
}
export interface BrainManifest {
  /** uncompressed size of brain.dat (for progress; the served Content-Length may be the gzipped size) */
  bytes?: number;
  meshes: { name: string; group: string; side: 'L' | 'R' | 'M'; vertexCount: number; indexCount: number; position: number; index: number; attrs: Record<string, { offset: number; type: string }> }[];
  destrieuxLabels: string[];
  sources: string[];
}

export function parseBrain(man: BrainManifest, buf: ArrayBuffer): MeshEntry[] {
  return man.meshes.map(m => {
    const attrs: Record<string, Uint8Array> = {};
    for (const [k, a] of Object.entries(m.attrs)) attrs[k] = new Uint8Array(buf, a.offset, m.vertexCount);
    return { name: m.name, group: m.group, side: m.side, positions: new Float32Array(buf, m.position, m.vertexCount * 3), indices: new Uint32Array(buf, m.index, m.indexCount), attrs };
  });
}

function volumeSamples(pos: Float32Array): V3[] {
  const n = pos.length / 3;
  let cx = 0, cy = 0, cz = 0;
  for (let i = 0; i < n; i++) { cx += pos[3 * i]; cy += pos[3 * i + 1]; cz += pos[3 * i + 2]; }
  cx /= n; cy /= n; cz /= n;
  const step = Math.max(1, Math.floor(n / 400));
  const out: V3[] = [[cx, cy, cz]];
  for (let i = 0; i < n; i += step) for (const f of [1, 0.66, 0.33]) out.push([cx + (pos[3 * i] - cx) * f, cy + (pos[3 * i + 1] - cy) * f, cz + (pos[3 * i + 2] - cz) * f]);
  return out;
}

export function vertexNormals(pos: Float32Array, idx: Uint32Array): Float32Array {
  const n = new Float32Array(pos.length);
  for (let f = 0; f < idx.length; f += 3) {
    const a = idx[f] * 3, b = idx[f + 1] * 3, c = idx[f + 2] * 3;
    const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2];
    const vx = pos[c] - pos[a], vy = pos[c + 1] - pos[a + 1], vz = pos[c + 2] - pos[a + 2];
    const nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    for (const k of [a, b, c]) { n[k] += nx; n[k + 1] += ny; n[k + 2] += nz; }
  }
  for (let i = 0; i < n.length; i += 3) { const l = Math.hypot(n[i], n[i + 1], n[i + 2]) || 1; n[i] /= l; n[i + 1] /= l; n[i + 2] /= l; }
  return n;
}

export interface Model {
  meshes: MeshEntry[];
  cortex: CortexData;
  elements: Element[];
  engine: LesionEngine;
  visualGrid: Record<Side, { az: number; el: number }[]>;
  labels: string[];
}

export function buildModel(man: BrainManifest, buf: ArrayBuffer): Model {
  const meshes = parseBrain(man, buf);
  const ctxL = meshes.find(m => m.name === 'cortex_L')!, ctxR = meshes.find(m => m.name === 'cortex_R')!;
  const cortex: CortexData = {
    L: { side: 'L', pos: ctxL.positions, label: ctxL.attrs.label, n: ctxL.positions.length / 3, nrm: vertexNormals(ctxL.positions, ctxL.indices) },
    R: { side: 'R', pos: ctxR.positions, label: ctxR.attrs.label, n: ctxR.positions.length / 3, nrm: vertexNormals(ctxR.positions, ctxR.indices) },
    labels: man.destrieuxLabels,
  };
  const samples: MeshSamples[] = meshes.filter(m => m.group !== 'cortex' && m.group !== 'reference').map(m => ({ name: m.name, side: m.side, pts: volumeSamples(m.positions) }));
  const elements: Element[] = [
    ...buildAllFibers(cortex),
    ...allBrainstemZones(),
    ...cordZones(),
    ...meshZones(samples),
    ...extraZones(),
    ...cortexZones(cortex),
  ];
  // cerebellum voxel mask (3 mm) for infratentorial tests
  const infra = new Set<number>();
  for (const m of meshes) if (/cerebellum|vermis/.test(m.name)) {
    const P = m.positions, n = P.length / 3;
    let cx = 0, cy = 0, cz = 0;
    for (let i = 0; i < n; i++) { cx += P[3 * i]; cy += P[3 * i + 1]; cz += P[3 * i + 2]; }
    cx /= n; cy /= n; cz /= n;
    for (let i = 0; i < n; i++) for (let f = 0.04; f <= 1.0001; f += 0.06) infra.add(LesionEngine.vox([cx + (P[3 * i] - cx) * f, cy + (P[3 * i + 1] - cy) * f, cz + (P[3 * i + 2] - cz) * f]));
  }
  const engine = new LesionEngine(elements, cortex, infra);
  const visualGrid = { L: visualFieldGrid('L').map(p => ({ az: p.az, el: p.el })), R: visualFieldGrid('R').map(p => ({ az: p.az, el: p.el })) };
  return { meshes, cortex, elements, engine, visualGrid, labels: man.destrieuxLabels };
}
