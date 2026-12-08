/** Zone elements: gray-matter regions tested as point clouds. */
import { V3 } from './vec';
import { Zone, Side, sideSign, opp, nucleusZones, ellipsoidSamples, Service } from './anatomy';
import { SEGMENTS, Segment, SEG_RANGE, cordDims, toWorld, segMid } from './neuraxis';
import { CortexData, areaOf, CorticalArea, AREA_INFO, areaFunctions, homunculusCoord } from './cortex';
import { LM, mir } from './fibers';

export interface MeshSamples { name: string; side: 'L' | 'R' | 'M'; pts: V3[] }

function cordZone(id: string, name: string, S: Side, g: Segment, fx: number, fy: number, rxf: number, ryf: number, svc: Service[], color: string, info: string, threshold = 0.3): Zone {
  const [a, b] = SEG_RANGE[g];
  const pts: V3[] = [];
  const n = Math.max(3, Math.ceil((b - a) / 2));
  for (let i = 0; i <= n; i++) {
    const s = a + ((b - a) * i) / n;
    const { W, H } = cordDims(s);
    for (let j = -2; j <= 2; j++) for (let k = -2; k <= 2; k++) {
      if (j * j + k * k > 5) continue;
      pts.push(toWorld(s, sideSign(S) * (fx * W + (j / 2) * rxf * W), fy * H + (k / 2) * ryf * H));
    }
  }
  const sm = segMid(g), { W, H } = cordDims(sm);
  return { kind: 'zone', id, system: 'lmn', name, side: S, pts, svc, threshold, color, info,
    render: { type: 'ellipsoid', center: toWorld(sm, sideSign(S) * fx * W, fy * H), radii: [rxf * W, ryf * H, (b - a) / 2], axisS: sm } };
}

export function cordZones(): Zone[] {
  const out: Zone[] = [];
  for (const S of ['L', 'R'] as Side[]) {
    const sw = S === 'L' ? 'left' : 'right';
    for (const g of SEGMENTS) {
      if (g === 'Co') continue;
      const i = SEGMENTS.indexOf(g);
      const svc: Service[] = [{ t: 'lmn', body: S, part: g }];
      if (i <= 4) svc.push({ t: 'lmn', body: S, part: 'scm-trapezius' });
      if (i >= 2 && i <= 4) svc.push({ t: 'fn', code: 'resp-diaphragm', side: S, weight: 0.34 });
      out.push(cordZone(`ah-${S}-${g}`, `Anterior horn ${g} (${sw})`, S, g, 0.45, 0.42, 0.3, 0.34, svc, '#f6b26b',
        'Lower motor neurons: lesion -> segmental LMN weakness, atrophy, fasciculations, areflexia in that myotome.'));
      out.push(cordZone(`dh-${S}-${g}`, `Dorsal horn ${g} (${sw})`, S, g, 0.34, -0.5, 0.2, 0.3, [{ t: 'sens', body: S, part: g, mod: 'pt' }], '#9fc5e8',
        'Second-order pain/temperature neurons: lesion -> ipsilateral segmental loss of pain/temperature.', 0.35));
      if (i >= 8 && i <= 21) out.push(cordZone(`iml-${S}-${g}`, `Intermediolateral column ${g} (${sw})`, S, g, 0.42, 0.0, 0.12, 0.14, [], '#b6d7a8', 'Sympathetic preganglionic neurons (T1–L2). T1 (C8–T2) = ciliospinal center.'));
      if (g === 'S2' || g === 'S3' || g === 'S4') out.push(cordZone(`spn-${S}-${g}`, `Sacral parasympathetic nucleus ${g} (${sw})`, S, g, 0.4, 0.05, 0.14, 0.16,
        [{ t: 'fn', code: 'bladder-lmn', side: S }, { t: 'fn', code: 'bowel', side: S }, { t: 'fn', code: 'sexual', side: S }], '#d9d2e9', 'Bladder detrusor, bowel and erectile function (conus medullaris).'));
    }
  }
  return out;
}

