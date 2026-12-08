import { useEffect, useMemo, useRef, useState } from 'react';
import type { NeuroScene } from '../three/Scene';
import type { Lesion } from '../model/engine';
import type { V3 } from '../model/vec';
import type { CSSProperties } from 'react';
import { Chip, IconButton, Progress, Segmented, Swatch } from '../design/ui';
import { SYSTEM_COLOR } from '../three/palette';
import { worldToLocal, insideNeuraxis } from '../model/engine';

interface Mri { nx: number; ny: number; nz: number; aff: number[][]; t1: Uint8Array; lab: Uint8Array; names: string[] }
let MRI: Promise<Mri> | null = null;
function loadMri(): Promise<Mri> {
  if (!MRI) MRI = (async () => {
    const meta = await (await fetch('assets/mri.json')).json();
    const buf = new Uint8Array(await (await fetch('assets/mri.dat')).arrayBuffer());
    const [nx, ny, nz] = meta.shape; const n = nx * ny * nz;
    return { nx, ny, nz, aff: meta.affine, t1: buf.subarray(0, n), lab: buf.subarray(n, 2 * n), names: meta.labels };
  })();
  return MRI;
}

export type Axis = 'z' | 'y' | 'x';
const AXIS_NAME: Record<Axis, string> = { z: 'Axial', y: 'Coronal', x: 'Sagittal' };
const TERR_COL: Record<string, [number, number, number]> = { ACA: [63, 167, 255], 'MCA-sup': [255, 176, 58], 'MCA-inf': [240, 109, 79], PCA: [155, 107, 255], LS: [255, 90, 90], AChA: [255, 140, 90], Heubner: [120, 200, 255], 'thal-geniculate': [200, 120, 255], 'thal-paramedian': [230, 150, 255], 'thal-tubero': [150, 220, 255] };
const TERR_NAME: Record<string, string> = { ACA: 'ACA', 'MCA-sup': 'MCA superior division', 'MCA-inf': 'MCA inferior division', PCA: 'PCA', LS: 'Lenticulostriate (MCA)', AChA: 'Anterior choroidal', Heubner: 'Recurrent a. of Heubner (ACA)', 'thal-geniculate': 'Thalamogeniculate (PCA)', 'thal-paramedian': 'Paramedian thalamic (P1)', 'thal-tubero': 'Tuberothalamic (PComm)' };

