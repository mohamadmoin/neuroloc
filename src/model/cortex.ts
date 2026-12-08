/**
 * Cortical model on the fsaverage6 pial surface with the Destrieux (2010) parcellation.
 * - functional areas (Broca, Wernicke, FEF, SMA, V1, …) as vertex sets
 * - homunculus coordinate for M1/S1 somatotopy (Penfield)
 * - V1 retinotopy (eccentricity antero-posterior along the calcarine; upper field -> lower bank)
 * - schematic arterial territories (ACA / MCA superior & inferior division / PCA)
 */
import { V3 } from './vec';
import type { Side, FnCode, MotorTarget, SensPart } from './anatomy';
import type { Segment } from './neuraxis';

export interface Hemi { side: Side; pos: Float32Array; label: Uint8Array; n: number; nrm?: Float32Array }
export interface CortexData { L: Hemi; R: Hemi; labels: string[] }

// Destrieux label indices (see brain.json destrieuxLabels)
export const D = {
  frontomargin: 1, occInf: 2, paracentral: 3, subcentral: 4, transvFrontopol: 5, cingAnt: 6, cingMidAnt: 7, cingMidPost: 8,
  cingPostDorsal: 9, cingPostVentral: 10, cuneus: 11, ifgOper: 12, ifgOrb: 13, ifgTri: 14, mfg: 15, sfg: 16,
  insLong: 17, insShort: 18, occMid: 19, occSup: 20, fusiform: 21, lingual: 22, parahip: 23, orbital: 24, angular: 25,
  supramarginal: 26, spl: 27, postcentral: 28, precentral: 29, precuneus: 30, rectus: 31, subcallosal: 32, heschl: 33,
  stgLat: 34, planPolar: 35, planTemp: 36, itg: 37, mtg: 38, latFisAntH: 39, latFisAntV: 40, latFisPost: 41, medialWall: 42,
  poleOcc: 43, poleTemp: 44, calcarine: 45, central: 46, cingMarg: 47, circInsAnt: 48, circInsInf: 49, circInsSup: 50,
  collatAnt: 51, collatPost: 52, sfi: 53, sfm: 54, sfs: 55, jensen: 56, intrapariet: 57, ocMidLun: 58, ocSupTrans: 59,
  occAnt: 60, octLat: 61, octMedLing: 62, orbLat: 63, orbMedOlf: 64, orbH: 65, parietoOcc: 66, pericallosal: 67,
  postcentralS: 68, precentralInf: 69, precentralSup: 70, suborbital: 71, subparietal: 72, sti: 73, sts: 74, transvTempS: 75,
} as const;

export type CorticalArea =
  | 'M1' | 'S1' | 'broca' | 'wernicke' | 'A1' | 'angular' | 'supramarginal' | 'SPL' | 'precuneus' | 'FEF' | 'SMA'
  | 'DLPFC' | 'orbitofrontal' | 'cingulateAnt' | 'cingulatePost' | 'insula' | 'temporalPole' | 'MTG' | 'ITG'
  | 'fusiform' | 'lingual' | 'parahippocampal' | 'V1' | 'occipitalLateral' | 'MT' | 'other';

