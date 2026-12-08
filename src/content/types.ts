/**
 * Shared content schema for NeuroLoc.
 * Content files (curriculum, flashcards, cases, syndromes, PNS) are plain typed data
 * so `npm run typecheck` validates them. Every clinical claim should carry a SourceRef.
 */

/** Where a fact comes from. Prefer the locally available books. */
export interface SourceRef {
  book: 'Merritt14' | 'Harrison21' | 'UpToDate' | 'Blumenfeld3' | 'Snell7' | 'Paper' | 'Web';
  /** e.g. "Ch 3 - Neurologic History Taking, Localization, and Differential Diagnosis" or UpToDate topic title */
  where: string;
  /** optional precise note: section heading, table number, DOI, URL */
  detail?: string;
}

/** Curriculum module ids (the roadmap). Order here = recommended order. */
export type ModuleId =
  | 'm0-principles'      // levels of the neuraxis, UMN vs LMN, temporal profile, "one lesion" rule
  | 'm1-muscle-nmj'      // myopathy & neuromuscular junction patterns
  | 'm2-nerve-plexus'    // mononeuropathies, polyneuropathy, plexopathies
  | 'm3-roots'           // radiculopathy, dermatomes/myotomes/reflexes, cauda equina vs conus
  | 'm4-spinal-cord'     // cord anatomy & syndromes
  | 'm5-brainstem'       // brainstem anatomy, crossed syndromes, rule of 4
  | 'm6-cranial-nerves'  // CN I-XII, peripheral course syndromes (cavernous sinus, CPA, jugular foramen…)
  | 'm7-neuro-ophth'     // visual pathway & fields, pupils, ocular motor, gaze
  | 'm8-cerebellum'      // cerebellar anatomy & signs
  | 'm9-basal-ganglia-thalamus'
  | 'm10-cortex'         // lobes, language, neglect, apraxia, agnosia, disconnection syndromes
  | 'm11-vascular'       // arterial territories & stroke syndromes
  | 'm12-coma-herniation'
  | 'm13-integration';   // mixed cases, interleaved practice

/** Ids of lesion presets implemented by the 3D lesion engine (src/model/presets.ts). */
export type PresetId =
  // --- cerebral vascular / cortical
  | 'mca-stem-l' | 'mca-stem-r' | 'mca-sup-l' | 'mca-sup-r' | 'mca-inf-l' | 'mca-inf-r'
  | 'aca-l' | 'aca-r' | 'pca-l' | 'pca-r' | 'pca-bilateral' | 'acha-l'
  | 'broca' | 'wernicke' | 'conduction-aphasia' | 'transcortical-motor' | 'transcortical-sensory'
  | 'gerstmann' | 'neglect-r-parietal' | 'alexia-without-agraphia' | 'balint' | 'prosopagnosia'
  | 'fef-l-destructive' | 'precentral-seizure-r-hand' | 'sma-l'
  // --- deep / lacunar / thalamus / basal ganglia
  | 'lacune-pure-motor' | 'lacune-pure-sensory' | 'lacune-ataxic-hemiparesis'
  | 'lacune-dysarthria-clumsy-hand' | 'lacune-sensorimotor' | 'thalamic-pain-syndrome'
  | 'hemiballismus-stn' | 'putaminal-hemorrhage' | 'thalamic-hemorrhage' | 'paramedian-thalamic-bilateral'
  // --- midbrain
  | 'weber' | 'benedikt' | 'claude' | 'parinaud' | 'top-of-basilar' | 'cn3-nucleus'
  // --- pons
  | 'millard-gubler' | 'foville' | 'raymond' | 'locked-in' | 'ino-l' | 'ino-bilateral'
  | 'one-and-a-half-l' | 'lateral-pons-aica' | 'midpons-lateral-trigeminal' | 'vi-nucleus-l'
  // --- medulla
  | 'wallenberg-l' | 'medial-medullary-l' | 'hemimedullary-l'
  // --- cerebellum
  | 'cerebellar-hemisphere-l' | 'cerebellar-vermis' | 'sca-l' | 'pica-cerebellar-l'
  // --- spinal cord
  | 'brown-sequard-c5-l' | 'brown-sequard-t8-l' | 'transection-c5' | 'transection-t4' | 'transection-t10'
  | 'central-cord-c5-c7' | 'syringomyelia' | 'anterior-cord-asa-t6' | 'posterior-cord'
  | 'scd-b12' | 'als' | 'conus-medullaris' | 'cauda-equina' | 'tabes-dorsalis'
  // --- cranial nerves / skull base / neuro-ophth
  | 'cn3-compressive-l' | 'cn3-microvascular-l' | 'cn4-l' | 'cn6-l' | 'cn7-bells-l' | 'cn7-umn-l'
  | 'horner-central-l' | 'horner-preganglionic-l' | 'horner-postganglionic-l'
  | 'cavernous-sinus-l' | 'orbital-apex-l' | 'cpa-tumor-l' | 'jugular-foramen-l' | 'cn12-peripheral-l'
  | 'optic-nerve-l' | 'junctional-scotoma-l' | 'chiasm' | 'optic-tract-l' | 'meyer-loop-l'
  | 'parietal-radiation-l' | 'occipital-macular-sparing-l' | 'occipital-pole-l'
  // --- peripheral
  | 'root-c5-l' | 'root-c6-l' | 'root-c7-l' | 'root-c8-l' | 'root-l4-l' | 'root-l5-l' | 'root-s1-l'
  | 'upper-trunk-l' | 'lower-trunk-l' | 'posterior-cord-plexus-l'
  | 'radial-spiral-groove-l' | 'median-carpal-tunnel-l' | 'ulnar-elbow-l' | 'axillary-l'
  | 'long-thoracic-l' | 'peroneal-fibular-head-l' | 'femoral-l' | 'sciatic-l' | 'tibial-tarsal-tunnel-l'
  | 'lumbosacral-plexus-l'
  // --- diffuse / generalized patterns
  | 'myasthenia-gravis' | 'lambert-eaton' | 'myopathy-proximal' | 'polyneuropathy-length-dependent' | 'gbs-aidp';