const MESH_FN: Record<string, (S: Side) => { svc: Service[]; name: string; info: string; threshold: number; color: string; system: Zone['system'] }> = {
  thal_VPL: S => ({ name: 'VPL/VPM thalamus', svc: [{ t: 'fn', code: 'pain-central', side: opp(S), weight: 0.4 }], info: 'Somatosensory relay — lesion gives contralateral hemisensory loss (all modalities, face included via VPM); later, central post-stroke (Dejerine–Roussy) pain.', threshold: 0.3, color: '#6fa8dc', system: 'thalamus' }),
  thal_VL: S => ({ name: 'VL thalamus', svc: [{ t: 'coord', body: opp(S), part: 'limbs' }], info: 'Cerebellar (dentatothalamic) and pallidal motor relay: contralateral ataxia/tremor.', threshold: 0.35, color: '#93c47d', system: 'thalamus' }),
  thal_VA: S => ({ name: 'VA thalamus', svc: [{ t: 'fn', code: 'executive', side: S, weight: 0.4 }, { t: 'fn', code: 'abulia', side: S, weight: 0.4 }], info: 'Basal ganglia–frontal loops; tuberothalamic infarcts cause apathy, perseveration, memory impairment.', threshold: 0.4, color: '#b6d7a8', system: 'thalamus' }),
  thal_AV: S => ({ name: 'Anterior thalamic nucleus', svc: [{ t: 'fn', code: S === 'L' ? 'memory-verbal' : 'memory-visual', side: S, weight: 0.5 }], info: 'Papez circuit (mammillothalamic tract).', threshold: 0.4, color: '#d9ead3', system: 'thalamus' }),
  thal_MD: S => ({ name: 'Mediodorsal thalamus', svc: [{ t: 'fn', code: S === 'L' ? 'memory-verbal' : 'memory-visual', side: S, weight: 0.5 }, { t: 'fn', code: 'abulia', side: S, weight: 0.4 }, { t: 'fn', code: 'arousal', side: S, weight: 0.5 }], info: 'Prefrontal & limbic relay; bilateral paramedian infarcts (artery of Percheron) -> hypersomnolence, amnesia, vertical gaze palsy.', threshold: 0.35, color: '#c9daf8', system: 'thalamus' }),
  thal_IL: S => ({ name: 'Intralaminar thalamus', svc: [{ t: 'fn', code: 'arousal', side: S, weight: 0.5 }], info: 'Ascending arousal (ARAS) — bilateral lesions reduce consciousness.', threshold: 0.35, color: '#a4c2f4', system: 'thalamus' }),
  thal_LGN: () => ({ name: 'Lateral geniculate nucleus', svc: [], info: 'Visual relay (anterior choroidal & lateral posterior choroidal supply; sectoranopias).', threshold: 0.4, color: '#8e7cc3', system: 'visual' }),
  thal_MGN: () => ({ name: 'Medial geniculate nucleus', svc: [], info: 'Auditory relay to Heschl gyrus.', threshold: 0.5, color: '#a4c2f4', system: 'auditory' }),
  thal_pulvinar: S => ({ name: 'Pulvinar', svc: [{ t: 'fn', code: 'neglect', side: S, weight: S === 'R' ? 0.4 : 0.1 }], info: 'Visual attention; right-sided lesions may contribute to neglect.', threshold: 0.4, color: '#b4a7d6', system: 'thalamus' }),
  thal_LP: () => ({ name: 'Lateral posterior thalamus', svc: [], info: 'Parietal association relay.', threshold: 0.5, color: '#c27ba0', system: 'thalamus' }),
  putamen: S => ({ name: 'Putamen', svc: [{ t: 'fn', code: 'chorea-dystonia', side: opp(S), weight: 0.2 }], info: 'Commonest site of hypertensive ICH; the clinical deficit (hemiparesis) mainly comes from the adjacent internal capsule.', threshold: 0.35, color: '#f9cb9c', system: 'bg' }),
  caudate: S => ({ name: 'Caudate nucleus', svc: [{ t: 'fn', code: 'abulia', side: S, weight: 0.5 }, { t: 'fn', code: 'chorea-dystonia', side: opp(S), weight: 0.2 }], info: 'Caudate lesions: abulia, behavioral change; atrophy in Huntington disease.', threshold: 0.35, color: '#f6b26b', system: 'bg' }),
  pallidum: S => ({ name: 'Globus pallidus', svc: [{ t: 'fn', code: 'parkinsonism', side: opp(S), weight: 0.2 }, { t: 'fn', code: 'chorea-dystonia', side: opp(S), weight: 0.2 }], info: 'Bilateral pallidal necrosis (CO poisoning, hypoxia) -> parkinsonism/dystonia.', threshold: 0.35, color: '#e69138', system: 'bg' }),
  hippocampus: S => ({ name: 'Hippocampus', svc: [{ t: 'fn', code: S === 'L' ? 'memory-verbal' : 'memory-visual', side: S }], info: 'Episodic memory: unilateral -> material-specific; bilateral -> severe anterograde amnesia.', threshold: 0.3, color: '#ffd966', system: 'cortex' }),
  amygdala: () => ({ name: 'Amygdala', svc: [], info: 'Emotional salience; bilateral -> Klüver–Bucy features.', threshold: 0.5, color: '#ffe599', system: 'cortex' }),
  accumbens: () => ({ name: 'Nucleus accumbens', svc: [], info: 'Ventral striatum (reward).', threshold: 0.5, color: '#fce5cd', system: 'bg' }),
  cerebellum: S => ({ name: 'Cerebellar hemisphere', svc: [{ t: 'coord', body: S, part: 'limbs' }, { t: 'fn', code: 'nystagmus', side: S, weight: 0.5 }], info: 'Lateral cerebellum: IPSILATERAL limb ataxia (dysmetria, dysdiadochokinesia, intention tremor), hypotonia, nystagmus.', threshold: 0.12, color: '#c27ba0', system: 'cerebellar' }),
  vermis: () => ({ name: 'Cerebellar vermis', svc: [{ t: 'coord', body: 'L', part: 'gait' }, { t: 'coord', body: 'R', part: 'gait' }, { t: 'coord', body: 'L', part: 'speech' }], info: 'Midline cerebellum: truncal & gait ataxia (wide-based), often with relatively normal limb testing; dysarthria; ocular dysmetria.', threshold: 0.15, color: '#a64d79', system: 'cerebellar' }),
};