export const AREA_INFO: Record<CorticalArea, { name: string; color: string; fn: string }> = {
  M1: { name: 'Primary motor cortex (precentral gyrus, BA4)', color: '#e8544e', fn: 'Contralateral voluntary movement; somatotopic (leg medial, face lateral).' },
  S1: { name: 'Primary somatosensory cortex (postcentral gyrus, BA3-1-2)', color: '#4ea3e8', fn: 'Contralateral discriminative sensation; lesions cause cortical sensory loss (astereognosis, agraphesthesia, impaired 2-point discrimination, extinction).' },
  broca: { name: "Broca's area (IFG pars opercularis & triangularis, BA44/45)", color: '#ff9f43', fn: 'Dominant: speech production/grammar — nonfluent aphasia. Nondominant: expressive prosody.' },
  wernicke: { name: "Wernicke's area (posterior STG / planum temporale, BA22)", color: '#feca57', fn: 'Dominant: language comprehension — fluent aphasia with paraphasias. Nondominant: receptive prosody.' },
  A1: { name: "Primary auditory cortex (Heschl's gyrus)", color: '#c8d6e5', fn: 'Bilateral input; unilateral lesions rarely cause deafness; bilateral -> cortical deafness / auditory agnosia.' },
  angular: { name: 'Angular gyrus (BA39)', color: '#10ac84', fn: 'Dominant: reading/writing/calculation (Gerstmann; alexia with agraphia).' },
  supramarginal: { name: 'Supramarginal gyrus (BA40)', color: '#1dd1a1', fn: 'Dominant: praxis, phonological working memory (conduction aphasia). Nondominant: spatial attention.' },
  SPL: { name: 'Superior parietal lobule & intraparietal sulcus', color: '#48dbfb', fn: 'Visuomotor reaching (optic ataxia), spatial attention; bilateral parieto-occipital -> Bálint syndrome.' },
  precuneus: { name: 'Precuneus', color: '#0abde3', fn: 'Visuospatial imagery, self-referential processing.' },
  FEF: { name: 'Frontal eye field (BA8)', color: '#f368e0', fn: 'Contralateral voluntary saccades; destructive lesion -> eyes deviate TOWARD the lesion.' },
  SMA: { name: 'Supplementary motor area (medial BA6)', color: '#ff6b6b', fn: 'Motor initiation/sequencing; dominant SMA -> transcortical motor aphasia; alien hand; contralateral grasp.' },
  DLPFC: { name: 'Dorsolateral prefrontal cortex', color: '#c56cf0', fn: 'Executive function, working memory; abulia, perseveration.' },
  orbitofrontal: { name: 'Orbitofrontal cortex', color: '#a29bfe', fn: 'Social behavior, inhibition; lesions -> disinhibition; olfactory proximity (anosmia with subfrontal masses).' },
  cingulateAnt: { name: 'Anterior cingulate', color: '#e056fd', fn: 'Motivation; bilateral -> akinetic mutism.' },
  cingulatePost: { name: 'Posterior cingulate / retrosplenial', color: '#be2edd', fn: 'Memory network (retrosplenial amnesia).' },
  insula: { name: 'Insula', color: '#ffbe76', fn: 'Speech planning (apraxia of speech), interoception, autonomic control, taste.' },
  temporalPole: { name: 'Temporal pole', color: '#badc58', fn: 'Semantic memory (semantic dementia).' },
  MTG: { name: 'Middle temporal gyrus', color: '#6ab04c', fn: 'Lexical-semantic processing.' },
  ITG: { name: 'Inferior temporal gyrus', color: '#7ed6df', fn: 'Ventral visual stream (object recognition).' },
  fusiform: { name: 'Fusiform gyrus', color: '#22a6b3', fn: 'Face (right > left) and word-form (left) recognition; prosopagnosia; with lingual, achromatopsia (V4).' },
  lingual: { name: 'Lingual gyrus (lower bank of calcarine & ventral occipital)', color: '#30336b', fn: 'Upper visual field (V1/V2 ventral); color (V4).' },
  parahippocampal: { name: 'Parahippocampal gyrus & medial temporal lobe', color: '#95afc0', fn: 'Memory, topographic orientation.' },
  V1: { name: 'Primary visual cortex (calcarine, BA17)', color: '#686de0', fn: 'Contralateral hemifield; macula at the occipital pole; upper field on the lower bank.' },
  occipitalLateral: { name: 'Lateral occipital cortex', color: '#4834d4', fn: 'Visual association (object form).' },
  MT: { name: 'Area MT/V5 (occipitotemporal junction)', color: '#535c68', fn: 'Motion perception; bilateral -> akinetopsia.' },
  other: { name: 'Other cortex', color: '#999999', fn: '' },
};