/** Ids of animated pathways implemented in the 3D scene (src/model/pathways.ts). */
export type PathwayId =
  | 'corticospinal' | 'corticobulbar' | 'dcml' | 'spinothalamic' | 'trigeminothalamic'
  | 'visual' | 'pupillary-light' | 'sympathetic-oculo' | 'horizontal-gaze' | 'vertical-gaze'
  | 'facial-motor' | 'spinocerebellar' | 'cerebellar-output' | 'auditory' | 'vestibular'
  | 'basal-ganglia-loop' | 'language-network' | 'cn3' | 'cn4' | 'cn6' | 'cn5' | 'cn9-10' | 'cn11' | 'cn12';

export type Etiology =
  | 'ischemic' | 'hemorrhagic' | 'demyelinating' | 'neoplastic' | 'compressive'
  | 'traumatic' | 'infectious' | 'inflammatory' | 'degenerative' | 'metabolic-toxic'
  | 'hereditary' | 'functional';

// ---------------------------------------------------------------- curriculum

export interface Reading { source: SourceRef; why?: string; minutes?: number }

export interface CurriculumModule {
  id: ModuleId;
  title: string;
  /** one-line hook shown on the roadmap card */
  summary: string;
  prerequisites: ModuleId[];
  /** Bloom-style measurable objectives ("Predict…", "Distinguish…", "Localize…") */
  objectives: string[];
  /** core concepts / mental models to master, short */
  keyConcepts: { term: string; explanation: string; source?: SourceRef }[];
  /** 3D activities that use the app */
  explore: { pathways: PathwayId[]; presets: PresetId[] };
  readings: Reading[];
  /** high-yield pearls & classic pitfalls */
  pearls: string[];
  pitfalls: string[];
  /** estimated study hours for first pass */
  hours: number;
  /** checkpoint: what "mastery" means before moving on */
  masteryCriteria: string;
}

export interface StudyPlanWeek { week: number; focus: string; modules: ModuleId[]; tasks: string[] }

export interface LearningPrinciple {
  id: string;
  name: string;
  /** what the science says, 2-4 sentences, plain language */
  evidence: string;
  /** how NeuroLoc implements it */
  inApp: string;
  /** what the learner should do */
  howToUse: string;
  citations: SourceRef[];
}

// ---------------------------------------------------------------- flashcards

export interface Flashcard {
  id: string;               // stable, kebab-case, unique
  module: ModuleId;
  /** front: a question that forces retrieval (not recognition) */
  front: string;
  /** back: the answer, concise; may include a one-line "why" */
  back: string;
  /** optional mechanism / elaboration shown after the answer */
  why?: string;
  tags?: string[];
  /** link to a 3D view */
  preset?: PresetId;
  pathway?: PathwayId;
  source: SourceRef;
}

