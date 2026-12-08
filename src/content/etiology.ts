import type { Etiology, SourceRef } from './types';

export interface EtiologyInfo {
  label: string;
  /** deficit severity over time, normalized 0..1, sampled at t = 0, 1, … 9 (time axis described by `axis`) */
  curve: number[];
  axis: string;
  tempo: string;
  shape: string;
  hallmarks: string[];
  changes: string;
  source: SourceRef[];
}
const H = (w: string): SourceRef => ({ book: 'Harrison21', where: w });
const M = (w: string): SourceRef => ({ book: 'Merritt14', where: w });

export const ETIOLOGY: Record<Etiology, EtiologyInfo> = {
  ischemic: { label: 'Ischemic stroke', curve: [0, 1, 1, 0.95, 0.9, 0.8, 0.7, 0.6, 0.55, 0.5], axis: 'minutes → months', tempo: 'Sudden, maximal at onset (minutes); fluctuation/stuttering in small-vessel or large-artery disease.',
    shape: 'Respects an ARTERIAL TERRITORY — the deficit pattern maps onto one vessel.', hallmarks: ['Negative symptoms (loss of function)', 'Headache uncommon (except dissection)', 'Consciousness preserved unless brainstem/large hemispheric', 'DWI restriction within minutes'],
    changes: 'Lesion shape follows the vessel: cortical branch → wedge of cortex + white matter; perforator → small deep lacune; brainstem paramedian vs circumferential branches create the crossed syndromes.', source: [H('Ch 426 - Introduction to Cerebrovascular Diseases'), M('Ch 36 - Acute Ischemic Stroke')] },
  hemorrhagic: { label: 'Intracerebral hemorrhage', curve: [0, 0.6, 0.85, 1, 1, 0.95, 0.85, 0.7, 0.6, 0.5], axis: 'minutes → weeks', tempo: 'Abrupt, often worsening over minutes–hours as the hematoma expands.',
    shape: 'NOT confined to one territory; mass effect adds signs beyond the bleed (edema, herniation, hydrocephalus).', hallmarks: ['Headache, vomiting, decreased consciousness more common', 'Blood pressure often very high', 'Classic sites: putamen, thalamus, pons, cerebellum, lobar'],
    changes: 'Clinical picture = destroyed tissue + compressed neighbors; e.g. putaminal hemorrhage → capsular hemiparesis, gaze toward the lesion; cerebellar hemorrhage can compress the brainstem (neurosurgical emergency).', source: [M('Ch 39 - Intracerebral Hemorrhage'), H('Ch 428 - Intracranial Hemorrhage')] },
  demyelinating: { label: 'Demyelinating (e.g. MS, NMOSD)', curve: [0, 0.3, 0.6, 0.85, 1, 0.9, 0.6, 0.35, 0.2, 0.15], axis: 'days → weeks', tempo: 'Subacute: evolves over days, plateaus, then improves over weeks (relapse); can be progressive.',
    shape: 'Multifocal, white matter; favors optic nerves, periventricular regions, brainstem (MLF!), cerebellar peduncles, cervical cord.', hallmarks: ['Young adult', 'Bilateral INO is highly suggestive', 'Optic neuritis: painful monocular loss', 'Uhthoff phenomenon, Lhermitte sign'],
    changes: 'Small plaques hit compact tracts selectively (INO, partial cord syndromes with relative sparing of gray matter); positive phenomena (paroxysmal symptoms) possible.', source: [M('Ch 71 - Multiple Sclerosis and Related CNS Neuroimmune Diseases')] },
  neoplastic: { label: 'Tumor', curve: [0, 0.05, 0.1, 0.18, 0.28, 0.4, 0.55, 0.7, 0.85, 1], axis: 'weeks → months', tempo: 'Insidious, progressive; sudden worsening with seizure or intratumoral bleed.',
    shape: 'Ignores vascular territories; produces irritative (seizure) as well as destructive signs, and mass effect / raised ICP.', hallmarks: ['Seizures (cortical tumors)', 'Headache worse in the morning, papilledema', 'False-localizing signs (CN VI) with raised ICP'],
    changes: 'Slow growth allows remarkable compensation — large tumors may give few deficits; extra-axial tumors (meningioma, schwannoma) compress structures from outside in a characteristic sequence (e.g. CPA: VIII → VII → V).', source: [M('Ch 18 - Focal Mass Lesions')] },
  compressive: { label: 'Compression (disc, spondylosis, aneurysm, mass)', curve: [0, 0.15, 0.3, 0.45, 0.6, 0.72, 0.82, 0.9, 0.96, 1], axis: 'days → months (acute if herniation/trauma)', tempo: 'Usually progressive; acute with disc herniation, aneurysm expansion or epidural hematoma.',
    shape: 'Extrinsic: affects the OUTERMOST fibers first.', hallmarks: ['Cord: radicular pain at the level, then long-tract signs; sacral fibers (lateral) involved early', 'CN III: pupil fibers (superficial) involved early', 'Optic chiasm from below: superior bitemporal first'],
    changes: 'Extrinsic vs intrinsic is a key bedside distinction: extramedullary compression involves sacral dermatomes early, intramedullary lesions spare them (sacral sparing) and cause suspended sensory levels.', source: [H('Ch 442 - Diseases of the Spinal Cord'), { book: 'UpToDate', where: 'Third cranial nerve (oculomotor nerve) palsy in adults' }] },
  traumatic: { label: 'Trauma', curve: [0, 1, 0.95, 0.9, 0.85, 0.75, 0.65, 0.55, 0.5, 0.45], axis: 'seconds → months', tempo: 'Instantaneous; secondary injury (edema, hematoma) may worsen it over hours–days.',
    shape: 'Mechanism-dependent: hemisection (penetrating), central cord (hyperextension in spondylosis), stretch injuries (plexus, CN IV, CN VI), diffuse axonal injury.', hallmarks: ['Spinal shock: flaccid areflexia below a cord lesion for days–weeks', 'Coexisting vascular injury (carotid/vertebral dissection)'],
    changes: 'Acute cord injury initially looks LMN-like (spinal shock) even though the lesion is UMN — reflexes return and become brisk later.', source: [M('Ch 48 - Traumatic Spinal Cord Injury')] },
  infectious: { label: 'Infection', curve: [0, 0.2, 0.45, 0.7, 0.9, 1, 0.95, 0.8, 0.6, 0.45], axis: 'hours → weeks', tempo: 'Acute–subacute with fever, systemic signs; chronic in TB, fungal, syphilis.',
    shape: 'Abscess behaves like a mass; meningitis affects basal cranial nerves; syphilis targets dorsal roots/columns (tabes); HSV targets medial temporal/orbitofrontal cortex.', hallmarks: ['Fever, meningism, CSF pleocytosis', 'Multiple cranial neuropathies in basal meningitis'],
    changes: 'Think infection when the pattern is multifocal, involves meninges/basal cranial nerves, or the tempo is subacute with systemic illness.', source: [M('Ch 64 - Acute Bacterial Meningitis')] },
  inflammatory: { label: 'Inflammatory / autoimmune', curve: [0, 0.25, 0.5, 0.75, 0.95, 1, 0.9, 0.7, 0.5, 0.35], axis: 'days → weeks', tempo: 'Subacute, sometimes relapsing; responds to immunotherapy.',
    shape: 'Can be focal (Bell’s palsy, transverse myelitis, Tolosa-Hunt) or diffuse (GBS, myasthenia, myositis).', hallmarks: ['Pain is common (Tolosa-Hunt, neuralgic amyotrophy)', 'Antibody-defined syndromes (AChR, MOG, AQP4, NMDA-R)'],
    changes: 'Peripheral inflammatory disease (GBS) can mimic a cord level clinically — reflexes and the sensory/motor pattern help.', source: [M('Ch 74 - Autoimmune Encephalitis and Meningitis')] },
  degenerative: { label: 'Neurodegenerative', curve: [0, 0.03, 0.08, 0.15, 0.24, 0.35, 0.48, 0.62, 0.8, 1], axis: 'months → years', tempo: 'Insidious, relentlessly progressive.',
    shape: 'System-selective rather than anatomic-focal: ALS (UMN + LMN, sparing ocular motor & sphincters), Friedreich (dorsal columns, spinocerebellar, CST), PSP (vertical gaze, axial rigidity).', hallmarks: ['Symmetric or "system" pattern', 'No single lesion explains the findings — that IS the clue'],
    changes: 'Localize to a SYSTEM rather than a spot; the "one lesion" rule deliberately fails.', source: [M('Ch 88 - Amyotrophic Lateral Sclerosis and Motor Neuron Diseases')] },
  'metabolic-toxic': { label: 'Metabolic / toxic / nutritional', curve: [0, 0.1, 0.25, 0.42, 0.58, 0.72, 0.84, 0.92, 0.97, 1], axis: 'days → months', tempo: 'Subacute to chronic; symmetric.',
    shape: 'Symmetric, often length-dependent (polyneuropathy) or system-selective (B12: dorsal columns + CST + nerves; nitrous oxide).', hallmarks: ['Symmetry', 'Systemic clues (diet, alcohol, drugs, renal/hepatic failure)'],
    changes: 'Bilateral, symmetric, tract-selective patterns point here rather than to a focal lesion.', source: [M('Ch 128 - Malnutrition, Malabsorption, and Vitamin Deficiencies')] },
  hereditary: { label: 'Hereditary / developmental', curve: [0, 0.05, 0.12, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8], axis: 'years', tempo: 'Very slow progression or static; family history.',
    shape: 'Symmetric system degenerations; developmental lesions (Chiari/syrinx) produce characteristic central cord patterns.', hallmarks: ['Pes cavus, scoliosis', 'Family history, early onset'],
    changes: 'A syrinx expands from the center: first crossing pain/temperature fibers (cape), then anterior horns, then long tracts.', source: [M('Ch 115 - Acquired and Hereditary Myelopathies')] },
  functional: { label: 'Functional neurological disorder', curve: [0, 0.9, 0.5, 0.95, 0.4, 0.8, 0.3, 0.7, 0.5, 0.6], axis: 'variable', tempo: 'Often sudden, fluctuating, distractible.',
    shape: 'Does not follow anatomic rules: positive signs (Hoover, collapsing weakness, midline-splitting sensory loss) — diagnose on positive features, not exclusion.', hallmarks: ['Hoover sign', 'Give-way weakness', 'Inconsistency on distraction'],
    changes: 'Use positive clinical signs; neurological and functional disorders frequently coexist.', source: [M('Ch 156 - Somatic Symptom Disorders')] },
};
