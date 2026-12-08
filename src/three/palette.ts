import type { SystemId } from '../model/anatomy';
import type { PathwayId } from '../content/types';

/** Conventional atlas colors: motor red, dorsal columns violet, spinothalamic cyan, visual gold… */
export const SYSTEM_COLOR: Record<SystemId, string> = {
  cst: '#ff5a4f', cbt: '#ff8a65', dcml: '#b48cff', stt: '#33d0ff', trig: '#5ee0b0', tc: '#5aa9ff', visual: '#ffd54a',
  pupil: '#ffe27a', symp: '#ff5fd8', mlf: '#7cf29a', gaze: '#b6ffd6', cn3: '#ffcf33', cn4: '#ffa940', cn5: '#5ee0b0',
  cn6: '#ff7a45', cn7: '#ff9e7a', cn8: '#6fd3ff', 'cn9-10': '#e3e36b', cn11: '#cfa8ff', cn12: '#fff0a0',
  cerebellar: '#d96bff', scb: '#c39bff', auditory: '#8fd3ff', vestibular: '#93c47d', bg: '#ffb36b', thalamus: '#8fb4ff',
  cortex: '#cccccc', language: '#ffb86b', callosal: '#ffe0a0', root: '#f5c18a', lmn: '#f6b26b', autonomic: '#9be7ff', misc: '#bbbbbb',
};

export const SYSTEM_LABEL: Record<SystemId, string> = {
  cst: 'Corticospinal', cbt: 'Corticobulbar', dcml: 'Dorsal column–medial lemniscus', stt: 'Spinothalamic', trig: 'Trigeminal', tc: 'Thalamocortical',
  visual: 'Visual', pupil: 'Pupillary', symp: 'Oculosympathetic', mlf: 'MLF', gaze: 'Gaze control', cn3: 'CN III', cn4: 'CN IV', cn5: 'CN V', cn6: 'CN VI',
  cn7: 'CN VII', cn8: 'CN VIII', 'cn9-10': 'CN IX–X', cn11: 'CN XI', cn12: 'CN XII', cerebellar: 'Cerebellar', scb: 'Spinocerebellar', auditory: 'Auditory',
  vestibular: 'Vestibular', bg: 'Basal ganglia', thalamus: 'Thalamus', cortex: 'Cortex', language: 'Language', callosal: 'Callosal', root: 'Spinal roots',
  lmn: 'Lower motor neurons', autonomic: 'Autonomic', misc: 'Other',
};

export const PATHWAY_SYSTEMS: Record<PathwayId, { systems: SystemId[]; ids?: RegExp; zones?: RegExp }> = {
  corticospinal: { systems: ['cst'] },
  corticobulbar: { systems: ['cbt'], zones: /^(cn7-(upper|lower)|cn5-motor|n-ambiguus|cn12-nuc)-/ },
  dcml: { systems: ['dcml', 'tc'], zones: /^(gracilis|cuneatus)-/ },
  spinothalamic: { systems: ['stt', 'tc'] },
  trigeminothalamic: { systems: ['trig'], zones: /^cn5-/ },
  visual: { systems: ['visual'], zones: /^mesh-thal_LGN/ },
  'pupillary-light': { systems: ['visual', 'cn3'], ids: /^cn3-(pupil|fasc)/, zones: /^(ew|pc)/ },
  'sympathetic-oculo': { systems: ['symp'], zones: /^(hypothal|iml)-/ },
  'horizontal-gaze': { systems: ['mlf', 'gaze', 'cn6', 'cn3'], ids: /^(mlf|fef|cn6|cn3-(fasc|nerve))/, zones: /^(pprf|cn6-nuc|cn3-nuc)-/ },
  'vertical-gaze': { systems: ['gaze'], ids: /^none$/, zones: /^(rimlf|pc|cn3-nuc|cn4-nuc)/ },
  'facial-motor': { systems: ['cn7', 'cbt'], ids: /^(cn7|cbt-.-face)/, zones: /^cn7-/ },
  spinocerebellar: { systems: ['scb'] },
  'cerebellar-output': { systems: ['cerebellar'], zones: /^(dentate|rn|mesh-thal_VL|mesh-cerebellum|mesh-vermis)/ },
  auditory: { systems: ['cn8'], ids: /^cn8-coch/, zones: /^(cochlear|sup-olive|ic|mesh-thal_MGN|labyrinth)/ },
  vestibular: { systems: ['cn8', 'mlf'], ids: /^(cn8-vest|mlf)/, zones: /^(vest|labyrinth)/ },
  'basal-ganglia-loop': { systems: ['bg'], ids: /^none$/, zones: /^(mesh-(caudate|putamen|pallidum|thal_VA|thal_VL|substantia)|stn|sn)/ },
  'language-network': { systems: ['language', 'callosal'] },
  cn3: { systems: ['cn3'], zones: /^(cn3-nuc|ew)/ },
  cn4: { systems: ['cn4'], zones: /^cn4-nuc/ },
  cn6: { systems: ['cn6'], zones: /^cn6-nuc/ },
  cn5: { systems: ['trig'], zones: /^cn5-/ },
  'cn9-10': { systems: ['cn9-10'], zones: /^(n-ambiguus|nts|dmn-x)/ },
  cn11: { systems: ['cn11'] },
  cn12: { systems: ['cn12'], zones: /^cn12-nuc/ },
};

export const MESH_COLOR: Record<string, string> = {
  thalamus: '#8fb4ff', caudate: '#ffb36b', putamen: '#ff9a76', pallidum: '#ff7f6b', hippocampus: '#ffd966', amygdala: '#ffe08a',
  accumbens: '#ffc4a3', lateral_ventricle: '#6ec6ff', cerebellum: '#e7b9c9', vermis: '#d9a3b8', red_nucleus: '#e04848', substantia_nigra: '#3a3a44',
  thal_AV: '#cfe0ff', thal_LP: '#b7a6ff', thal_VA: '#a6d8ff', thal_VL: '#8de0b0', thal_VPL: '#6fa8dc', thal_IL: '#a4c2f4', thal_MD: '#c9daf8',
  thal_LGN: '#ffd54a', thal_MGN: '#8fd3ff', thal_pulvinar: '#b4a7d6', brainstem_atlas: '#999999',
};