export function meshZones(meshes: MeshSamples[]): Zone[] {
  const out: Zone[] = [];
  for (const m of meshes) {
    const base = m.name.replace(/_(L|R)$/, '');
    const f = MESH_FN[base === 'cerebellum' ? 'cerebellum' : base];
    if (!f) continue;
    const S: Side = m.side === 'M' ? 'R' : m.side;
    const d = f(S);
    out.push({ kind: 'zone', id: `mesh-${m.name}`, system: d.system, name: m.side === 'M' ? d.name : `${d.name} — ${S === 'L' ? 'left' : 'right'}`,
      side: m.side, pts: m.pts, svc: d.svc, threshold: d.threshold, color: d.color, info: d.info, render: { type: 'mesh', mesh: m.name } });
  }
  return out;
}

export function extraZones(): Zone[] {
  const out: Zone[] = [];
  for (const S of ['L', 'R'] as Side[]) {
    const sw = S === 'L' ? 'left' : 'right';
    const stn = mir(LM.STN, S);
    out.push({ kind: 'zone', id: `stn-${S}`, system: 'bg', name: `Subthalamic nucleus — ${sw}`, side: S,
      pts: sphereSamples(stn, [2.6, 3.6, 2.2]), svc: [{ t: 'fn', code: 'hemiballism', side: opp(S) }], threshold: 0.3, color: '#ff6d01',
      info: 'Lesion (classically lacunar infarct) -> CONTRALATERAL hemiballismus/hemichorea.', render: { type: 'ellipsoid', center: stn, radii: [2.6, 3.6, 2.2] } });
    const dn = mir(LM.dentate, S);
    out.push({ kind: 'zone', id: `dentate-${S}`, system: 'cerebellar', name: `Dentate nucleus — ${sw}`, side: S, pts: sphereSamples(dn, [4, 6, 3.5]),
      svc: [{ t: 'coord', body: S, part: 'limbs' }], threshold: 0.3, color: '#741b47', info: 'Main output of the lateral cerebellum (to contralateral VL thalamus via SCP).',
      render: { type: 'ellipsoid', center: dn, radii: [4, 6, 3.5] } });
    const lab = mir([36, -30, -45], S);
    out.push({ kind: 'zone', id: `labyrinth-${S}`, system: 'cn8', name: `Inner ear (cochlea & labyrinth) — ${sw}`, side: S, pts: sphereSamples(lab, [4, 4, 4]),
      svc: [{ t: 'fn', code: 'hearing', side: S }, { t: 'fn', code: 'vertigo', side: S }, { t: 'fn', code: 'nystagmus', side: S }, { t: 'fn', code: 'tinnitus', side: S }],
      threshold: 0.3, color: '#76a5af', info: 'Supplied by the labyrinthine (internal auditory) artery, usually from AICA — hence acute deafness + vertigo in AICA infarction.',
      render: { type: 'ellipsoid', center: lab, radii: [4, 4, 4] } });
    const hyp = mir(LM.hypothal, S);
    out.push({ kind: 'zone', id: `hypothal-${S}`, system: 'autonomic', name: `Hypothalamus — ${sw}`, side: S, pts: sphereSamples(hyp, [3, 4, 3]),
      svc: [{ t: 'fn', code: 'arousal', side: S, weight: 0.3 }], threshold: 0.4, color: '#f4cccc', info: 'Origin of the central sympathetic pathway; endocrine and autonomic control.',
      render: { type: 'ellipsoid', center: hyp, radii: [3, 4, 3] } });
  }
  return out;
}