// ---------------------------------------------------------------- cases

export type NeuraxisLevel =
  | 'muscle' | 'nmj' | 'peripheral-nerve' | 'plexus' | 'root' | 'anterior-horn'
  | 'spinal-cord' | 'medulla' | 'pons' | 'midbrain' | 'cerebellum'
  | 'thalamus' | 'basal-ganglia' | 'internal-capsule' | 'subcortical-white-matter' | 'cortex'
  | 'multifocal' | 'diffuse';

export interface CaseStep {
  /** the question shown to the learner */
  prompt: string;
  /** multiple choice options; exactly one correct unless multi=true */
  options: { text: string; correct: boolean; feedback: string }[];
  multi?: boolean;
}

export interface ClinicalCase {
  id: string;
  title: string;            // neutral, does not give away the answer
  module: ModuleId;
  difficulty: 1 | 2 | 3;    // 1 = worked example, 2 = partially guided, 3 = independent
  vignette: string;         // history
  exam: string[];           // examination findings, one per line
  /** progressive reasoning steps: e.g. 1) UMN vs LMN 2) level 3) side 4) exact site 5) vessel/etiology */
  steps: CaseStep[];
  answer: {
    level: NeuraxisLevel;
    side: 'left' | 'right' | 'bilateral' | 'midline' | 'none';
    site: string;           // precise anatomical site
    preset?: PresetId;      // 3D reveal
    etiology?: Etiology;
    vessel?: string;
  };
  /** the full worked explanation: why each finding localizes */
  explanation: string;
  /** finding -> structure mapping, the core of localization */
  findingMap: { finding: string; structure: string; why: string }[];
  differential?: string[];
  pearls?: string[];
  source: SourceRef[];
}

// ---------------------------------------------------------------- syndromes library

export interface SyndromeNote {
  preset: PresetId;
  name: string;
  aka?: string[];
  level: NeuraxisLevel;
  /** typical vascular supply / vessel, if vascular */
  vessel?: string;
  structures: { structure: string; deficit: string }[];
  /** canonical clinical picture, each item a finding */
  findings: string[];
  /** usual causes, ordered by frequency */
  causes: string[];
  /** how the etiology changes the picture (e.g. compressive vs ischemic CN III) */
  etiologyNotes?: string[];
  pearls: string[];
  /** a one-sentence mnemonic / memory hook if a good one exists */
  mnemonic?: string;
  sources: SourceRef[];
}

// ---------------------------------------------------------------- peripheral nervous system

export type Root =
  | 'C1' | 'C2' | 'C3' | 'C4' | 'C5' | 'C6' | 'C7' | 'C8' | 'T1' | 'T2' | 'T3' | 'T4' | 'T5' | 'T6'
  | 'T7' | 'T8' | 'T9' | 'T10' | 'T11' | 'T12' | 'L1' | 'L2' | 'L3' | 'L4' | 'L5'
  | 'S1' | 'S2' | 'S3' | 'S4' | 'S5';

export interface Muscle {
  id: string;
  name: string;
  action: string;
  /** clinical test, how to examine */
  test: string;
  /** roots, primary first; mark the dominant root(s) in primaryRoots */
  roots: Root[];
  primaryRoots: Root[];
  nerve: string;            // id of PeripheralNerve
  /** plexus path, e.g. ['upper-trunk','posterior-division','posterior-cord'] */
  plexusPath?: string[];
  region: 'neck' | 'shoulder' | 'arm' | 'forearm' | 'hand' | 'trunk' | 'hip' | 'thigh' | 'leg' | 'foot';
}

export interface PeripheralNerve {
  id: string;
  name: string;
  roots: Root[];
  plexus?: 'brachial' | 'lumbosacral' | 'cervical' | 'none';
  /** branches in proximal-to-distal order; used to localize along the nerve */
  course: { site: string; branchesHere: string[]; muscles: string[] }[];
  sensoryTerritory: string;
  commonLesionSites: { site: string; clues: string; causes: string }[];
  source: SourceRef;
}

export interface RootInfo {
  root: Root;
  dermatome: string;          // area, with ASIA key sensory point
  asiaKeyPoint?: string;
  myotome: string[];          // key muscles
  asiaKeyMuscle?: string;
  reflex?: string;
  painPattern?: string;
  commonCause?: string;
}

export interface ReflexInfo { name: string; roots: Root[]; nerve: string; notes?: string }