/** AAL label -> readable name */
export function prettyAal(n: string) {
  const side = /_L$/.test(n) ? ' (L)' : /_R$/.test(n) ? ' (R)' : '';
  const b = n.replace(/_(L|R)$/, '');
  const map: Record<string, string> = { Precentral: 'Precentral gyrus', Postcentral: 'Postcentral gyrus', Frontal_Sup_2: 'Superior frontal gyrus', Frontal_Mid_2: 'Middle frontal gyrus', Frontal_Inf_Oper: 'IFG opercular (Broca)', Frontal_Inf_Tri: 'IFG triangular (Broca)', Frontal_Inf_Orb_2: 'IFG orbital', Rolandic_Oper: 'Rolandic operculum', Supp_Motor_Area: 'Supplementary motor area', Frontal_Sup_Medial: 'Medial superior frontal', Insula: 'Insula', Cingulate_Mid: 'Mid cingulate', Cingulate_Post: 'Posterior cingulate', Hippocampus: 'Hippocampus', ParaHippocampal: 'Parahippocampal gyrus', Amygdala: 'Amygdala', Calcarine: 'Calcarine (V1)', Cuneus: 'Cuneus', Lingual: 'Lingual gyrus', Occipital_Sup: 'Superior occipital', Occipital_Mid: 'Middle occipital', Occipital_Inf: 'Inferior occipital', Fusiform: 'Fusiform gyrus', Parietal_Sup: 'Superior parietal lobule', Parietal_Inf: 'Inferior parietal lobule', SupraMarginal: 'Supramarginal gyrus', Angular: 'Angular gyrus', Precuneus: 'Precuneus', Paracentral_Lobule: 'Paracentral lobule', Caudate: 'Caudate', Putamen: 'Putamen', Pallidum: 'Globus pallidus', Heschl: "Heschl's gyrus (A1)", Temporal_Sup: 'Superior temporal gyrus', Temporal_Mid: 'Middle temporal gyrus', Temporal_Inf: 'Inferior temporal gyrus', Temporal_Pole_Sup: 'Temporal pole', Temporal_Pole_Mid: 'Temporal pole', Rectus: 'Gyrus rectus', Olfactory: 'Olfactory cortex', Red_N: 'Red nucleus', SN_pc: 'Substantia nigra', SN_pr: 'Substantia nigra', LC: 'Locus coeruleus', VTA: 'Ventral tegmental area', N_Acc: 'Nucleus accumbens' };
  if (b.startsWith('Thal_')) return 'Thalamus ' + b.slice(5) + side;
  if (b.startsWith('Cerebellum')) return 'Cerebellum ' + b.replace('Cerebellum_', '').replace('_', '/') + side;
  if (b.startsWith('Vermis')) return 'Vermis ' + b.replace('Vermis_', '').replace('_', '/');
  if (b.startsWith('OFC') || b.startsWith('Frontal_Med_Orb')) return 'Orbitofrontal' + side;
  if (b.startsWith('ACC')) return 'Anterior cingulate' + side;
  return (map[b] ?? b.replace(/_/g, ' ')) + side;
}
const hue = (k: number): [number, number, number] => { const h = (k * 137.508) % 360, s = 0.55, l = 0.55; const c = (1 - Math.abs(2 * l - 1)) * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = l - c / 2; const [r, g, b] = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return [(r + m) * 255, (g + m) * 255, (b + m) * 255]; };