/** classify one vertex into a functional area */
export function areaOf(lab: number, x: number, y: number, z: number): CorticalArea {
  const ax = Math.abs(x);
  switch (lab) {
    case D.precentral: return 'M1';
    case D.postcentral: return 'S1';
    case D.paracentral: return y > -27 ? 'M1' : 'S1';
    case D.central: return 'M1';
    case D.ifgOper: case D.ifgTri: return 'broca';
    case D.planTemp: return 'wernicke';
    case D.stgLat: return y < -22 ? 'wernicke' : 'MTG';
    case D.latFisPost: return y < -25 ? 'supramarginal' : 'insula';
    case D.heschl: case D.transvTempS: return 'A1';
    case D.angular: return 'angular';
    case D.supramarginal: case D.jensen: return 'supramarginal';
    case D.spl: case D.intrapariet: case D.postcentralS: return 'SPL';
    case D.precuneus: case D.subparietal: return 'precuneus';
    case D.mfg: case D.sfm: return (y > -14 && y < 12 && z > 30) ? 'FEF' : 'DLPFC';
    case D.precentralSup: return (y < 10 && z > 35) ? 'FEF' : 'M1';
    case D.precentralInf: return 'M1';
    case D.sfg: case D.sfs: return (ax < 16 && y > -22 && y < 10) ? 'SMA' : 'DLPFC';
    case D.frontomargin: case D.transvFrontopol: case D.sfi: case D.ifgOrb: return 'DLPFC';
    case D.orbital: case D.rectus: case D.orbLat: case D.orbMedOlf: case D.orbH: case D.suborbital: case D.subcallosal: return 'orbitofrontal';
    case D.cingAnt: case D.cingMidAnt: case D.cingMidPost: case D.pericallosal: case D.cingMarg: return y > -10 ? 'cingulateAnt' : 'cingulatePost';
    case D.cingPostDorsal: case D.cingPostVentral: return 'cingulatePost';
    case D.insShort: case D.circInsAnt: case D.circInsSup: case D.latFisAntH: case D.latFisAntV: return 'insula';
    case D.insLong: case D.circInsInf: return 'other';
    case D.subcentral: return 'M1';
    case D.poleTemp: case D.planPolar: return 'temporalPole';
    case D.mtg: case D.sts: return (y < -66 && z < 10) ? 'MT' : (y < -50 && z > 10) ? 'angular' : 'MTG';
    case D.itg: case D.sti: return 'ITG';
    case D.fusiform: case D.octLat: return 'fusiform';
    case D.lingual: case D.octMedLing: return 'lingual';
    case D.parahip: case D.collatAnt: case D.collatPost: return 'parahippocampal';
    case D.calcarine: case D.poleOcc: return 'V1';
    case D.cuneus: return 'V1';
    case D.occAnt: return 'MT';
    case D.occMid: case D.occSup: case D.occInf: case D.ocMidLun: case D.ocSupTrans: case D.parietoOcc: return 'occipitalLateral';
    default: return 'other';
  }
}

// ------------------------------------------------------------------ homunculus
/** 0 = medial (foot/perineum on the medial surface) .. 1 = lateral-inferior (pharynx/larynx). */
export function homunculusCoord(x: number, z: number): number {
  const ax = Math.abs(x);
  const ang = Math.atan2(ax, Math.max(z - 5, 1)); // radians from vertical
  return Math.min(1, Math.max(0, ang / 1.45));
}

const SEG_H: Partial<Record<string, number>> = {
  C2: 0.27, C3: 0.27, C4: 0.28, C5: 0.31, C6: 0.35, C7: 0.39, C8: 0.44, T1: 0.46,
  T2: 0.26, T3: 0.255, T4: 0.25, T5: 0.245, T6: 0.24, T7: 0.235, T8: 0.23, T9: 0.225, T10: 0.22, T11: 0.215, T12: 0.21,
  L1: 0.2, L2: 0.17, L3: 0.15, L4: 0.12, L5: 0.08, S1: 0.06, S2: 0.04, S3: 0.03, S4: 0.02, S5: 0.015, Co: 0.01,
  'face-upper': 0.58, 'face-lower': 0.67, jaw: 0.74, tongue: 0.79, 'palate-pharynx-larynx': 0.88, 'scm-trapezius': 0.28,
  V1: 0.58, V2: 0.64, V3: 0.71,
};
export const homunculusTarget = (p: MotorTarget | SensPart | Segment) => SEG_H[p] ?? 0.3;