export function sphereSamples(c: V3, r: V3, n = 3): V3[] {
  const pts: V3[] = [];
  for (let i = -n; i <= n; i++) for (let j = -n; j <= n; j++) for (let k = -n; k <= n; k++) {
    const u = i / n, v = j / n, w = k / n;
    if (u * u + v * v + w * w <= 1.0001) pts.push([c[0] + u * r[0], c[1] + v * r[1], c[2] + w * r[2]]);
  }
  return pts;
}

/** cortical functional-area zones (vertex subsample) — the fibers already encode M1/S1/V1 effects. */
export function cortexZones(cortex: CortexData, dominant: Side = 'L'): Zone[] {
  const out: Zone[] = [];
  for (const S of ['L', 'R'] as Side[]) {
    const h = cortex[S];
    const buckets = new Map<CorticalArea, V3[]>();
    for (let i = 0; i < h.n; i += 2) {
      const x = h.pos[3 * i], y = h.pos[3 * i + 1], z = h.pos[3 * i + 2];
      const a = areaOf(h.label[i], x, y, z);
      if (a === 'other') continue;
      (buckets.get(a) ?? buckets.set(a, []).get(a)!).push([x, y, z]);
    }
    for (const [a, pts] of buckets) {
      const fns = areaFunctions(a, S, dominant);
      out.push({ kind: 'zone', id: `ctx-${a}-${S}`, system: 'cortex', name: `${AREA_INFO[a].name} — ${S === 'L' ? 'left' : 'right'}`, side: S, pts,
        svc: fns.map(code => ({ t: 'fn', code, side: S } as Service)), threshold: 0.2, minCount: a === 'S1' ? 60 : a === 'MTG' ? 45 : 30, color: AREA_INFO[a].color, info: AREA_INFO[a].fn, render: { type: 'none' } });
    }
    // somatotopic subdivisions of M1 and S1 (Penfield): a small cortical lesion gives focal weakness/sensory loss
    const B = S === 'L' ? 'R' : 'L';
    const parts: [string, number, number, (string)[]][] = [
      ['leg & foot', 0, 0.2, ['L2', 'L3', 'L4', 'L5', 'S1', 'S2']], ['trunk', 0.2, 0.27, ['T4', 'T6', 'T8', 'T10']],
      ['arm & shoulder', 0.27, 0.4, ['C5', 'C6', 'C7']], ['hand', 0.4, 0.55, ['C8', 'T1']], ['face', 0.55, 0.72, ['face-lower']], ['tongue, jaw & larynx', 0.72, 1.01, ['tongue']]];
    for (const area of ['M1', 'S1'] as const) for (const [nm, a0, a1, targets] of parts) {
      const pts: V3[] = [];
      for (let i = 0; i < h.n; i += 2) {
        const x = h.pos[3 * i], y = h.pos[3 * i + 1], z = h.pos[3 * i + 2];
        if (areaOf(h.label[i], x, y, z) !== area) continue;
        const hc = homunculusCoord(x, z);
        if (hc >= a0 && hc < a1) pts.push([x, y, z]);
      }
      if (!pts.length) continue;
      const svc: Service[] = area === 'M1'
        ? targets.map(t => ({ t: 'umn', body: B, part: t, from: S } as Service))
        : targets.filter(t => t !== 'tongue').map(t => ({ t: 'sens', body: B, part: t === 'face-lower' ? 'V2' : t, mod: 'all' } as Service));
      out.push({ kind: 'zone', id: `ctx-${area}-${nm.replace(/[^a-z]+/g, '-')}-${S}`, system: 'cortex', name: `${area === 'M1' ? 'Primary motor' : 'Primary sensory'} cortex — ${nm} area (${S === 'L' ? 'left' : 'right'})`,
        side: S, pts, svc, threshold: 0.25, minCount: 25, color: AREA_INFO[area].color, info: AREA_INFO[area].fn, render: { type: 'none' } });
    }
  }
  return out;
}

export function allBrainstemZones(): Zone[] { return nucleusZones(SEGMENTS); }
export { ellipsoidSamples };