export function MriView({ scene, lesion, compact = false, initialAxis = 'z', focus }: { scene: NeuroScene; lesion?: Lesion | null; compact?: boolean; initialAxis?: Axis; focus?: V3 }) {
  const [mri, setMri] = useState<Mri | null>(null);
  const [axis, setAxis] = useState<Axis>(initialAxis);
  const [idx, setIdx] = useState(0);
  const [ov, setOv] = useState({ names: true, regions: false, territories: false, tracts: true, lesion: true, in3d: true });
  const [hover, setHover] = useState<string>('');
  const base = useRef<HTMLCanvasElement>(null);
  const top = useRef<HTMLCanvasElement>(null);
  const tex = useRef<HTMLCanvasElement>(document.createElement('canvas'));
  const terrCache = useRef(new Map<string, Uint8Array>());

  useEffect(() => { loadMri().then(m => {
    setMri(m);
    const a = m.aff, N = axis === 'z' ? m.nz : axis === 'y' ? m.ny : m.nx, r = axis === 'z' ? 2 : axis === 'y' ? 1 : 0;
    // open at the lesion's level when we know it, otherwise mid-brain
    setIdx(focus ? Math.max(0, Math.min(N - 1, Math.round((focus[r] - a[r][3]) / a[r][r]))) : Math.round(N * (axis === 'z' ? 0.52 : 0.5)));
  }); }, []);
  const dims = useMemo(() => {
    if (!mri) return null;
    const [W, H, N] = axis === 'z' ? [mri.nx, mri.ny, mri.nz] : axis === 'y' ? [mri.nx, mri.nz, mri.ny] : [mri.ny, mri.nz, mri.nx];
    return { W, H, N };
  }, [mri, axis]);

  // pixel (u,v) on screen -> voxel (i,j,k); radiological convention: patient's right on screen left
  const vox = (u: number, v: number): [number, number, number] => {
    const m = mri!;
    if (axis === 'z') return [m.nx - 1 - u, m.ny - 1 - v, idx];
    if (axis === 'y') return [m.nx - 1 - u, idx, m.nz - 1 - v];
    return [idx, m.ny - 1 - u, m.nz - 1 - v];
  };
  const world = (i: number, j: number, k: number): V3 => { const a = mri!.aff; return [a[0][0] * i + a[0][3], a[1][1] * j + a[1][3], a[2][2] * k + a[2][3]]; };
  const mm = mri && dims ? (axis === 'z' ? world(0, 0, idx)[2] : axis === 'y' ? world(0, idx, 0)[1] : world(idx, 0, 0)[0]) : 0;

  useEffect(() => {
    if (!mri || !dims || !base.current || !top.current) return;
    const { W, H } = dims;
    const c = base.current; c.width = W; c.height = H;
    const ctx = c.getContext('2d')!;
    const img = ctx.createImageData(W, H);
    const key = `${axis}${idx}`;
    let terr = terrCache.current.get(key);
    if (ov.territories && !terr) {
      terr = new Uint8Array(W * H);
      const codes = ['none', 'ACA', 'MCA-sup', 'MCA-inf', 'PCA', 'LS', 'AChA', 'Heubner', 'thal-geniculate', 'thal-paramedian', 'thal-tubero'];
      for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
        const [i, j, k] = vox(u, v); const n = i + j * mri.nx + k * mri.nx * mri.ny;
        if (mri.t1[n] < 40) continue;
        const w = world(i, j, k); const l = worldToLocal(w);
        terr[v * W + u] = scene.model.engine.territoryCode(w, insideNeuraxis(l[0], l[1], l[2]) || w[2] < -22);
        void codes;
      }
      terrCache.current.set(key, terr);
    }
    const codes = ['none', 'ACA', 'MCA-sup', 'MCA-inf', 'PCA', 'LS', 'AChA', 'Heubner', 'thal-geniculate', 'thal-paramedian', 'thal-tubero'];
    const lesionOn = ov.lesion && lesion;
    for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) {
      const [i, j, k] = vox(u, v); const n = i + j * mri.nx + k * mri.nx * mri.ny;
      const g = mri.t1[n];
      let r = g, gg = g, b = g;
      const L = mri.lab[n];
      if (ov.regions && L) { const [cr, cg, cb] = hue(L); r = r * 0.55 + cr * 0.45; gg = gg * 0.55 + cg * 0.45; b = b * 0.55 + cb * 0.45; }
      if (ov.territories && terr && terr[v * W + u]) { const col = TERR_COL[codes[terr[v * W + u]]]; if (col) { r = r * 0.45 + col[0] * 0.55; gg = gg * 0.45 + col[1] * 0.55; b = b * 0.45 + col[2] * 0.55; } }
      if (lesionOn && g > 20 && scene.model.engine.testPoint(world(i, j, k), lesion!)) { r = r * 0.3 + 255 * 0.7; gg *= 0.3; b *= 0.3; }
      const o = 4 * (v * W + u); img.data[o] = r; img.data[o + 1] = gg; img.data[o + 2] = b; img.data[o + 3] = 255;
    }
    ctx.putImageData(img, 0, 0);

    // overlay at display resolution: tract dots + structure names
    const S = 5; const t = top.current; t.width = W * S; t.height = H * S;
    const tc = t.getContext('2d')!; tc.clearRect(0, 0, t.width, t.height);
    const toScreen = (p: V3): [number, number] | null => {
      const a = mri.aff; const fi = (p[0] - a[0][3]) / a[0][0], fj = (p[1] - a[1][3]) / a[1][1], fk = (p[2] - a[2][3]) / a[2][2];
      if (axis === 'z') return Math.abs(fk - idx) < 0.6 ? [(mri.nx - 1 - fi + 0.5) * S, (mri.ny - 1 - fj + 0.5) * S] : null;
      if (axis === 'y') return Math.abs(fj - idx) < 0.6 ? [(mri.nx - 1 - fi + 0.5) * S, (mri.nz - 1 - fk + 0.5) * S] : null;
      return Math.abs(fi - idx) < 0.6 ? [(mri.ny - 1 - fj + 0.5) * S, (mri.nz - 1 - fk + 0.5) * S] : null;
    };
    if (ov.tracts) {
      for (const el of scene.model.elements) {
        if (el.kind !== 'fiber' || el.system === 'root') continue;
        tc.fillStyle = SYSTEM_COLOR[el.system];
        for (let q = 0; q < el.pts.length; q += 2) { const s = toScreen(el.pts[q]); if (s) { tc.globalAlpha = 0.85; tc.beginPath(); tc.arc(s[0], s[1], 2.2, 0, 7); tc.fill(); } }
      }
      tc.globalAlpha = 1;
    }
    if (ov.names) {
      const acc = new Map<number, [number, number, number]>();
      for (let v = 0; v < H; v++) for (let u = 0; u < W; u++) { const [i, j, k] = vox(u, v); const L = mri.lab[i + j * mri.nx + k * mri.nx * mri.ny]; if (!L) continue; const a = acc.get(L) ?? [0, 0, 0]; a[0] += u; a[1] += v; a[2]++; acc.set(L, a); }
      tc.font = `600 ${compact ? 11 : 12}px "IBM Plex Sans", sans-serif`; tc.textAlign = 'center';
      const placed: [number, number, number][] = [];
      [...acc.entries()].filter(([, a]) => a[2] > 25).sort((a, b) => b[1][2] - a[1][2]).forEach(([L, a]) => {
        const x = (a[0] / a[2] + 0.5) * S, y = (a[1] / a[2] + 0.5) * S;
        const name = prettyAal(mri.names[L]).replace(/ \((L|R)\)$/, '');
        const hw = tc.measureText(name).width / 2 + 3;
        if (placed.some(([px, py, pw]) => Math.abs(px - x) < pw + hw && Math.abs(py - y) < 15)) return;
        placed.push([x, y, hw]);
        tc.lineWidth = 3; tc.strokeStyle = '#000c'; tc.strokeText(name, x, y); tc.fillStyle = '#fff'; tc.fillText(name, x, y);
      });
    }
    tc.font = '700 14px sans-serif'; tc.fillStyle = '#ffd24a'; tc.textAlign = 'left';
    if (axis !== 'x') { tc.fillText('R', 6, 18); tc.fillText('L', t.width - 16, 18); } else { tc.fillText('A', 6, 18); tc.fillText('P', t.width - 16, 18); }

    // 3D plane
    if (ov.in3d) {
      const T = tex.current; T.width = W * 2; T.height = H * 2;
      const x = T.getContext('2d')!; x.imageSmoothingEnabled = true; x.drawImage(c, 0, 0, T.width, T.height);
      // make black background transparent
      const d = x.getImageData(0, 0, T.width, T.height); for (let p = 0; p < d.data.length; p += 4) if (d.data[p] < 14 && d.data[p + 1] < 14 && d.data[p + 2] < 14) d.data[p + 3] = 0; x.putImageData(d, 0, 0);
      // the canvas is in radiological orientation; flip back to world orientation for the plane
      const F = document.createElement('canvas'); F.width = T.width; F.height = T.height; const fx = F.getContext('2d')!;
      if (axis === 'x') { fx.translate(T.width, 0); fx.scale(-1, 1); } else { fx.translate(T.width, 0); fx.scale(-1, 1); }
      fx.drawImage(T, 0, 0);
      const a = mri.aff;
      const ext: [number, number, number, number] = axis === 'z' ? [a[0][3], a[0][3] + 2 * mri.nx, a[1][3], a[1][3] + 2 * mri.ny] : axis === 'y' ? [a[0][3], a[0][3] + 2 * mri.nx, a[2][3], a[2][3] + 2 * mri.nz] : [a[1][3], a[1][3] + 2 * mri.ny, a[2][3], a[2][3] + 2 * mri.nz];
      scene.setSlicePlane(axis, mm, F, ext);
      scene.setClip(axis, mm, axis === 'x');
    }
  }, [mri, dims, axis, idx, ov, lesion]);

  useEffect(() => () => { scene.setSlicePlane(null); scene.setClip(null); }, []);
  useEffect(() => { if (!ov.in3d) { scene.setSlicePlane(null); scene.setClip(null); } }, [ov.in3d]);

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!mri || !dims) return;
    const r = e.currentTarget.getBoundingClientRect();
    const u = Math.floor(((e.clientX - r.left) / r.width) * dims.W), v = Math.floor(((e.clientY - r.top) / r.height) * dims.H);
    if (u < 0 || v < 0 || u >= dims.W || v >= dims.H) return;
    const [i, j, k] = vox(u, v); const L = mri.lab[i + j * mri.nx + k * mri.nx * mri.ny];
    const w = world(i, j, k);
    const tcode = terrCache.current.get(`${axis}${idx}`)?.[v * dims.W + u];
    const tn = tcode ? TERR_NAME[['none', 'ACA', 'MCA-sup', 'MCA-inf', 'PCA', 'LS', 'AChA', 'Heubner', 'thal-geniculate', 'thal-paramedian', 'thal-tubero'][tcode]] : '';
    setHover(`${L ? prettyAal(mri.names[L]) : mri.t1[i + j * mri.nx + k * mri.nx * mri.ny] > 40 ? 'White matter / unlabeled' : '—'}  ·  MNI (${w[0]}, ${w[1]}, ${w[2]})${tn ? `  ·  ${tn}` : ''}`);
  };
  const onWheel = (e: React.WheelEvent) => { if (!dims) return; e.preventDefault(); setIdx(i => Math.max(0, Math.min(dims.N - 1, i + (e.deltaY > 0 ? -1 : 1)))); };

  if (!mri || !dims) return <div className="mri"><Progress value={30} label="Loading MRI" /><p className="ds-meta">Loading MRI…</p></div>;
  return (
    <div className={`mri ${compact ? 'compact' : ''}`}>
      <Segmented label="Slice plane" value={axis} onChange={a => { setAxis(a); const N = a === 'z' ? mri.nz : a === 'y' ? mri.ny : mri.nx; setIdx(Math.round(N * (a === 'z' ? 0.52 : 0.5))); }}
        options={(['z', 'y', 'x'] as Axis[]).map(a => ({ value: a, label: AXIS_NAME[a] }))} />
      <div className="mri-stage" onWheel={onWheel}>
        <canvas ref={base} className="mri-base" onPointerMove={onMove} onPointerLeave={() => setHover('')} />
        <canvas ref={top} className="mri-top" />
      </div>
      <div className="row gap mri-ctl">
        <IconButton icon="minus" label="Previous slice" variant="secondary" onClick={() => setIdx(i => Math.max(0, i - 1))} />
        <input className="ds-range" type="range" min={0} max={dims.N - 1} value={idx} onChange={e => setIdx(+e.target.value)} aria-label="Slice" style={{ '--fill': `${(idx / (dims.N - 1)) * 100}%` } as CSSProperties} />
        <IconButton icon="plus" label="Next slice" variant="secondary" onClick={() => setIdx(i => Math.min(dims.N - 1, i + 1))} />
        <span className="small muted mm">{axis === 'z' ? 'z' : axis === 'y' ? 'y' : 'x'} = {mm} mm</span>
      </div>
      <div className="hovertxt" aria-live="polite">{hover || 'Scroll on the image or drag the slider to move through the brain. Hover to name any point.'}</div>
      <div className="ds-chips" role="group" aria-label="Overlays">
        {([['names', 'Names', 'tag'], ['regions', 'Region colours', 'palette'], ['territories', 'Arterial territories', 'vessel'], ['tracts', 'Tracts', 'pathway'], ['lesion', 'Lesion', 'lesion'], ['in3d', 'Show in 3D', 'cube']] as const).map(([k, l, ic]) =>
          (k !== 'lesion' || lesion) && <Chip key={k} icon={ic} selected={ov[k]} onClick={() => setOv({ ...ov, [k]: !ov[k] })}>{l}</Chip>)}
      </div>
      {ov.territories && <div className="legend">{Object.entries(TERR_NAME).map(([k, n]) => <span key={k}><Swatch color={`rgb(${TERR_COL[k].join(',')})`} />{n}</span>)}</div>}
    </div>
  );
}