/** pick a vertex of the given area nearest to the desired homunculus coordinate (deterministic). */
export function pickSomatotopic(h: Hemi, area: 'M1' | 'S1', target: number, jitter = 0): V3 {
  let best = -1, bd = Infinity;
  const n = h.n;
  for (let i = 0; i < n; i++) {
    const lab = h.label[i];
    const x = h.pos[3 * i], y = h.pos[3 * i + 1], z = h.pos[3 * i + 2];
    const a = areaOf(lab, x, y, z);
    if (a !== area || lab === D.central) continue;
    const hc = homunculusCoord(x, z);
    // prefer crown of gyrus (avoid deep sulcal points) via a mild z preference
    const d = Math.abs(hc - target) + 0.002 * ((i * 7919 + jitter * 104729) % 97) / 97;
    if (d < bd) { bd = d; best = i; }
  }
  return [h.pos[3 * best], h.pos[3 * best + 1], h.pos[3 * best + 2]];
}

// ------------------------------------------------------------------ V1 retinotopy
export interface V1Map { verts: V3[]; ys: number[]; bank: number[]; yPole: number; yAnt: number }

export function buildV1Map(h: Hemi): V1Map {
  // calcarine fissure line z(y) from S_calcarine vertices (median per 4 mm bin)
  const bins = new Map<number, number[]>();
  const verts: V3[] = [];
  for (let i = 0; i < h.n; i++) {
    const lab = h.label[i];
    const x = h.pos[3 * i], y = h.pos[3 * i + 1], z = h.pos[3 * i + 2];
    if (lab === D.calcarine) { const b = Math.round(y / 4); (bins.get(b) ?? bins.set(b, []).get(b)!).push(z); }
    if (lab === D.calcarine || lab === D.poleOcc || ((lab === D.cuneus || lab === D.lingual) && Math.abs(x) < 20)) verts.push([x, y, z]);
  }
  const keys = [...bins.keys()].sort((a, b) => a - b);
  const zc = keys.map(k => { const a = bins.get(k)!.sort((p, q) => p - q); return a[a.length >> 1]; });
  const zAt = (y: number) => {
    const b = y / 4;
    if (b <= keys[0]) return zc[0];
    if (b >= keys[keys.length - 1]) return zc[zc.length - 1];
    let i = 1; while (keys[i] < b) i++;
    const t = (b - keys[i - 1]) / (keys[i] - keys[i - 1]);
    return zc[i - 1] + (zc[i] - zc[i - 1]) * t;
  };
  const ys = verts.map(v => v[1]);
  const bank = verts.map(v => v[2] - zAt(v[1]));
  const sorted = ys.slice().sort((a, b) => a - b);
  return { verts, ys, bank, yPole: sorted[Math.floor(sorted.length * 0.01)], yAnt: Math.max(...keys.map(k => k * 4)) };
}

/** V1 vertex for a visual-field location in the CONTRALATERAL hemifield.
 *  ecc in degrees, polar = elevation angle in degrees (+90 upper vertical meridian). */
export function v1Target(m: V1Map, ecc: number, polar: number): V3 {
  const u = Math.log(1 + ecc / 1.5) / Math.log(1 + 90 / 1.5);
  const yT = m.yPole + (m.yAnt - m.yPole) * u;
  const width = 3 + 9 * u; // banks widen anteriorly
  const bankT = -Math.sin((polar * Math.PI) / 180) * width; // upper field -> below the fissure (lingual)
  let best = 0, bd = Infinity;
  for (let i = 0; i < m.verts.length; i++) {
    const d = (m.ys[i] - yT) ** 2 + 1.6 * (m.bank[i] - bankT) ** 2;
    if (d < bd) { bd = d; best = i; }
  }
  return m.verts[best];
}

// ------------------------------------------------------------------ arterial territories (schematic)
export type CorticalTerritory = 'ACA' | 'MCA-sup' | 'MCA-inf' | 'PCA' | 'none';

export function territoryOf(lab: number, x: number, y: number, z: number): CorticalTerritory {
  const ax = Math.abs(x);
  const area = areaOf(lab, x, y, z);
  // occipital pole (macular cortex): dual MCA/PCA supply — a single occlusion usually spares it
  if (y < -89 && ['V1', 'occipitalLateral', 'lingual'].includes(area)) return 'none';
  if (area === 'occipitalLateral' && y < -76 && ax > 26) return 'none'; // lateral occipital MCA/PCA watershed
  // PCA: occipital lobe, inferior/medial temporal surface, posterior medial parietal (cuneus/posterior precuneus)
  if (lab === D.insLong || lab === D.circInsInf) return 'MCA-inf';
  if (['V1', 'lingual', 'fusiform', 'parahippocampal', 'occipitalLateral', 'cingulatePost'].includes(area) && !(area === 'cingulatePost' && (y > -45 || z > 22))) {
    if (area === 'occipitalLateral' && ax > 40 && y > -75) return 'MCA-inf';
    return 'PCA';
  }
  if (area === 'ITG' && y < -30) return 'PCA';
  if (area === 'precuneus' && y < -52) return 'PCA';
  if (lab === D.medialWall) return z < 0 ? 'none' : y < -25 ? 'PCA' : 'ACA';
  // ACA: medial frontal & parietal surface + a strip of the dorsal convexity next to the midline
  if (['SMA', 'cingulateAnt', 'precuneus'].includes(area)) return 'ACA';
  if (area === 'cingulatePost') return 'ACA';
  if (lab === D.rectus || lab === D.orbMedOlf || lab === D.subcallosal || lab === D.paracentral || lab === D.frontomargin && ax < 15) return 'ACA';
  if (lab === D.sfg || lab === D.transvFrontopol) return ax < 30 || z > 45 ? 'ACA' : 'MCA-sup';
  if ((area === 'M1' || area === 'S1' || area === 'SPL') && ax < 22 && z > 50) return 'ACA';
  // MCA: inferior division = temporal lobe + inferior parietal lobule; superior = frontal + rolandic
  if (['wernicke', 'A1', 'MTG', 'ITG', 'temporalPole', 'angular', 'MT'].includes(area)) return 'MCA-inf';
  if (area === 'supramarginal') return y < -38 ? 'MCA-inf' : 'MCA-sup';
  if (area === 'SPL') return y < -55 ? 'MCA-inf' : 'MCA-sup';
  if (area === 'insula') return lab === D.insLong || lab === D.circInsInf ? 'MCA-inf' : 'MCA-sup';
  return 'MCA-sup';
}

/** cortical deficits contributed by damaged area fraction (beyond what fibers encode). */
export function areaFunctions(area: CorticalArea, side: Side, dominant: Side = 'L'): FnCode[] {
  const dom = side === dominant;
  switch (area) {
    case 'broca': return dom ? ['aphasia-fluency', 'aphasia-repetition', 'apraxia-speech'] : ['aprosodia-expressive'];
    case 'wernicke': return dom ? ['aphasia-comprehension', 'aphasia-repetition', 'aphasia-naming'] : ['aprosodia-receptive'];
    case 'angular': return dom ? ['alexia', 'agraphia', 'acalculia', 'finger-agnosia', 'lr-confusion', 'aphasia-naming'] : ['neglect'];
    case 'supramarginal': return dom ? ['apraxia-ideomotor', 'aphasia-repetition'] : ['neglect', 'anosognosia', 'apraxia-constructional', 'apraxia-dressing'];
    case 'SPL': return dom ? ['optic-ataxia', 'cortical-sensory', 'simultanagnosia', 'oculomotor-apraxia'] : ['neglect', 'optic-ataxia', 'apraxia-constructional', 'simultanagnosia', 'oculomotor-apraxia'];
    case 'S1': return ['cortical-sensory'];
    case 'FEF': return ['fef'];
    case 'SMA': return dom ? ['aphasia-fluency', 'abulia', 'grasp-reflex', 'alien-hand'] : ['abulia', 'grasp-reflex', 'alien-hand'];
    case 'DLPFC': return ['executive', 'abulia'];
    case 'orbitofrontal': return ['disinhibition'];
    case 'cingulateAnt': return ['abulia', 'incontinence-frontal'];
    case 'insula': return dom ? ['apraxia-speech'] : [];
    case 'fusiform': return side === 'R' ? ['prosopagnosia', 'achromatopsia'] : ['achromatopsia', 'alexia'];
    case 'lingual': return ['achromatopsia'];
    case 'MT': return ['akinetopsia'];
    case 'parahippocampal': return dom ? ['memory-verbal'] : ['memory-visual'];
    case 'A1': return ['auditory-cortex'];
    case 'temporalPole': return dom ? ['aphasia-naming'] : [];
    case 'MTG': return dom ? ['aphasia-naming', 'aphasia-comprehension'] : [];
    case 'precuneus': return [];
    case 'occipitalLateral': return side === 'R' ? ['simultanagnosia'] : ['simultanagnosia'];
    default: return [];
  }
}
