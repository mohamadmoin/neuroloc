/**
 * NeuroLoc — peripheral nervous system data (roots, reflexes, muscles, nerves, plexuses,
 * localization rules).
 *
 * Root values follow the MRC/Guarantors of Brain "Aids to the Examination of the Peripheral
 * Nervous System" convention; ASIA key sensory points / key muscles follow ISNCSCI (2019 rev).
 * Clinical statements are paraphrased from the locally available UpToDate topics, Merritt's
 * Neurology (14e) and Harrison's (21e); sources are attached as SourceRef.
 *
 * Conventions
 *  - All ids are kebab-case.
 *  - Muscle.roots lists the dominant root(s) first (= primaryRoots), then the minor roots in
 *    rostro-caudal order.
 *  - Muscle.plexusPath (brachial plexus muscles only) = every plexus element that carries the
 *    muscle's fibres, ordered roots → trunks → divisions → cords. Ids match the node ids in
 *    `plexus.brachial`. 'root-direct' marks branches that leave the ventral rami before the
 *    trunks form (dorsal scapular, long thoracic).
 *  - PeripheralNerve.course[].muscles contains Muscle ids only (minor muscles that are not in
 *    the `muscles` table are named in branchesHere instead).
 */
import type { Muscle, PeripheralNerve, ReflexInfo, Root, RootInfo, SourceRef } from './types';

// ---------------------------------------------------------------- sources

const UTD_UE: SourceRef = { book: 'UpToDate', where: 'Overview of upper extremity peripheral nerve syndromes' };
const UTD_LE: SourceRef = { book: 'UpToDate', where: 'Overview of lower extremity peripheral nerve syndromes' };
const UTD_BP: SourceRef = { book: 'UpToDate', where: 'Brachial plexus syndromes' };
const UTD_LSP: SourceRef = { book: 'UpToDate', where: 'Lumbosacral plexus syndromes' };
const UTD_CR: SourceRef = { book: 'UpToDate', where: 'Clinical features and diagnosis of cervical radiculopathy' };
const UTD_LR: SourceRef = { book: 'UpToDate', where: 'Acute lumbosacral radiculopathy: Etiology, clinical features, and diagnosis' };
const UTD_SC: SourceRef = { book: 'UpToDate', where: 'Anatomy and localization of spinal cord disorders' };
const M90: SourceRef = { book: 'Merritt14', where: 'Ch 90 - Mononeuropathies and Compression Neuropathies' };
const H446: SourceRef = { book: 'Harrison21', where: 'Ch 446 - Peripheral Neuropathy' };
const H24: SourceRef = { book: 'Harrison21', where: 'Ch 24 - Neurologic Causes of Weakness and Paralysis' };
const AIDS: SourceRef = {
  book: 'Web',
  where: 'Aids to the Examination of the Peripheral Nervous System (MRC / Guarantors of Brain, 5th ed)',
};

function src(base: SourceRef, detail: string): SourceRef {
  return { ...base, detail };
}

// ---------------------------------------------------------------- 1. roots / dermatomes / myotomes

export const roots: RootInfo[] = [
  {
    root: 'C1',
    dermatome: 'No dermatome: C1 usually has no (or a vestigial) dorsal root, so a C1 lesion causes no sensory loss.',
    myotome: ['Suboccipital muscles', 'Deep neck flexors/extensors (with C2–C3)', 'Geniohyoid/thyrohyoid (C1 fibres travelling with CN XII)'],
    painPattern: 'Upper cervical / suboccipital pain with mild neck flexion-extension weakness.',
    commonCause: 'Rare; craniocervical junction disease (atlantoaxial instability in rheumatoid arthritis, trauma, Chiari malformation).',
  },
  {
    root: 'C2',
    dermatome: 'Posterior scalp/occiput (greater occipital nerve = C2 dorsal ramus) and upper posterior neck. Key point: ≥1 cm lateral to the occipital protuberance (or ≥3 cm behind the ear).',
    asiaKeyPoint: 'At least 1 cm lateral to the occipital protuberance at the base of the skull (alternatively ≥3 cm behind the ear)',
    myotome: ['Neck flexors and extensors', 'Sternocleidomastoid (proprioceptive/motor contribution with CN XI)'],
    painPattern: 'Occipital headache / occipital neuralgia radiating over the posterior scalp.',
    commonCause: 'C1–C2 (atlantoaxial) facet arthropathy, occipital neuralgia, herpes zoster; disc herniation very rare.',
  },
  {
    root: 'C3',
    dermatome: 'Upper neck below the occiput, extending to the ear and angle of the jaw. Key point: supraclavicular fossa at the midclavicular line.',
    asiaKeyPoint: 'Supraclavicular fossa (posterior to the clavicle) at the midclavicular line',
    myotome: ['Neck flexors/extensors', 'Diaphragm (phrenic, C3–C5)', 'Trapezius and levator scapulae (cervical-plexus contribution)'],
    painPattern: 'Back of head and upper neck, radiating toward the ear / angle of the jaw.',
    commonCause: 'Upper cervical spondylosis (uncommon level), zoster.',
  },
  {
    root: 'C4',
    dermatome: 'Lower neck and top of the shoulder ("cape"); abuts T2 on the upper chest because C5–T1 are drawn out into the arm. Key point: over the acromioclavicular joint.',
    asiaKeyPoint: 'Over the acromioclavicular joint',
    myotome: ['Diaphragm (C4 is the dominant phrenic root)', 'Trapezius / levator scapulae (shoulder shrug)', 'Rhomboids (C4–C5)'],
    painPattern: 'Mid/lower neck and top of the shoulder; weakness of shoulder elevation.',
    commonCause: 'C3–C4 spondylosis/disc; high cervical cord or root lesions threaten diaphragm function ("C3, 4, 5 keep the diaphragm alive").',
  },
  {
    root: 'C5',
    dermatome: 'Lateral upper arm (over the deltoid) to the lateral elbow. Key point: lateral (radial) side of the antecubital fossa, just proximal to the elbow crease.',
    asiaKeyPoint: 'Lateral (radial) side of the antecubital fossa, just proximal to the elbow crease',
    myotome: ['Deltoid', 'Supraspinatus / infraspinatus', 'Rhomboids', 'Biceps / brachialis', 'Brachioradialis (C5–C6)', 'Serratus anterior (C5–C7)'],
    asiaKeyMuscle: 'Elbow flexors (biceps, brachialis)',
    reflex: 'Biceps and brachioradialis (C5–C6) reduced',
    painPattern: 'Neck, shoulder and scapula, sometimes lateral upper arm; shoulder abduction/external rotation and elbow flexion weakness.',
    commonCause: 'C4–C5 disc herniation or foraminal spondylosis; post-decompression "C5 palsy"; neuralgic amyotrophy is the key mimic.',
  },
  {
    root: 'C6',
    dermatome: 'Lateral forearm, thumb and index finger. Key point: dorsal surface of the proximal phalanx of the thumb.',
    asiaKeyPoint: 'Thumb, dorsal surface, proximal phalanx',
    myotome: ['Biceps / brachioradialis', 'Wrist extensors (ECRL/ECRB)', 'Pronator teres (C6 but not C5)', 'Supinator', 'Deltoid / spinati (with C5)', 'Serratus anterior'],
    asiaKeyMuscle: 'Wrist extensors (extensor carpi radialis longus and brevis)',
    reflex: 'Biceps and brachioradialis reduced (triceps occasionally)',
    painPattern: 'Neck → shoulder → lateral arm and forearm → thumb and index finger.',
    commonCause: 'C5–C6 disc herniation or spondylosis — second most common cervical radiculopathy.',
  },
  {
    root: 'C7',
    dermatome: 'Middle finger and the dorsal mid forearm/hand. Key point: dorsal surface of the proximal phalanx of the middle finger.',
    asiaKeyPoint: 'Middle finger, dorsal surface, proximal phalanx',
    myotome: ['Triceps', 'Flexor carpi radialis', 'Pronator teres', 'Wrist/finger extensors (EDC, ECU, C7–C8)', 'Latissimus dorsi'],
    asiaKeyMuscle: 'Elbow extensors (triceps)',
    reflex: 'Triceps reduced',
    painPattern: 'Neck, shoulder and medial scapular pain radiating down the dorsal forearm to the middle finger.',
    commonCause: 'C6–C7 disc herniation or spondylosis — the most common cervical radiculopathy.',
  },
  {
    root: 'C8',
    dermatome: 'Little finger, ulnar hand and distal medial forearm. Key point: dorsal surface of the proximal phalanx of the little finger.',
    asiaKeyPoint: 'Little finger, dorsal surface, proximal phalanx',
    myotome: ['Long finger flexors (FDP, FDS)', 'Flexor pollicis longus', 'Radial-C8 extensors (EIP, EPL, ECU)', 'Flexor carpi ulnaris', 'Intrinsic hand muscles (with T1)'],
    asiaKeyMuscle: 'Finger flexors (flexor digitorum profundus to the middle finger)',
    reflex: 'Finger flexor reflex (unreliable); triceps may be mildly reduced',
    painPattern: 'Medial forearm and hand, ring and little fingers, ± neck/shoulder.',
    commonCause: 'C7–T1 disc/spondylosis (less common); Pancoast tumour; cervical rib. Main mimics: ulnar neuropathy and lower trunk plexopathy.',
  },
  {
    root: 'T1',
    dermatome: 'Medial arm and proximal medial forearm. Key point: medial (ulnar) side of the antecubital fossa, just proximal to the medial epicondyle.',
    asiaKeyPoint: 'Medial (ulnar) side of the antecubital fossa, just proximal to the medial epicondyle of the humerus',
    myotome: ['Abductor pollicis brevis', 'First dorsal interosseous and other interossei', 'Abductor digiti minimi', 'Preganglionic oculosympathetic outflow (Horner if T1 root involved)'],
    asiaKeyMuscle: 'Small finger abductor (abductor digiti minimi)',
    reflex: 'None',
    painPattern: 'Medial arm, axilla and medial forearm.',
    commonCause: 'Disc herniation uncommon (first rib limits motion); Pancoast tumour, cervical rib/band (neurogenic thoracic outlet), traction avulsion (C8–T1 most avulsion-prone).',
  },
  {
    root: 'T2',
    dermatome: 'Apex of the axilla, upper anterior chest and medial upper arm (intercostobrachial nerve).',
    asiaKeyPoint: 'Apex of the axilla',
    myotome: ['Upper intercostal muscles'],
    painPattern: 'Axillary and upper chest band.',
    commonCause: 'Herpes zoster, apical tumour; thoracic disc herniation is rare.',
  },
  {
    root: 'T3',
    dermatome: 'Chest band at the third intercostal space.',
    asiaKeyPoint: 'Midclavicular line, third intercostal space',
    myotome: ['Intercostal muscles (T3)'],
    painPattern: 'Band-like chest-wall pain.',
    commonCause: 'Herpes zoster, diabetic thoracic radiculoneuropathy, spinal tumour/metastasis.',
  },
  {
    root: 'T4',
    dermatome: 'Chest band at the nipple line.',
    asiaKeyPoint: 'Midclavicular line, fourth intercostal space (nipple line)',
    myotome: ['Intercostal muscles (T4)'],
    painPattern: 'Band-like pain at nipple level (can mimic angina or breast pain).',
    commonCause: 'Herpes zoster, diabetic thoracic radiculoneuropathy, metastasis.',
  },
  {
    root: 'T5',
    dermatome: 'Chest band between nipple line and xiphisternum.',
    asiaKeyPoint: 'Midclavicular line, fifth intercostal space (midway between T4 and T6)',
    myotome: ['Intercostal muscles (T5)'],
    painPattern: 'Band-like chest pain.',
    commonCause: 'Herpes zoster, diabetic thoracic radiculoneuropathy, metastasis.',
  },
  {
    root: 'T6',
    dermatome: 'Band at the level of the xiphisternum.',
    asiaKeyPoint: 'Midclavicular line at the level of the xiphisternum',
    myotome: ['Intercostal muscles (T6)', 'Upper abdominal wall'],
    painPattern: 'Band-like lower chest / epigastric pain.',
    commonCause: 'Herpes zoster, diabetic thoracic radiculoneuropathy, metastasis.',
  },
  {
    root: 'T7',
    dermatome: 'Upper abdominal band, about a quarter of the way from xiphisternum to umbilicus.',
    asiaKeyPoint: 'Midclavicular line, midway between T6 and T8 key points',
    myotome: ['Intercostals (T7)', 'Upper rectus abdominis and obliques'],
    painPattern: 'Band-like upper abdominal pain (may mimic visceral disease).',
    commonCause: 'Diabetic thoracoabdominal radiculoneuropathy, herpes zoster.',
  },
  {
    root: 'T8',
    dermatome: 'Abdominal band halfway between xiphisternum and umbilicus.',
    asiaKeyPoint: 'Midclavicular line, midway between T6 and T10 key points',
    myotome: ['Rectus abdominis and obliques (T8)'],
    reflex: 'Upper abdominal reflex (T8–T10)',
    painPattern: 'Band-like abdominal pain.',
    commonCause: 'Diabetic thoracoabdominal radiculoneuropathy, herpes zoster.',
  },
  {
    root: 'T9',
    dermatome: 'Abdominal band three-quarters of the way from xiphisternum to umbilicus.',
    asiaKeyPoint: 'Midclavicular line, midway between T8 and T10 key points',
    myotome: ['Rectus abdominis and obliques (T9)'],
    reflex: 'Upper abdominal reflex (T8–T10)',
    painPattern: 'Band-like abdominal pain.',
    commonCause: 'Diabetic thoracoabdominal radiculoneuropathy, herpes zoster.',
  },
  {
    root: 'T10',
    dermatome: 'Band at the umbilicus.',
    asiaKeyPoint: 'Midclavicular line at the level of the umbilicus',
    myotome: ['Rectus abdominis and obliques (T10)'],
    reflex: 'Abdominal reflexes (upper T8–T10 / lower T10–T12); Beevor sign with lesions at ~T10',
    painPattern: 'Band-like periumbilical pain.',
    commonCause: 'Diabetic thoracoabdominal radiculoneuropathy, herpes zoster; cord lesion at T10 gives an umbilical sensory level.',
  },
  {
    root: 'T11',
    dermatome: 'Lower abdominal band between umbilicus and inguinal ligament.',
    asiaKeyPoint: 'Midclavicular line, midway between T10 and T12 key points',
    myotome: ['Lower rectus abdominis and obliques (T11)'],
    reflex: 'Lower abdominal reflex (T10–T12)',
    painPattern: 'Band-like lower abdominal / flank pain.',
    commonCause: 'Diabetic thoracoabdominal radiculoneuropathy, herpes zoster.',
  },
  {
    root: 'T12',
    dermatome: 'Band along the inguinal ligament / suprapubic region.',
    asiaKeyPoint: 'Midclavicular line at the midpoint of the inguinal ligament',
    myotome: ['Lowest abdominal wall (T12, subcostal nerve)'],
    reflex: 'Lower abdominal reflex (T10–T12)',
    painPattern: 'Flank → groin pain.',
    commonCause: 'Herpes zoster, thoracolumbar junction disc/fracture.',
  },
  {
    root: 'L1',
    dermatome: 'Groin / upper anterior thigh just below the inguinal ligament (iliohypogastric, ilioinguinal, genitofemoral territories).',
    asiaKeyPoint: 'Half the distance between the T12 and L2 key sensory points',
    myotome: ['Iliopsoas (minor contribution)', 'Lowest internal oblique / transversus abdominis'],
    reflex: 'Cremasteric (L1–L2)',
    painPattern: 'Groin pain.',
    commonCause: 'Rare as an isolated radiculopathy; upper lumbar disc/stenosis; ilioinguinal or genitofemoral neuropathy is the mimic.',
  },
  {
    root: 'L2',
    dermatome: 'Anterior and upper medial thigh. Key point: anteromedial thigh at the midpoint between the inguinal ligament midpoint and the medial femoral condyle.',
    asiaKeyPoint: 'Anterior-medial thigh, midpoint of a line between the midpoint of the inguinal ligament (T12) and the medial femoral condyle',
    myotome: ['Iliopsoas', 'Hip adductors', 'Quadriceps (minor)', 'Sartorius'],
    asiaKeyMuscle: 'Hip flexors (iliopsoas)',
    reflex: 'Cremasteric (L1–L2); patellar contribution (L2–L4)',
    painPattern: 'Back pain radiating to the groin and anterior thigh.',
    commonCause: 'Upper lumbar disc or stenosis in older patients; L2–L4 roots usually considered as a group (overlapping innervation); diabetic radiculoplexus neuropathy is the key mimic.',
  },
  {
    root: 'L3',
    dermatome: 'Anterior thigh descending obliquely to the medial knee. Key point: medial femoral condyle.',
    asiaKeyPoint: 'Medial femoral condyle above the knee',
    myotome: ['Quadriceps', 'Hip adductors', 'Iliopsoas'],
    asiaKeyMuscle: 'Knee extensors (quadriceps)',
    reflex: 'Patellar (L2–L4) and adductor reflexes reduced',
    painPattern: 'Back → anterior thigh → medial knee.',
    commonCause: 'L2–L3 / L3–L4 disc or lateral recess / foraminal stenosis (older patients).',
  },
  {
    root: 'L4',
    dermatome: 'Anterior knee, medial shin to the medial malleolus and medial foot. Key point: medial malleolus.',
    asiaKeyPoint: 'Medial malleolus',
    myotome: ['Tibialis anterior', 'Quadriceps', 'Hip adductors', 'Tibialis posterior (L4–L5)'],
    asiaKeyMuscle: 'Ankle dorsiflexors (tibialis anterior)',
    reflex: 'Patellar (mainly L4) reduced',
    painPattern: 'Back → anterior thigh → knee → medial shin.',
    commonCause: 'L3–L4 paracentral disc or L4–L5 foraminal disc; lumbar stenosis.',
  },
  {
    root: 'L5',
    dermatome: 'Lateral leg, dorsum of foot and great toe; first dorsal web space is the most reliable spot. Key point: dorsum of foot at the third MTP joint.',
    asiaKeyPoint: 'Dorsum of the foot at the third metatarsophalangeal joint',
    myotome: ['Extensor hallucis longus', 'Tibialis anterior / EDL / EDB', 'Peronei', 'Tibialis posterior (inversion)', 'Gluteus medius/minimus and TFL (hip abduction, internal rotation)', 'Medial hamstrings'],
    asiaKeyMuscle: 'Long toe extensors (extensor hallucis longus)',
    reflex: 'No routine reflex; medial (internal) hamstring reflex may be reduced',
    painPattern: 'Back/buttock → lateral thigh → lateral leg → dorsum of foot and great toe.',
    commonCause: 'L4–L5 paracentral disc herniation (or L5–S1 foraminal); degenerative spondylolisthesis — L5 is the most common lumbosacral radiculopathy.',
  },
  {
    root: 'S1',
    dermatome: 'Posterior calf, lateral foot and sole, little toe. Key point: lateral heel.',
    asiaKeyPoint: 'Lateral heel (calcaneus)',
    myotome: ['Gastrocnemius / soleus', 'Gluteus maximus', 'Biceps femoris (long and short heads)', 'Flexor hallucis/digitorum longus', 'Intrinsic foot muscles', 'Peronei (L5–S1)'],
    asiaKeyMuscle: 'Ankle plantar flexors (gastrocnemius, soleus)',
    reflex: 'Achilles (ankle) reflex reduced or absent; H-reflex lost',
    painPattern: 'Buttock → posterior thigh → calf → lateral foot / sole.',
    commonCause: 'L5–S1 disc herniation.',
  },
  {
    root: 'S2',
    dermatome: 'Posterior thigh and upper calf strip. Key point: midline of the popliteal fossa.',
    asiaKeyPoint: 'Midpoint of the popliteal fossa',
    myotome: ['Intrinsic foot muscles (S1–S2)', 'Gastrocnemius (S1–S2)', 'External anal/urethral sphincters (S2–S4)', 'Detrusor (parasympathetic S2–S4)'],
    reflex: 'Bulbocavernosus and anal wink (S2–S4)',
    painPattern: 'Sacral/buttock pain radiating down the posterior thigh.',
    commonCause: 'Rarely isolated; large central disc compressing intrathecal sacral roots (cauda equina), sacral fracture or tumour.',
  },
  {
    root: 'S3',
    dermatome: 'Medial buttock / infragluteal region. Key point: ischial tuberosity or infragluteal fold.',
    asiaKeyPoint: 'Ischial tuberosity or infragluteal fold',
    myotome: ['External anal and urethral sphincters', 'Pelvic floor', 'Detrusor (parasympathetic)'],
    reflex: 'Anal wink and bulbocavernosus (S2–S4)',
    painPattern: 'Buttock / perineal pain; bladder, bowel and sexual dysfunction rather than leg weakness.',
    commonCause: 'Cauda equina syndrome (central disc, tumour, epidural abscess), conus lesion, sacral fracture, HSV (Elsberg) radiculitis.',
  },
  {
    root: 'S4',
    dermatome: 'Perianal skin (S4–S5 tested together). Key point: perianal area <1 cm lateral to the mucocutaneous junction.',
    asiaKeyPoint: 'Perianal area less than 1 cm lateral to the mucocutaneous junction (S4–S5 tested as one level)',
    myotome: ['External anal sphincter — voluntary anal contraction (VAC) in ISNCSCI', 'Pelvic floor'],
    reflex: 'Anal wink and bulbocavernosus (S2–S4)',
    painPattern: 'Perineal / coccygeal pain.',
    commonCause: 'Cauda equina or conus medullaris lesions; sacral tumours. Preserved S4–S5 sensation or VAC ("sacral sparing") defines an incomplete spinal cord injury.',
  },
  {
    root: 'S5',
    dermatome: 'Perianal skin around the anus (tested with S4). Key point: perianal area <1 cm lateral to the mucocutaneous junction; deep anal pressure also tested.',
    asiaKeyPoint: 'Perianal area less than 1 cm lateral to the mucocutaneous junction (S4–S5 tested as one level)',
    myotome: ['External anal sphincter (with S4)'],
    painPattern: 'Perianal / coccygeal pain.',
    commonCause: 'Conus medullaris or low cauda equina lesions.',
  },
];

// ---------------------------------------------------------------- 2. reflexes

/** nerve = PeripheralNerve.id where one exists in `nerves`, otherwise a descriptive name. Main root first. */
export const reflexes: ReflexInfo[] = [
  {
    name: 'Biceps',
    roots: ['C5', 'C6'],
    nerve: 'musculocutaneous',
    notes: 'Reduced in C5 and C6 radiculopathy, upper trunk and lateral cord lesions. Brisk biceps with an absent/inverted brachioradialis suggests a C5–C6 cord (myelopathy) lesion.',
  },
  {
    name: 'Brachioradialis (supinator jerk)',
    roots: ['C6', 'C5'],
    nerve: 'radial',
    notes: 'Tap the distal radius. Lost in C5–C6 radiculopathy; also lost in radial neuropathy at the spiral groove (brachioradialis branch is distal to the groove). "Inverted" reflex (finger flexion without brachioradialis contraction) = C5–C6 cord lesion.',
  },
  {
    name: 'Triceps',
    roots: ['C7', 'C6', 'C8'],
    nerve: 'radial',
    notes: 'Mainly C7 (C6–C7). Lost in C7 radiculopathy and axillary (high) radial lesions; preserved in spiral groove radial neuropathy.',
  },
  {
    name: 'Finger flexor',
    roots: ['C8', 'C7'],
    nerve: 'median and ulnar',
    notes: 'Tap examiner\'s fingers laid across the patient\'s semi-flexed fingers. Hard to elicit and interpret; a brisk finger flexor reflex / Hoffmann sign suggests an upper motor neuron lesion above C8.',
  },
  {
    name: 'Pectoralis',
    roots: ['C5', 'C6', 'C7', 'C8', 'T1'],
    nerve: 'lateral-pectoral',
    notes: 'Tap the pectoralis major tendon at the anterior axillary fold. Brisk pectoral reflex places a myelopathic lesion above ~C5 (e.g., distinguishes high from mid-cervical cord compression).',
  },
  {
    name: 'Patellar (knee jerk)',
    roots: ['L4', 'L3', 'L2'],
    nerve: 'femoral',
    notes: 'L2–L4, mainly L3–L4 (UpToDate: mainly L4). Lost in femoral neuropathy, L3–L4 radiculopathy and lumbar plexopathy; preserved in meralgia paresthetica and sciatic neuropathy.',
  },
  {
    name: 'Adductor',
    roots: ['L2', 'L3', 'L4'],
    nerve: 'obturator',
    notes: 'Tap the medial femoral condyle. Reduced in obturator neuropathy and L2–L4 radiculopathy but preserved in isolated femoral neuropathy. A crossed adductor response suggests upper motor neuron hyperreflexia.',
  },
  {
    name: 'Medial (internal) hamstring',
    roots: ['L5', 'S1'],
    nerve: 'sciatic',
    notes: 'Semitendinosus/semimembranosus tendon (tibial division of sciatic). The only reflex that tests L5; an asymmetric loss supports L5 radiculopathy over peroneal neuropathy (preserved in peroneal lesions).',
  },
  {
    name: 'Lateral hamstring',
    roots: ['S1', 'S2'],
    nerve: 'sciatic',
    notes: 'Biceps femoris tendon; S1 > S2. Less often used.',
  },
  {
    name: 'Achilles (ankle jerk)',
    roots: ['S1', 'S2'],
    nerve: 'tibial',
    notes: 'Mainly S1. Lost in S1 radiculopathy, sciatic neuropathy and (early, bilaterally) in length-dependent polyneuropathy; normal in peroneal neuropathy and usually in tarsal tunnel syndrome.',
  },
  {
    name: 'Superficial abdominal',
    roots: ['T8', 'T9', 'T10', 'T11', 'T12'],
    nerve: 'thoracoabdominal',
    notes: 'Stroke each quadrant toward the umbilicus: upper T8–T10, lower T10–T12. Lost ipsilaterally with corticospinal lesions and segmentally with thoracic root/cord lesions; unreliable after abdominal surgery, obesity or multiparity.',
  },
  {
    name: 'Cremasteric',
    roots: ['L1', 'L2'],
    nerve: 'genitofemoral (efferent genital branch; afferent femoral branch of genitofemoral / ilioinguinal)',
    notes: 'Stroke the upper medial thigh → ipsilateral testis elevates. Absent in L1–L2 root/cord lesions and in upper motor neuron lesions.',
  },
  {
    name: 'Anal wink (anocutaneous)',
    roots: ['S2', 'S3', 'S4'],
    nerve: 'pudendal',
    notes: 'Scratch the perianal skin → external anal sphincter contracts. Absent in conus/cauda equina and pudendal lesions.',
  },
  {
    name: 'Bulbocavernosus',
    roots: ['S2', 'S3', 'S4'],
    nerve: 'pudendal',
    notes: 'Squeeze the glans penis/clitoris (or tug a Foley catheter) → anal sphincter contraction. Absent in spinal shock (its return marks the end of spinal shock), conus and cauda equina lesions.',
  },
  {
    name: 'Plantar response',
    roots: ['L5', 'S1'],
    nerve: 'tibial',
    notes: 'Normal = flexor. Extensor (Babinski) = corticospinal tract lesion. Absent response if the afferent/efferent arc (S1, tibial) or toe extensors are damaged.',
  },
];

// ---------------------------------------------------------------- brachial plexus path helpers

type BpRoot = 'C5' | 'C6' | 'C7' | 'C8' | 'T1';
type CordName = 'lateral' | 'posterior' | 'medial';

const TRUNK_OF: Record<BpRoot, 'upper' | 'middle' | 'lower'> = {
  C5: 'upper', C6: 'upper', C7: 'middle', C8: 'lower', T1: 'lower',
};

const BP_ORDER = [
  'C5-root', 'C6-root', 'C7-root', 'C8-root', 'T1-root',
  'upper-trunk', 'middle-trunk', 'lower-trunk',
  'upper-trunk-anterior-division', 'upper-trunk-posterior-division',
  'middle-trunk-anterior-division', 'middle-trunk-posterior-division',
  'lower-trunk-anterior-division', 'lower-trunk-posterior-division',
  'lateral-cord', 'posterior-cord', 'medial-cord',
];

/** All plexus elements traversed by fibres of `roots` going to the given cord. */
function viaCords(...routes: [BpRoot[], CordName][]): string[] {
  const s = new Set<string>();
  for (const [rs, cord] of routes) {
    for (const r of rs) {
      const t = TRUNK_OF[r];
      s.add(`${r}-root`);
      s.add(`${t}-trunk`);
      s.add(`${t}-trunk-${cord === 'posterior' ? 'posterior' : 'anterior'}-division`);
      s.add(`${cord}-cord`);
    }
  }
  return BP_ORDER.filter((id) => s.has(id));
}
const posteriorCord = (rs: BpRoot[]) => viaCords([rs, 'posterior']);
const lateralCord = (rs: BpRoot[]) => viaCords([rs, 'lateral']);
/** Median/ulnar fibres: C5–C7 travel via the lateral cord, C8–T1 via the medial cord. */
const medianUlnar = (rs: BpRoot[]) =>
  viaCords(
    [rs.filter((r) => r === 'C5' || r === 'C6' || r === 'C7'), 'lateral'],
    [rs.filter((r) => r === 'C8' || r === 'T1'), 'medial'],
  );
/** Branch of a trunk (e.g., suprascapular from the upper trunk). */
const fromTrunk = (rs: BpRoot[]) => BP_ORDER.filter((id) => rs.some((r) => id === `${r}-root` || id === `${TRUNK_OF[r]}-trunk`));
/** Branch arising directly from the ventral rami (dorsal scapular, long thoracic). */
const rootDirect = (rs: BpRoot[]) => [...rs.map((r) => `${r}-root`), 'root-direct'];

/** roots with dominant root(s) first */
function rr(primary: Root[], others: Root[] = []): { roots: Root[]; primaryRoots: Root[] } {
  return { roots: [...primary, ...others], primaryRoots: primary };
}

// ---------------------------------------------------------------- 3. muscles

export const muscles: Muscle[] = [
  // ---- neck / shoulder girdle
  {
    id: 'sternocleidomastoid', name: 'Sternocleidomastoid',
    action: 'Turns the face to the opposite side; both together flex the neck.',
    test: 'Patient turns the face to the opposite side against resistance at the jaw; watch and palpate the muscle. Neck flexion against resistance on the forehead tests both.',
    ...rr(['C2'], ['C3']), nerve: 'spinal-accessory', region: 'neck',
  },
  {
    id: 'trapezius', name: 'Trapezius',
    action: 'Elevates (upper fibres), retracts and upwardly rotates the scapula; stabilises the scapula during arm abduction above 90°.',
    test: 'Shrug the shoulders against resistance (upper fibres); abduct the arm above 90° and push the scapulae together. Weakness: shoulder droop and lateral scapular winging accentuated by arm abduction.',
    ...rr(['C3', 'C4']), nerve: 'spinal-accessory', region: 'shoulder',
  },
  {
    id: 'rhomboids', name: 'Rhomboid major and minor',
    action: 'Retract and elevate the medial border of the scapula.',
    test: 'Hand on hip; patient pushes the elbow backward against resistance — palpate/observe the rhomboids medial to the scapula.',
    ...rr(['C5'], ['C4']), nerve: 'dorsal-scapular', plexusPath: rootDirect(['C5']), region: 'shoulder',
  },
  {
    id: 'serratus-anterior', name: 'Serratus anterior',
    action: 'Protracts the scapula and holds it against the chest wall; upward rotation for overhead elevation.',
    test: 'Push forward against a wall (or the examiner\'s hand) with the arm outstretched; observe for medial winging of the scapula.',
    ...rr(['C6', 'C7'], ['C5']), nerve: 'long-thoracic', plexusPath: rootDirect(['C5', 'C6', 'C7']), region: 'shoulder',
  },
  {
    id: 'supraspinatus', name: 'Supraspinatus',
    action: 'Initiates abduction of the arm (first ~15°) and stabilises the humeral head.',
    test: 'Abduct the arm from the side against resistance; palpate the muscle above the scapular spine.',
    ...rr(['C5'], ['C6']), nerve: 'suprascapular', plexusPath: fromTrunk(['C5', 'C6']), region: 'shoulder',
  },
  {
    id: 'infraspinatus', name: 'Infraspinatus',
    action: 'External rotation of the arm at the shoulder.',
    test: 'Elbow flexed 90° and held at the side; rotate the forearm outward against resistance; palpate below the scapular spine.',
    ...rr(['C5'], ['C6']), nerve: 'suprascapular', plexusPath: fromTrunk(['C5', 'C6']), region: 'shoulder',
  },
  {
    id: 'deltoid', name: 'Deltoid',
    action: 'Abduction of the arm (beyond the first ~15°); anterior fibres flex, posterior fibres extend the arm.',
    test: 'Arm abducted to ~60–90°; patient resists downward pressure at the elbow.',
    ...rr(['C5'], ['C6']), nerve: 'axillary', plexusPath: posteriorCord(['C5', 'C6']), region: 'shoulder',
  },
  {
    id: 'teres-minor', name: 'Teres minor',
    action: 'External rotation of the arm (with infraspinatus).',
    test: 'Tested with infraspinatus (external rotation with elbow at the side); cannot be isolated clinically — needle EMG distinguishes axillary from suprascapular lesions.',
    ...rr(['C5'], ['C6']), nerve: 'axillary', plexusPath: posteriorCord(['C5', 'C6']), region: 'shoulder',
  },
  {
    id: 'pectoralis-major-clavicular', name: 'Pectoralis major (clavicular head)',
    action: 'Flexion and adduction of the arm.',
    test: 'Arm raised forward above 90°; patient pushes forward/medially against resistance — the clavicular head stands out.',
    ...rr(['C5', 'C6']), nerve: 'lateral-pectoral', plexusPath: lateralCord(['C5', 'C6']), region: 'shoulder',
  },
  {
    id: 'pectoralis-major-sternocostal', name: 'Pectoralis major (sternocostal head)',
    action: 'Adduction and internal rotation of the arm (supplied by both medial and lateral pectoral nerves).',
    test: 'Arm held forward and slightly abducted; patient adducts against resistance (or presses hands together) — the sternocostal head stands out.',
    ...rr(['C7'], ['C6', 'C8']),
    nerve: 'medial-pectoral',
    plexusPath: viaCords([['C6', 'C7'], 'lateral'], [['C8'], 'medial']),
    region: 'shoulder',
  },
  {
    id: 'latissimus-dorsi', name: 'Latissimus dorsi',
    action: 'Adduction, extension and internal rotation of the arm.',
    test: 'Arm abducted to horizontal; patient adducts against resistance while the examiner palpates the posterior axillary fold (the muscle also contracts with a cough).',
    ...rr(['C7'], ['C6', 'C8']), nerve: 'thoracodorsal', plexusPath: posteriorCord(['C6', 'C7', 'C8']), region: 'shoulder',
  },
  {
    id: 'diaphragm', name: 'Diaphragm',
    action: 'Principal muscle of inspiration.',
    test: 'Observe outward abdominal movement on inspiration (paradoxical inward movement when supine = bilateral weakness); orthopnoea; fluoroscopic sniff test; supine vs upright vital capacity.',
    ...rr(['C4'], ['C3', 'C5']), nerve: 'phrenic', region: 'trunk',
  },
  // ---- arm
  {
    id: 'biceps-brachii', name: 'Biceps brachii',
    action: 'Elbow flexion and forearm supination.',
    test: 'Forearm supinated; flex the elbow against resistance.',
    ...rr(['C5', 'C6']), nerve: 'musculocutaneous', plexusPath: lateralCord(['C5', 'C6']), region: 'arm',
  },
  {
    id: 'brachialis', name: 'Brachialis',
    action: 'Elbow flexion in any forearm position.',
    test: 'Flex the elbow against resistance with the forearm pronated (reduces biceps contribution).',
    ...rr(['C5', 'C6']), nerve: 'musculocutaneous', plexusPath: lateralCord(['C5', 'C6']), region: 'arm',
  },
  {
    id: 'triceps', name: 'Triceps',
    action: 'Elbow extension.',
    test: 'Extend the elbow against resistance from a partly flexed position.',
    ...rr(['C7'], ['C6', 'C8']), nerve: 'radial', plexusPath: posteriorCord(['C6', 'C7', 'C8']), region: 'arm',
  },
  // ---- forearm: radial / posterior interosseous
  {
    id: 'brachioradialis', name: 'Brachioradialis',
    action: 'Elbow flexion with the forearm in mid-pronation.',
    test: 'Flex the elbow against resistance with the forearm midway between pronation and supination ("table-banging" position); see and palpate the muscle.',
    ...rr(['C5', 'C6']), nerve: 'radial', plexusPath: posteriorCord(['C5', 'C6']), region: 'forearm',
  },
  {
    id: 'extensor-carpi-radialis-longus', name: 'Extensor carpi radialis longus',
    action: 'Wrist extension with radial deviation.',
    test: 'Extend the wrist toward the radial side against resistance, fingers relaxed.',
    ...rr(['C6'], ['C5']), nerve: 'radial', plexusPath: posteriorCord(['C5', 'C6']), region: 'forearm',
  },
  {
    id: 'supinator', name: 'Supinator',
    action: 'Supination of the forearm (with biceps).',
    test: 'Elbow fully extended (minimises biceps); supinate the forearm against resistance.',
    ...rr(['C6'], ['C5']), nerve: 'radial', plexusPath: posteriorCord(['C5', 'C6']), region: 'forearm',
  },
  {
    id: 'extensor-carpi-ulnaris', name: 'Extensor carpi ulnaris',
    action: 'Wrist extension with ulnar deviation.',
    test: 'Extend the wrist toward the ulnar side against resistance. Weakness with spared ECRL → radial deviation on wrist extension (PIN lesion).',
    ...rr(['C7'], ['C8']), nerve: 'radial', plexusPath: posteriorCord(['C7', 'C8']), region: 'forearm',
  },
  {
    id: 'extensor-digitorum', name: 'Extensor digitorum (communis)',
    action: 'Extension of the fingers at the MCP joints.',
    test: 'Wrist stabilised; keep the fingers extended at the MCP joints against pressure on the proximal phalanges.',
    ...rr(['C7'], ['C8']), nerve: 'radial', plexusPath: posteriorCord(['C7', 'C8']), region: 'forearm',
  },
  {
    id: 'extensor-indicis', name: 'Extensor indicis (proprius)',
    action: 'Extension of the index finger at the MCP joint.',
    test: 'With the other fingers flexed in a fist, extend the index finger against resistance on the proximal phalanx. A radial-C8 muscle: weakness argues against an isolated ulnar lesion.',
    ...rr(['C8'], ['C7']), nerve: 'radial', plexusPath: posteriorCord(['C7', 'C8']), region: 'forearm',
  },
  {
    id: 'extensor-pollicis-longus', name: 'Extensor pollicis longus',
    action: 'Extension of the thumb interphalangeal joint (and retropulsion of the thumb).',
    test: 'Hand flat on the table, lift the thumb off the table / extend the distal phalanx against resistance; the tendon is visible.',
    ...rr(['C8'], ['C7']), nerve: 'radial', plexusPath: posteriorCord(['C7', 'C8']), region: 'forearm',
  },
  {
    id: 'extensor-pollicis-brevis', name: 'Extensor pollicis brevis',
    action: 'Extension of the thumb at the MCP joint.',
    test: 'Extend the thumb at the MCP joint against resistance on the proximal phalanx.',
    ...rr(['C7', 'C8']), nerve: 'radial', plexusPath: posteriorCord(['C7', 'C8']), region: 'forearm',
  },
  {
    id: 'abductor-pollicis-longus', name: 'Abductor pollicis longus',
    action: 'Abduction (radial) of the thumb at the carpometacarpal joint.',
    test: 'Abduct the thumb in the plane of the palm against resistance; tendon palpable at the radial wrist. Radial nerve — weak in radial/PIN lesions (not median).',
    ...rr(['C7', 'C8']), nerve: 'radial', plexusPath: posteriorCord(['C7', 'C8']), region: 'forearm',
  },
  // ---- forearm: median / anterior interosseous
  {
    id: 'pronator-teres', name: 'Pronator teres',
    action: 'Pronation of the forearm.',
    test: 'Elbow partly extended; pronate the forearm against resistance. Weak in C6/C7 radiculopathy and median lesions above the elbow, normal in carpal tunnel syndrome.',
    ...rr(['C6', 'C7']), nerve: 'median', plexusPath: medianUlnar(['C6', 'C7']), region: 'forearm',
  },
  {
    id: 'flexor-carpi-radialis', name: 'Flexor carpi radialis',
    action: 'Wrist flexion with radial deviation.',
    test: 'Flex the wrist toward the radial side against resistance; tendon visible at the wrist.',
    ...rr(['C6', 'C7']), nerve: 'median', plexusPath: medianUlnar(['C6', 'C7']), region: 'forearm',
  },
  {
    id: 'flexor-digitorum-superficialis', name: 'Flexor digitorum superficialis',
    action: 'Flexion of the fingers at the PIP joints.',
    test: 'Flex a finger at the PIP joint against resistance while the other fingers are held extended (blocks FDP).',
    ...rr(['C8'], ['C7', 'T1']), nerve: 'median', plexusPath: medianUlnar(['C7', 'C8', 'T1']), region: 'forearm',
  },
  {
    id: 'fdp-index-middle', name: 'Flexor digitorum profundus (index and middle fingers)',
    action: 'Flexion of the distal phalanges of the index and middle fingers.',
    test: 'Flex the distal phalanx against resistance while the middle phalanx is held. Middle-finger FDP = ASIA C8 key muscle. Anterior interosseous branch.',
    ...rr(['C8'], ['C7']), nerve: 'median', plexusPath: medianUlnar(['C7', 'C8']), region: 'forearm',
  },
  {
    id: 'flexor-pollicis-longus', name: 'Flexor pollicis longus',
    action: 'Flexion of the thumb interphalangeal joint.',
    test: 'Flex the distal phalanx of the thumb against resistance while the proximal phalanx is held. Anterior interosseous branch.',
    ...rr(['C8'], ['C7']), nerve: 'median', plexusPath: medianUlnar(['C7', 'C8']), region: 'forearm',
  },
  {
    id: 'pronator-quadratus', name: 'Pronator quadratus',
    action: 'Pronation of the forearm.',
    test: 'Pronate against resistance with the elbow fully flexed (minimises pronator teres). Last branch of the anterior interosseous nerve.',
    ...rr(['C8'], ['C7']), nerve: 'median', plexusPath: medianUlnar(['C7', 'C8']), region: 'forearm',
  },
  // ---- forearm: ulnar
  {
    id: 'flexor-carpi-ulnaris', name: 'Flexor carpi ulnaris',
    action: 'Wrist flexion with ulnar deviation.',
    test: 'Flex the wrist toward the ulnar side against resistance; palpate the tendon (also contracts to stabilise the pisiform when the little finger is abducted). Frequently spared in ulnar neuropathy at the elbow.',
    ...rr(['C8'], ['C7', 'T1']), nerve: 'ulnar', plexusPath: medianUlnar(['C7', 'C8', 'T1']), region: 'forearm',
  },
  {
    id: 'fdp-ring-little', name: 'Flexor digitorum profundus (ring and little fingers)',
    action: 'Flexion of the distal phalanges of the ring and little fingers.',
    test: 'Flex the distal phalanx of the little finger against resistance while the middle phalanx is held. Weak in ulnar lesions at/above the elbow, spared in Guyon canal lesions.',
    ...rr(['C8'], ['C7']), nerve: 'ulnar', plexusPath: medianUlnar(['C7', 'C8']), region: 'forearm',
  },
  // ---- hand: median
  {
    id: 'abductor-pollicis-brevis', name: 'Abductor pollicis brevis',
    action: 'Abduction of the thumb at right angles to the palm.',
    test: 'Palm up; raise the thumb vertically away from the palm against resistance; palpate the lateral thenar eminence.',
    ...rr(['T1'], ['C8']), nerve: 'median', plexusPath: medianUlnar(['C8', 'T1']), region: 'hand',
  },
  {
    id: 'opponens-pollicis', name: 'Opponens pollicis',
    action: 'Opposition: rotates the thumb metacarpal across the palm.',
    test: 'Touch the base of the little finger with the thumb pad (thumbnail parallel to the palm) against resistance.',
    ...rr(['T1'], ['C8']), nerve: 'median', plexusPath: medianUlnar(['C8', 'T1']), region: 'hand',
  },
  {
    id: 'flexor-pollicis-brevis', name: 'Flexor pollicis brevis (superficial head)',
    action: 'Flexion of the thumb at the MCP joint (deep head is ulnar-innervated).',
    test: 'Flex the thumb at the MCP joint against resistance with the IP joint relaxed.',
    ...rr(['T1'], ['C8']), nerve: 'median', plexusPath: medianUlnar(['C8', 'T1']), region: 'hand',
  },
  {
    id: 'lumbricals-1-2', name: 'Lumbricals 1 and 2 (index, middle)',
    action: 'Flex the MCP and extend the IP joints of the index and middle fingers.',
    test: 'Extend the PIP joint against resistance while the MCP joint is held hyperextended.',
    ...rr(['C8', 'T1']), nerve: 'median', plexusPath: medianUlnar(['C8', 'T1']), region: 'hand',
  },
  // ---- hand: ulnar
  {
    id: 'abductor-digiti-minimi', name: 'Abductor digiti minimi (hand)',
    action: 'Abduction of the little finger.',
    test: 'Abduct the little finger against resistance; palpate the hypothenar eminence. ASIA T1 key muscle ("small finger abductors").',
    ...rr(['C8', 'T1']), nerve: 'ulnar', plexusPath: medianUlnar(['C8', 'T1']), region: 'hand',
  },
  {
    id: 'first-dorsal-interosseous', name: 'First dorsal interosseous',
    action: 'Abduction of the index finger.',
    test: 'Abduct the index finger against resistance; see and palpate the muscle in the first web space. Last branch of the deep ulnar nerve.',
    ...rr(['T1'], ['C8']), nerve: 'ulnar', plexusPath: medianUlnar(['C8', 'T1']), region: 'hand',
  },
  {
    id: 'interossei', name: 'Palmar and dorsal interossei',
    action: 'Dorsal: abduct the fingers; palmar: adduct the fingers; both flex MCP and extend IP joints.',
    test: 'Spread the fingers against resistance (dorsal); grip a card between extended fingers (palmar). Wartenberg sign = abducted little finger from weak 3rd palmar interosseous.',
    ...rr(['T1'], ['C8']), nerve: 'ulnar', plexusPath: medianUlnar(['C8', 'T1']), region: 'hand',
  },
  {
    id: 'lumbricals-3-4', name: 'Lumbricals 3 and 4 (ring, little)',
    action: 'Flex the MCP and extend the IP joints of the ring and little fingers.',
    test: 'As for lumbricals 1–2. Weakness with intact FDP → ulnar claw (more marked in distal ulnar lesions: "ulnar paradox").',
    ...rr(['C8', 'T1']), nerve: 'ulnar', plexusPath: medianUlnar(['C8', 'T1']), region: 'hand',
  },
  {
    id: 'adductor-pollicis', name: 'Adductor pollicis',
    action: 'Adduction of the thumb against the index finger.',
    test: 'Grip a piece of paper between the thumb and the radial side of the index finger (thumb straight). Froment sign: thumb IP flexion (FPL substitution) = weak adductor pollicis.',
    ...rr(['T1'], ['C8']), nerve: 'ulnar', plexusPath: medianUlnar(['C8', 'T1']), region: 'hand',
  },
  // ---- trunk / axial
  {
    id: 'cervical-paraspinals', name: 'Cervical paraspinal muscles',
    action: 'Neck/upper back extension; segmentally innervated.',
    test: 'Clinically only neck extension against resistance; segmental testing needs needle EMG — denervation places a lesion at the root (or anterior horn), proximal to the plexus.',
    ...rr([], ['C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'T1']), nerve: 'posterior-primary-rami', region: 'neck',
  },
  {
    id: 'rectus-abdominis', name: 'Rectus abdominis and abdominal wall',
    action: 'Trunk flexion; abdominal wall support.',
    test: 'Supine, raise the head (or sit up) against resistance and watch the umbilicus. Beevor sign: umbilicus moves upward = weak lower abdominals (lesion around T10).',
    ...rr([], ['T7', 'T8', 'T9', 'T10', 'T11', 'T12']), nerve: 'thoracoabdominal', region: 'trunk',
  },
  {
    id: 'lumbosacral-paraspinals', name: 'Lumbosacral paraspinal muscles',
    action: 'Back extension; segmentally innervated.',
    test: 'Clinically only back extension; needle EMG denervation localizes to root (proximal to the lumbosacral plexus). Can be falsely normal in radiculopathy and abnormal after spine surgery.',
    ...rr([], ['L1', 'L2', 'L3', 'L4', 'L5', 'S1']), nerve: 'posterior-primary-rami', region: 'trunk',
  },
  // ---- hip / thigh
  {
    id: 'iliopsoas', name: 'Iliopsoas',
    action: 'Hip flexion.',
    test: 'Seated or supine with the knee flexed, flex the hip against resistance on the distal thigh. ASIA L2 key muscle. Psoas is supplied by direct lumbar plexus branches, iliacus by the femoral nerve.',
    ...rr(['L2', 'L3'], ['L1']), nerve: 'femoral', region: 'hip',
  },
  {
    id: 'sartorius', name: 'Sartorius',
    action: 'Flexion, abduction and external rotation of the thigh; knee flexion.',
    test: 'Place the heel on the opposite shin (hip flexed, abducted, externally rotated) against resistance; palpate the muscle.',
    ...rr(['L2', 'L3']), nerve: 'femoral', region: 'thigh',
  },
  {
    id: 'quadriceps', name: 'Quadriceps femoris',
    action: 'Knee extension (rectus femoris also flexes the hip).',
    test: 'Extend the knee against resistance; subtle weakness shows on rising from a squat or stepping up on one leg. ASIA L3 key muscle.',
    ...rr(['L3', 'L4'], ['L2']), nerve: 'femoral', region: 'thigh',
  },
  {
    id: 'hip-adductors', name: 'Hip adductors (adductor longus, brevis, magnus; gracilis)',
    action: 'Adduction of the thigh.',
    test: 'Supine with the knee extended, adduct the leg against resistance. Obturator (the hamstring part of adductor magnus is tibial-sciatic). Weak in L2–L4 roots/lumbar plexus, spared in femoral neuropathy.',
    ...rr(['L2', 'L3'], ['L4']), nerve: 'obturator', region: 'thigh',
  },
  {
    id: 'gluteus-medius-minimus', name: 'Gluteus medius and minimus',
    action: 'Abduction and internal rotation of the thigh; stabilise the pelvis in single-leg stance.',
    test: 'Side-lying or supine, abduct the extended leg against resistance; Trendelenburg sign (pelvis drops on the opposite side when standing on the affected leg).',
    ...rr(['L5'], ['L4', 'S1']), nerve: 'superior-gluteal', region: 'hip',
  },
  {
    id: 'tensor-fasciae-latae', name: 'Tensor fasciae latae',
    action: 'Flexion, abduction and internal rotation of the thigh.',
    test: 'Supine, internally rotate/abduct the flexed thigh against resistance; palpate anterolateral to the hip.',
    ...rr(['L5'], ['L4', 'S1']), nerve: 'superior-gluteal', region: 'hip',
  },
  {
    id: 'gluteus-maximus', name: 'Gluteus maximus',
    action: 'Extension of the thigh at the hip.',
    test: 'Prone with the knee flexed, lift the thigh against resistance; observe/palpate the buttock. Functional: rising from a low chair, climbing stairs.',
    ...rr(['S1'], ['L5', 'S2']), nerve: 'inferior-gluteal', region: 'hip',
  },
  {
    id: 'medial-hamstrings', name: 'Semitendinosus and semimembranosus',
    action: 'Knee flexion (with internal rotation of the leg); hip extension.',
    test: 'Prone, flex the knee against resistance with the leg internally rotated; palpate the medial tendons. Tibial division of sciatic; L5-predominant (internal hamstring reflex).',
    ...rr(['L5'], ['S1', 'S2']), nerve: 'sciatic', region: 'thigh',
  },
  {
    id: 'biceps-femoris-long-head', name: 'Biceps femoris (long head)',
    action: 'Knee flexion (with external rotation of the leg); hip extension.',
    test: 'Prone, flex the knee against resistance with the leg externally rotated; palpate the lateral tendon. Tibial division of sciatic.',
    ...rr(['S1'], ['L5', 'S2']), nerve: 'sciatic', region: 'thigh',
  },
  {
    id: 'biceps-femoris-short-head', name: 'Biceps femoris (short head)',
    action: 'Knee flexion.',
    test: 'Not separable from the long head at the bedside. Needle EMG target: the only thigh muscle supplied by the peroneal division of the sciatic nerve — abnormal in sciatic (peroneal-division) lesions, normal in fibular-head lesions.',
    ...rr(['S1'], ['L5', 'S2']), nerve: 'sciatic', region: 'thigh',
  },
  // ---- leg / foot: peroneal (fibular)
  {
    id: 'tibialis-anterior', name: 'Tibialis anterior',
    action: 'Dorsiflexion and inversion of the foot.',
    test: 'Dorsiflex the ankle against resistance; heel walking. ASIA L4 key muscle (ankle dorsiflexors).',
    ...rr(['L4', 'L5']), nerve: 'common-peroneal', region: 'leg',
  },
  {
    id: 'extensor-hallucis-longus', name: 'Extensor hallucis longus',
    action: 'Extension (dorsiflexion) of the great toe.',
    test: 'Dorsiflex the great toe against resistance on the proximal phalanx. ASIA L5 key muscle (long toe extensors).',
    ...rr(['L5'], ['S1']), nerve: 'common-peroneal', region: 'leg',
  },
  {
    id: 'extensor-digitorum-longus', name: 'Extensor digitorum longus',
    action: 'Extension of toes 2–5 and ankle dorsiflexion.',
    test: 'Dorsiflex the lateral four toes against resistance.',
    ...rr(['L5'], ['S1']), nerve: 'common-peroneal', region: 'leg',
  },
  {
    id: 'extensor-digitorum-brevis', name: 'Extensor digitorum brevis',
    action: 'Extension of the medial toes at the MTP joints.',
    test: 'Extend the toes and palpate/observe the muscle belly on the lateral dorsum of the foot; atrophy is an early sign of L5–S1 root or deep peroneal lesions.',
    ...rr(['L5', 'S1']), nerve: 'common-peroneal', region: 'foot',
  },
  {
    id: 'peroneus-longus-brevis', name: 'Peroneus (fibularis) longus and brevis',
    action: 'Eversion of the foot (longus also plantarflexes the first ray).',
    test: 'Evert the foot against resistance; tendons palpable behind the lateral malleolus. Superficial peroneal branch.',
    ...rr(['L5', 'S1']), nerve: 'common-peroneal', region: 'leg',
  },
  // ---- leg / foot: tibial
  {
    id: 'tibialis-posterior', name: 'Tibialis posterior',
    action: 'Inversion of the plantarflexed foot.',
    test: 'Invert the slightly plantarflexed foot against resistance. Tibial nerve but L5-predominant: weak in L5 radiculopathy, spared in peroneal neuropathy — the key foot-drop discriminator.',
    ...rr(['L5'], ['L4']), nerve: 'tibial', region: 'leg',
  },
  {
    id: 'gastrocnemius', name: 'Gastrocnemius',
    action: 'Plantar flexion of the ankle; knee flexion.',
    test: 'Plantarflex against resistance with the knee extended; strength is best judged by repeated single-leg heel raises (examiner usually cannot overcome it manually). ASIA S1 key muscle.',
    ...rr(['S1'], ['S2']), nerve: 'tibial', region: 'leg',
  },
  {
    id: 'soleus', name: 'Soleus',
    action: 'Plantar flexion of the ankle.',
    test: 'Plantarflex against resistance with the knee flexed (slackens gastrocnemius); soleus H-reflex = S1 arc.',
    ...rr(['S1'], ['S2']), nerve: 'tibial', region: 'leg',
  },
  {
    id: 'flexor-digitorum-longus', name: 'Flexor digitorum longus',
    action: 'Flexion of the distal phalanges of toes 2–5; assists inversion/plantar flexion.',
    test: 'Flex the distal phalanges of the lateral toes against resistance.',
    ...rr(['S1'], ['L5', 'S2']), nerve: 'tibial', region: 'leg',
  },
  {
    id: 'flexor-hallucis-longus', name: 'Flexor hallucis longus',
    action: 'Flexion of the distal phalanx of the great toe.',
    test: 'Flex the great-toe distal phalanx against resistance while the proximal phalanx is held.',
    ...rr(['S1'], ['L5', 'S2']), nerve: 'tibial', region: 'leg',
  },
  {
    id: 'abductor-hallucis', name: 'Abductor hallucis',
    action: 'Abduction and flexion of the great toe; supports the medial arch.',
    test: 'Abduct the great toe and palpate the medial sole. Medial plantar nerve (tarsal tunnel).',
    ...rr(['S1'], ['S2']), nerve: 'tibial', region: 'foot',
  },
  {
    id: 'foot-interossei', name: 'Intrinsic foot muscles — lateral plantar group (interossei, abductor digiti minimi pedis)',
    action: 'Abduct/adduct and stabilise the toes; flex MTP joints.',
    test: 'Fan the toes and cup the sole; look for toe clawing, hollowing between metatarsals and wasting (pes cavus in long-standing neuropathy).',
    ...rr(['S1', 'S2']), nerve: 'tibial', region: 'foot',
  },
  // ---- pelvic floor
  {
    id: 'external-anal-sphincter', name: 'External anal sphincter',
    action: 'Voluntary closure of the anus; pelvic floor support.',
    test: 'Digital rectal examination: resting tone and voluntary squeeze (VAC in ISNCSCI); anal wink and bulbocavernosus reflexes.',
    ...rr(['S3', 'S4'], ['S2']), nerve: 'pudendal', region: 'trunk',
  },
];

// ---------------------------------------------------------------- 4. peripheral nerves

export const nerves: PeripheralNerve[] = [
  // ======================================== neck / shoulder girdle
  {
    id: 'spinal-accessory',
    name: 'Spinal accessory nerve (CN XI)',
    roots: ['C1', 'C2', 'C3', 'C4'],
    plexus: 'none',
    course: [
      { site: 'Spinal accessory nucleus in the upper cervical cord (≈C1–C5) → ascends through the foramen magnum → exits the skull via the jugular foramen with CN IX and X', branchesHere: [], muscles: [] },
      { site: 'Upper anterior neck, deep to / piercing sternocleidomastoid', branchesHere: ['branch to sternocleidomastoid'], muscles: ['sternocleidomastoid'] },
      { site: 'Posterior triangle of the neck (superficial; joined by C3–C4 cervical plexus fibres)', branchesHere: ['branches to trapezius'], muscles: ['trapezius'] },
    ],
    sensoryTerritory: 'None (pure motor). Shoulder pain is common, probably from traction on the drooping shoulder.',
    commonLesionSites: [
      {
        site: 'Posterior triangle of the neck',
        clues: 'Trapezius weak and wasted with shoulder droop, lateral scapular winging and inability to abduct beyond ~90°; sternocleidomastoid spared (its branch arises proximally). No sensory loss.',
        causes: 'Iatrogenic — cervical lymph node biopsy, neck dissection; blunt trauma.',
      },
      {
        site: 'Jugular foramen / skull base',
        clues: 'Sternocleidomastoid AND trapezius weak, with CN IX and X signs (dysphagia, dysphonia, palatal weakness) — Vernet syndrome.',
        causes: 'Glomus jugulare tumour, schwannoma, metastasis, skull-base fracture.',
      },
    ],
    source: src(UTD_UE, 'Spinal accessory neuropathy'),
  },
  {
    id: 'dorsal-scapular',
    name: 'Dorsal scapular nerve',
    roots: ['C5', 'C4'],
    plexus: 'brachial',
    course: [
      { site: 'C5 (± C4) ventral ramus just outside the foramen, before the upper trunk forms', branchesHere: ['dorsal scapular nerve arises'], muscles: [] },
      { site: 'Pierces middle scalene → runs along the medial border of the scapula', branchesHere: ['branch to levator scapulae (with C3–C4 cervical plexus)', 'branches to rhomboid major and minor'], muscles: ['rhomboids'] },
    ],
    sensoryTerritory: 'None (motor).',
    commonLesionSites: [
      {
        site: 'Middle scalene',
        clues: 'Isolated rhomboid weakness with mild winging of the medial scapular border; no sensory loss. Rhomboid weakness in a "plexopathy" implies the lesion is at the C5 root level.',
        causes: 'Rare entrapment (weightlifters); C5 radiculopathy is much more common.',
      },
    ],
    source: src(UTD_BP, 'Anatomy: dorsal scapular nerve arises from the C5 root'),
  },
  {
    id: 'long-thoracic',
    name: 'Long thoracic nerve',
    roots: ['C5', 'C6', 'C7'],
    plexus: 'brachial',
    course: [
      { site: 'C5, C6, C7 ventral rami (C5–C6 contributions pierce middle scalene)', branchesHere: ['long thoracic nerve formed directly from the roots'], muscles: [] },
      { site: 'Descends behind the plexus and along the medial axillary wall on the lateral chest (mid-axillary line)', branchesHere: ['segmental branches to the digitations of serratus anterior'], muscles: ['serratus-anterior'] },
    ],
    sensoryTerritory: 'None (pure motor).',
    commonLesionSites: [
      {
        site: 'Lateral chest wall / supraclavicular course',
        clues: 'Medial scapular winging when pushing the outstretched arm against a wall; difficulty elevating the arm overhead; no sensory loss. Pain suggests neuralgic amyotrophy.',
        causes: 'Neuralgic amyotrophy; surgery (axillary node dissection/mastectomy, first-rib resection, chest tube, cardiothoracic); heavy shoulder loads/backpacks; repetitive overhead activity; direct blow.',
      },
    ],
    source: src(UTD_UE, 'Long thoracic neuropathy'),
  },
  {
    id: 'phrenic',
    name: 'Phrenic nerve',
    roots: ['C4', 'C3', 'C5'],
    plexus: 'cervical',
    course: [
      { site: 'C3, C4, C5 ventral rami (cervical plexus; C5 sometimes via an accessory phrenic nerve)', branchesHere: [], muscles: [] },
      { site: 'Descends on the anterior surface of anterior scalene → thoracic inlet between subclavian artery and vein', branchesHere: [], muscles: [] },
      { site: 'Mediastinum (over the pericardium, anterior to the lung hilum) → diaphragm', branchesHere: ['sensory branches to pericardium, mediastinal and central diaphragmatic pleura'], muscles: ['diaphragm'] },
    ],
    sensoryTerritory: 'No skin territory; central diaphragmatic pleura and pericardium (pain referred to the shoulder tip, C4 dermatome).',
    commonLesionSites: [
      {
        site: 'Neck (anterior scalene / root level)',
        clues: 'Unilateral raised hemidiaphragm, exertional dyspnoea/orthopnoea; with shoulder pain and patchy plexus weakness think neuralgic amyotrophy.',
        causes: 'Neuralgic amyotrophy, interscalene block, neck surgery or trauma, C3–C5 spondylosis.',
      },
      {
        site: 'Mediastinum',
        clues: 'Hemidiaphragm paralysis with no limb signs.',
        causes: 'Cardiac surgery (topical cooling, internal mammary harvest), lung cancer / mediastinal tumour.',
      },
    ],
    source: src(UTD_BP, 'Neuralgic amyotrophy — diaphragm involvement'),
  },
  {
    id: 'suprascapular',
    name: 'Suprascapular nerve',
    roots: ['C5', 'C6'],
    plexus: 'brachial',
    course: [
      { site: 'Upper trunk (C5–C6, ± C4) in the posterior triangle of the neck', branchesHere: ['suprascapular nerve arises from the upper trunk'], muscles: [] },
      { site: 'Suprascapular notch (beneath the transverse scapular ligament)', branchesHere: ['branch to supraspinatus', 'articular branches to glenohumeral and acromioclavicular joints'], muscles: ['supraspinatus'] },
      { site: 'Spinoglenoid notch (around the lateral edge of the scapular spine)', branchesHere: ['branch to infraspinatus'], muscles: ['infraspinatus'] },
    ],
    sensoryTerritory: 'No cutaneous territory; deep afferents from the glenohumeral and acromioclavicular joints (deep shoulder pain).',
    commonLesionSites: [
      {
        site: 'Suprascapular notch',
        clues: 'Painful weakness/atrophy of BOTH supraspinatus (initial abduction) and infraspinatus (external rotation); deltoid and biceps normal; no skin sensory loss.',
        causes: 'Direct trauma (fall, tackle, rotator cuff tear), traction in overhead athletes/weight lifters, ganglion cyst or tumour.',
      },
      {
        site: 'Spinoglenoid notch',
        clues: 'Painless isolated infraspinatus weakness and wasting; supraspinatus spared.',
        causes: 'Paralabral/ganglion cyst, repetitive overhead activity (e.g., volleyball).',
      },
    ],
    source: src(UTD_UE, 'Suprascapular neuropathy'),
  },
  {
    id: 'axillary',
    name: 'Axillary nerve',
    roots: ['C5', 'C6'],
    plexus: 'brachial',
    course: [
      { site: 'Posterior cord in the axilla (C5–C6 via upper-trunk posterior division) — its last branch before it continues as the radial nerve', branchesHere: ['axillary nerve arises'], muscles: [] },
      { site: 'Quadrilateral space (teres minor above, teres major below, long head of triceps medially, humerus laterally)', branchesHere: [], muscles: [] },
      { site: 'Posterior branch, behind the surgical neck of the humerus', branchesHere: ['branch to teres minor', 'branch to posterior deltoid', 'upper lateral cutaneous nerve of the arm'], muscles: ['teres-minor', 'deltoid'] },
      { site: 'Anterior branch, winding around the surgical neck deep to deltoid', branchesHere: ['branches to anterior and middle deltoid'], muscles: ['deltoid'] },
    ],
    sensoryTerritory: 'Upper lateral cutaneous nerve of the arm: a sharply defined oval patch over the lateral deltoid ("regimental badge").',
    commonLesionSites: [
      {
        site: 'Surgical neck of humerus / quadrilateral space',
        clues: 'Weak abduction beyond the first 15–30° (often modest because other muscles compensate), mild external rotation weakness, regimental-badge numbness; supraspinatus/infraspinatus normal.',
        causes: 'Anterior shoulder dislocation, proximal humeral fracture, quadrilateral space entrapment, prone/arms-overhead positioning, neuralgic amyotrophy.',
      },
    ],
    source: src(UTD_UE, 'Axillary neuropathy'),
  },
  {
    id: 'musculocutaneous',
    name: 'Musculocutaneous nerve',
    roots: ['C5', 'C6', 'C7'],
    plexus: 'brachial',
    course: [
      { site: 'Lateral cord (C5–C7) in the axilla', branchesHere: ['musculocutaneous nerve arises (lateral branch of the lateral cord)'], muscles: [] },
      { site: 'Pierces coracobrachialis', branchesHere: ['branch to coracobrachialis'], muscles: [] },
      { site: 'Upper arm, between biceps and brachialis', branchesHere: ['branches to biceps and brachialis'], muscles: ['biceps-brachii', 'brachialis'] },
      { site: 'Lateral to the biceps tendon at the elbow → becomes the lateral antebrachial cutaneous nerve', branchesHere: ['lateral antebrachial cutaneous nerve (sensory)'], muscles: [] },
    ],
    sensoryTerritory: 'Lateral (radial) forearm from the elbow to the wrist (lateral antebrachial cutaneous nerve).',
    commonLesionSites: [
      {
        site: 'Axilla / upper arm (at or proximal to coracobrachialis)',
        clues: 'Weak elbow flexion (biceps, brachialis) with brachioradialis spared, reduced biceps reflex, lateral forearm numbness. Deltoid and spinati normal (distinguishes from C5–C6 / upper trunk).',
        causes: 'Shoulder dislocation, strenuous exercise (weight lifting), malpositioning under anaesthesia, direct trauma, neuralgic amyotrophy.',
      },
      {
        site: 'Elbow (lateral antebrachial cutaneous only)',
        clues: 'Pure sensory loss over the lateral forearm, no weakness.',
        causes: 'Venipuncture in the antecubital fossa, distal biceps tendon injury/surgery.',
      },
    ],
    source: src(UTD_UE, 'Musculocutaneous neuropathy'),
  },
  {
    id: 'thoracodorsal',
    name: 'Thoracodorsal nerve',
    roots: ['C7', 'C6', 'C8'],
    plexus: 'brachial',
    course: [
      { site: 'Posterior cord (C6–C8) in the axilla, between the upper and lower subscapular nerves', branchesHere: ['thoracodorsal nerve arises'], muscles: [] },
      { site: 'Posterior axillary wall with the thoracodorsal vessels', branchesHere: ['branches to latissimus dorsi'], muscles: ['latissimus-dorsi'] },
    ],
    sensoryTerritory: 'None (motor).',
    commonLesionSites: [
      {
        site: 'Axilla',
        clues: 'Isolated latissimus weakness is rarely noticed. Main localizing value: latissimus (and deltoid) weakness added to a radial pattern places the lesion at the posterior cord rather than the radial nerve.',
        causes: 'Axillary dissection, posterior cord plexopathy.',
      },
    ],
    source: src(M90, 'Brachial plexus anatomy: thoracodorsal nerve from the posterior cord'),
  },
  {
    id: 'lateral-pectoral',
    name: 'Lateral pectoral nerve',
    roots: ['C5', 'C6', 'C7'],
    plexus: 'brachial',
    course: [
      { site: 'Lateral cord (C5–C7) just below the clavicle', branchesHere: ['lateral pectoral nerve; communicating loop to the medial pectoral nerve (ansa pectoralis)'], muscles: [] },
      { site: 'Pierces the clavipectoral fascia', branchesHere: ['branches to pectoralis major (clavicular and upper sternocostal parts)'], muscles: ['pectoralis-major-clavicular', 'pectoralis-major-sternocostal'] },
    ],
    sensoryTerritory: 'None (motor).',
    commonLesionSites: [
      {
        site: 'Infraclavicular plexus',
        clues: 'Clavicular pectoralis weakness accompanies lateral cord or upper/middle trunk lesions; helps place a lesion proximal to the musculocutaneous nerve.',
        causes: 'Infraclavicular trauma, lateral cord plexopathy.',
      },
    ],
    source: src(M90, 'Table 90.1 — pectoral nerves'),
  },
  {
    id: 'medial-pectoral',
    name: 'Medial pectoral nerve',
    roots: ['C8', 'T1'],
    plexus: 'brachial',
    course: [
      { site: 'Medial cord (C8–T1)', branchesHere: ['medial pectoral nerve arises'], muscles: [] },
      { site: 'Pierces pectoralis minor', branchesHere: ['branches to pectoralis minor', 'branches to lower sternocostal pectoralis major'], muscles: ['pectoralis-major-sternocostal'] },
    ],
    sensoryTerritory: 'None (motor).',
    commonLesionSites: [
      {
        site: 'Infraclavicular plexus',
        clues: 'Sternocostal pectoralis weakness accompanying an ulnar + median-C8/T1 pattern supports a medial cord/lower trunk lesion rather than ulnar neuropathy.',
        causes: 'Medial cord plexopathy (trauma, tumour, post-radiation).',
      },
    ],
    source: src(M90, 'Table 90.1 — pectoral nerves'),
  },
  {
    id: 'medial-antebrachial-cutaneous',
    name: 'Medial antebrachial cutaneous nerve',
    roots: ['C8', 'T1'],
    plexus: 'brachial',
    course: [
      { site: 'Medial cord (C8–T1) in the axilla — a direct branch of the cord, separate from (proximal to) the ulnar nerve; the medial brachial cutaneous nerve (T1–T2, medial arm) arises alongside', branchesHere: ['medial antebrachial cutaneous nerve'], muscles: [] },
      { site: 'Medial arm with the basilic vein; pierces the deep fascia in mid-arm', branchesHere: ['anterior and posterior (ulnar) branches to the medial forearm'], muscles: [] },
    ],
    sensoryTerritory: 'Medial (ulnar) forearm from the elbow to the wrist.',
    commonLesionSites: [
      {
        site: 'Medial cord / lower trunk',
        clues: 'Medial forearm numbness (and reduced MABC SNAP) with C8–T1 weakness = lesion proximal to the ulnar nerve (medial cord, lower trunk or, if SNAP normal, C8–T1 roots).',
        causes: 'Neurogenic thoracic outlet syndrome (cervical rib/band), Pancoast tumour, post-radiation plexopathy, median sternotomy.',
      },
      {
        site: 'Elbow / forearm',
        clues: 'Pure medial forearm numbness.',
        causes: 'Venipuncture, elbow surgery (including ulnar nerve transposition).',
      },
    ],
    source: src(UTD_UE, 'Brachial plexopathy — fixed sensory loss in the medial forearm indicates lower trunk/medial cord'),
  },
  // ======================================== radial
  {
    id: 'radial',
    name: 'Radial nerve (including posterior interosseous and superficial radial nerves)',
    roots: ['C5', 'C6', 'C7', 'C8', 'T1'],
    plexus: 'brachial',
    course: [
      { site: 'Axilla — continuation of the posterior cord (C5–C8)', branchesHere: ['posterior cutaneous nerve of the arm', 'branches to long and medial heads of triceps'], muscles: ['triceps'] },
      { site: 'Upper arm, proximal to the spiral groove', branchesHere: ['branch to lateral head of triceps', 'branch to anconeus (with nerve to medial head)', 'posterior antebrachial cutaneous nerve (arises just above or within the groove)'], muscles: ['triceps'] },
      { site: 'Spiral (radial) groove of the mid-humerus — nerve lies directly on bone; no motor branches here', branchesHere: [], muscles: [] },
      { site: 'Lateral arm above the elbow (after piercing the lateral intermuscular septum)', branchesHere: ['branch to brachioradialis', 'branch to extensor carpi radialis longus', '(branch to lateral brachialis)'], muscles: ['brachioradialis', 'extensor-carpi-radialis-longus'] },
      { site: 'Elbow (in front of the lateral epicondyle) — terminal division', branchesHere: ['superficial radial nerve (sensory)', 'posterior interosseous nerve (motor)', 'branch to extensor carpi radialis brevis (from PIN or main trunk)'], muscles: [] },
      { site: 'Posterior interosseous nerve: proximal to and within supinator (arcade of Frohse)', branchesHere: ['branches to supinator (usually before the arcade)'], muscles: ['supinator'] },
      { site: 'Posterior interosseous nerve: posterior forearm, after exiting supinator', branchesHere: ['extensor carpi ulnaris', 'extensor digitorum', 'extensor digiti minimi', 'abductor pollicis longus', 'extensor pollicis longus and brevis', 'extensor indicis (last)'], muscles: ['extensor-carpi-ulnaris', 'extensor-digitorum', 'abductor-pollicis-longus', 'extensor-pollicis-longus', 'extensor-pollicis-brevis', 'extensor-indicis'] },
      { site: 'Superficial radial nerve: emerges from under brachioradialis in the distal forearm → dorsoradial wrist and hand', branchesHere: ['dorsal digital nerves to thumb, index, middle and radial half of ring finger'], muscles: [] },
    ],
    sensoryTerritory: 'Posterior arm (posterior cutaneous nerve of arm), posterior forearm (posterior antebrachial cutaneous), dorsoradial hand and dorsum of the thumb, index, middle and radial half of the ring finger proximal to the distal phalanges (superficial radial); autonomous zone = dorsal first web space.',
    commonLesionSites: [
      {
        site: 'Axilla',
        clues: 'Wrist and finger drop PLUS triceps weakness and lost triceps reflex; sensory loss may include posterior arm/forearm. Check deltoid and latissimus — if weak, the lesion is the posterior cord, not the radial nerve.',
        causes: 'Crutch palsy, proximal humeral fracture/dislocation, trauma.',
      },
      {
        site: 'Spiral groove (mid-humerus)',
        clues: 'Wrist drop, finger drop, weak brachioradialis and supinator, triceps spared (reflex normal), sensory loss on the dorsoradial hand. Apparent finger abduction/grip weakness disappears when the wrist is passively extended.',
        causes: '"Saturday night palsy" (compression during deep sleep/intoxication), humeral shaft fracture, tourniquet, prolonged positioning.',
      },
      {
        site: 'Posterior interosseous nerve (radial tunnel / arcade of Frohse)',
        clues: 'Finger and thumb extension weakness ("finger drop") without true wrist drop; wrist extends with radial deviation (ECU weak, ECRL spared); brachioradialis normal; NO sensory loss. Forearm pain in "radial tunnel syndrome".',
        causes: 'Arcade of Frohse entrapment, lipoma/ganglion, rheumatoid elbow synovitis, Monteggia fracture, neuralgic amyotrophy.',
      },
      {
        site: 'Superficial radial nerve at the wrist (cheiralgia paresthetica)',
        clues: 'Paraesthesia/numbness of the dorsoradial hand only; no weakness.',
        causes: 'Tight watch strap or handcuffs, wrist surgery (de Quervain release), forearm cannulation.',
      },
    ],
    source: src(UTD_UE, 'Radial nerve syndromes'),
  },
  // ======================================== median
  {
    id: 'median',
    name: 'Median nerve (including anterior interosseous nerve)',
    roots: ['C6', 'C7', 'C8', 'T1', 'C5'],
    plexus: 'brachial',
    course: [
      { site: 'Axilla — formed by the lateral cord contribution (C6–C7: sensation to thumb/index/middle, pronator teres, FCR) and the medial cord contribution (C8–T1: long finger flexors and thenar muscles)', branchesHere: [], muscles: [] },
      { site: 'Upper arm with the brachial artery — no branches', branchesHere: [], muscles: [] },
      { site: 'Distal humerus (supracondylar process / ligament of Struthers in a minority)', branchesHere: ['branch to pronator teres (may arise just above the elbow)'], muscles: ['pronator-teres'] },
      { site: 'Antecubital fossa / elbow', branchesHere: ['branches to flexor carpi radialis, palmaris longus and flexor digitorum superficialis'], muscles: ['flexor-carpi-radialis', 'flexor-digitorum-superficialis'] },
      { site: 'Proximal forearm — between the two heads of pronator teres and under the FDS arch', branchesHere: ['anterior interosseous nerve (pure motor) arises'], muscles: [] },
      { site: 'Anterior interosseous nerve on the interosseous membrane', branchesHere: ['flexor pollicis longus', 'FDP to index and middle fingers', 'pronator quadratus (last)'], muscles: ['flexor-pollicis-longus', 'fdp-index-middle', 'pronator-quadratus'] },
      { site: 'Distal forearm, a few cm proximal to the wrist crease', branchesHere: ['palmar cutaneous branch — passes SUPERFICIAL to the transverse carpal ligament to supply the thenar eminence/lateral palm'], muscles: [] },
      { site: 'Carpal tunnel (beneath the transverse carpal ligament with 9 flexor tendons)', branchesHere: ['recurrent motor (thenar) branch', 'palmar digital nerves', 'branches to lumbricals 1–2'], muscles: ['abductor-pollicis-brevis', 'opponens-pollicis', 'flexor-pollicis-brevis', 'lumbricals-1-2'] },
    ],
    sensoryTerritory: 'Palmar thumb, index, middle and radial half of the ring finger (plus their dorsal distal tips) via digital nerves; thenar eminence / lateral palm via the palmar cutaneous branch (spared in carpal tunnel syndrome).',
    commonLesionSites: [
      {
        site: 'Carpal tunnel (wrist)',
        clues: 'Nocturnal painful paraesthesia in digits 1–3½ (may radiate to forearm), Tinel/Phalen; weak/wasted APB and opponens in severe cases; thenar-eminence sensation spared; forearm median muscles (PT, FCR, FPL) normal.',
        causes: 'Idiopathic entrapment (most common mononeuropathy); pregnancy, diabetes, hypothyroidism, RA, amyloidosis, acromegaly, wrist fracture, repetitive use.',
      },
      {
        site: 'Proximal forearm (pronator teres syndrome)',
        clues: 'Forearm pain; median sensory loss INCLUDING the thenar eminence/lateral palm; weakness may involve FCR, FPL, FDS. Rare.',
        causes: 'Entrapment within pronator teres / FDS arch, repetitive forceful pronation; often part of neuralgic amyotrophy.',
      },
      {
        site: 'Anterior interosseous nerve',
        clues: 'Cannot make an "OK" sign (pinch with flexed thumb and index tips) — FPL and FDP-index weak, pronator quadratus weak; NO sensory loss.',
        causes: 'Neuralgic amyotrophy (most common), forearm trauma/fracture, compression.',
      },
      {
        site: 'Above the elbow (ligament of Struthers, humerus, vasculitic infarct)',
        clues: 'All median muscles including pronator teres weak, plus median sensory loss including the palm.',
        causes: 'Supracondylar process/ligament of Struthers, humeral fracture, vasculitic nerve infarction just above the elbow, compression ("honeymoon palsy").',
      },
    ],
    source: src(UTD_UE, 'Median nerve syndromes'),
  },
  // ======================================== ulnar
  {
    id: 'ulnar',
    name: 'Ulnar nerve',
    roots: ['C8', 'T1', 'C7'],
    plexus: 'brachial',
    course: [
      { site: 'Axilla — terminal branch of the medial cord (C8–T1; variable C7 via the lateral cord). The medial brachial and medial antebrachial cutaneous nerves leave the medial cord here, NOT from the ulnar nerve', branchesHere: [], muscles: [] },
      { site: 'Upper arm (medial, through the medial intermuscular septum) — no branches', branchesHere: [], muscles: [] },
      { site: 'Elbow — retroepicondylar (condylar) groove, then cubital tunnel under the humeroulnar aponeurosis and between the heads of FCU', branchesHere: ['branches to flexor carpi ulnaris (often arise at or below the elbow, so FCU is frequently spared in UNE)'], muscles: ['flexor-carpi-ulnaris'] },
      { site: 'Proximal forearm', branchesHere: ['branch to FDP of the ring and little fingers'], muscles: ['fdp-ring-little'] },
      { site: 'Distal forearm, several cm (≈5–8 cm) proximal to the wrist', branchesHere: ['dorsal ulnar cutaneous branch (dorsal ulnar hand, dorsum of little and ulnar ring finger)', 'palmar cutaneous branch (hypothenar skin)'], muscles: [] },
      { site: "Wrist — Guyon's canal (between pisiform and hook of hamate)", branchesHere: ['superficial branch: palmaris brevis + palmar sensation of the little finger and ulnar half of the ring finger', 'deep motor branch'], muscles: [] },
      { site: 'Deep motor branch — hypothenar portion', branchesHere: ['abductor, flexor and opponens digiti minimi'], muscles: ['abductor-digiti-minimi'] },
      { site: 'Deep palmar branch crossing the palm (distal to the hypothenar branches)', branchesHere: ['lumbricals 3–4', 'all palmar and dorsal interossei', 'adductor pollicis', 'deep head of FPB', 'first dorsal interosseous (last)'], muscles: ['lumbricals-3-4', 'interossei', 'adductor-pollicis', 'first-dorsal-interosseous'] },
    ],
    sensoryTerritory: 'Palmar and dorsal little finger and ulnar half of the ring finger, ulnar palm (palmar cutaneous) and dorsal ulnar hand (dorsal ulnar cutaneous). Does NOT extend more than a few cm above the wrist — medial forearm skin belongs to the medial antebrachial cutaneous nerve (medial cord).',
    commonLesionSites: [
      {
        site: 'Elbow (retroepicondylar groove / cubital tunnel)',
        clues: 'Numbness of digit 5 and ulnar digit 4 including the DORSAL ulnar hand; weak interossei/FDI, ADM, adductor pollicis (Froment), FDP 4–5 weak; FCU often spared; elbow pain/Tinel; medial forearm sensation normal.',
        causes: 'Compression in the groove (leaning on elbows, prolonged flexion, perioperative), cubital tunnel entrapment, old elbow fracture/valgus deformity — 2nd most common upper limb entrapment.',
      },
      {
        site: "Wrist (Guyon's canal)",
        clues: 'Ulnar hand weakness and palmar digit 4–5 numbness with SPARED dorsal ulnar hand sensation (dorsal cutaneous branch arises proximal) and normal FDP 4–5 / FCU; hypothenar muscles may be less affected than FDI.',
        causes: 'Ganglion, hook-of-hamate fracture, cycling (handlebar pressure), tool use, ulnar artery aneurysm.',
      },
      {
        site: 'Deep palmar branch (distal palm)',
        clues: 'Pure motor: FDI/interossei/adductor pollicis weak with hypothenar muscles SPARED and no sensory loss (mimics motor neuron disease).',
        causes: 'Ganglion, repetitive pressure (cyclists, tool handles), trauma.',
      },
      {
        site: 'Forearm / above the elbow',
        clues: 'Ulnar pattern with FCU and FDP 4–5 involved; above-elbow lesions are classically vasculitic infarcts.',
        causes: 'Vasculitic mononeuritis multiplex (infarction just above the elbow), diabetes, trauma.',
      },
    ],
    source: src(UTD_UE, 'Ulnar nerve syndromes'),
  },
  // ======================================== trunk
  {
    id: 'thoracoabdominal',
    name: 'Thoracoabdominal (lower intercostal and subcostal) nerves',
    roots: ['T7', 'T8', 'T9', 'T10', 'T11', 'T12'],
    plexus: 'none',
    course: [
      { site: 'Ventral rami T7–T11 run in the intercostal spaces (T12 = subcostal nerve)', branchesHere: ['intercostal muscles', 'lateral cutaneous branches (mid-axillary line)'], muscles: [] },
      { site: 'Abdominal wall, between internal oblique and transversus abdominis → pierce the rectus sheath', branchesHere: ['branches to obliques, transversus abdominis and rectus abdominis', 'anterior cutaneous branches'], muscles: ['rectus-abdominis'] },
    ],
    sensoryTerritory: 'Segmental bands of the lower chest and abdominal wall (T10 = umbilicus).',
    commonLesionSites: [
      {
        site: 'Root / intercostal nerve',
        clues: 'Band-like burning pain and dysaesthesia; segmental abdominal wall bulging (pseudo-hernia); Beevor sign with lower abdominal weakness.',
        causes: 'Diabetic thoracoabdominal radiculoneuropathy, herpes zoster, thoracic disc or tumour, flank/abdominal surgical incisions.',
      },
    ],
    source: src(UTD_LE, 'Diabetic amyotrophy — thoracic involvement'),
  },
  {
    id: 'posterior-primary-rami',
    name: 'Posterior (dorsal) primary rami',
    roots: ['C2', 'C3', 'C4', 'C5', 'C6', 'C7', 'C8', 'T1', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2', 'S3', 'S4', 'S5'],
    plexus: 'none',
    course: [
      { site: 'Spinal nerve just beyond the intervertebral foramen (immediately distal to the dorsal root ganglion) — dorsal ramus separates from the ventral ramus before any plexus', branchesHere: ['medial branch (multifidus, facet joint)', 'lateral branch (erector spinae, skin of the back; C2 = greater occipital nerve)'], muscles: ['cervical-paraspinals', 'lumbosacral-paraspinals'] },
    ],
    sensoryTerritory: 'Paramedian strip of skin over the posterior neck, back and buttock; occipital scalp (C2).',
    commonLesionSites: [
      {
        site: 'Root (proximal to the rami split)',
        clues: 'Paraspinal denervation on needle EMG localizes a lesion to the root/anterior horn and excludes a pure plexus or nerve lesion (sensitivity is imperfect).',
        causes: 'Radiculopathy, polyradiculopathy, motor neuron disease; false positives after spine surgery.',
      },
    ],
    source: src(UTD_BP, 'Needle EMG localization (paraspinal examination)'),
  },
  // ======================================== lumbar plexus
  {
    id: 'femoral',
    name: 'Femoral nerve (including saphenous nerve)',
    roots: ['L3', 'L4', 'L2'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Lumbar plexus within psoas — posterior divisions of the L2–L4 ventral rami (psoas itself is supplied by direct L1–L3 plexus branches)', branchesHere: ['(direct plexus branches to psoas)'], muscles: ['iliopsoas'] },
      { site: 'Iliac fossa, in the groove between psoas and iliacus (retroperitoneal)', branchesHere: ['branch to iliacus'], muscles: ['iliopsoas'] },
      { site: 'Under the inguinal ligament, lateral to the femoral artery', branchesHere: [], muscles: [] },
      { site: 'Femoral triangle — anterior division', branchesHere: ['branch to sartorius (and pectineus)', 'intermediate and medial cutaneous nerves of the thigh'], muscles: ['sartorius'] },
      { site: 'Femoral triangle — posterior division', branchesHere: ['branches to rectus femoris and vastus lateralis, intermedius and medialis', 'saphenous nerve'], muscles: ['quadriceps'] },
      { site: "Saphenous nerve — adductor (Hunter's) canal → medial knee → medial leg", branchesHere: ['infrapatellar branch', 'medial crural cutaneous branches to the medial leg, medial malleolus and medial arch'], muscles: [] },
    ],
    sensoryTerritory: 'Anterior and medial thigh (anterior cutaneous branches); medial knee, medial leg, medial malleolus and medial arch of the foot (saphenous).',
    commonLesionSites: [
      {
        site: 'Retroperitoneum / pelvis (above the inguinal ligament)',
        clues: 'Quadriceps weakness, lost knee jerk, anterior thigh + medial leg numbness, PLUS iliopsoas (hip flexion) weakness; adductors normal (if weak → lumbar plexus). Groin/flank pain with hematoma.',
        causes: 'Retroperitoneal/iliacus hematoma (anticoagulation), psoas abscess, pelvic or abdominal surgery (self-retaining retractors), renal transplantation, diabetes.',
      },
      {
        site: 'Inguinal ligament / femoral triangle',
        clues: 'Quadriceps weakness, lost knee jerk, saphenous and anterior thigh sensory loss, iliopsoas SPARED.',
        causes: 'Prolonged lithotomy positioning, hip arthroplasty, femoral artery puncture/catheterization, femoral nerve block, inguinal node biopsy, childbirth.',
      },
      {
        site: 'Saphenous nerve (knee / leg)',
        clues: 'Pure sensory loss of the medial leg/ankle; infrapatellar branch lesion → small numb patch below the knee with lancinating pain (gonyalgia paresthetica).',
        causes: 'Knee surgery/arthroscopy, saphenous vein harvest or varicose vein surgery, trauma.',
      },
    ],
    source: src(UTD_LE, 'Femoral nerve'),
  },
  {
    id: 'obturator',
    name: 'Obturator nerve',
    roots: ['L2', 'L3', 'L4'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Lumbar plexus — anterior divisions of L2–L4, emerging from the medial border of psoas', branchesHere: [], muscles: [] },
      { site: 'Lateral pelvic wall, anterior to the sacroiliac joint', branchesHere: [], muscles: [] },
      { site: 'Obturator canal', branchesHere: ['branch to obturator externus', 'divides into anterior and posterior branches'], muscles: [] },
      { site: 'Medial thigh — anterior branch', branchesHere: ['adductor longus, adductor brevis, gracilis (± pectineus)', 'cutaneous branch to the medial thigh'], muscles: ['hip-adductors'] },
      { site: 'Medial thigh — posterior branch', branchesHere: ['adductor magnus (adductor part), adductor brevis'], muscles: ['hip-adductors'] },
    ],
    sensoryTerritory: 'Small, variable area of the distal medial thigh (occasionally just below the medial knee).',
    commonLesionSites: [
      {
        site: 'Pelvis / obturator canal',
        clues: 'Weak thigh adduction (circumducting, wide-based gait), medial thigh pain/numbness; knee jerk and quadriceps normal; adductor reflex reduced.',
        causes: 'Pelvic surgery (lymphadenectomy, retropubic procedures), pelvic tumour (e.g., bladder cancer), pelvic fracture, obturator hernia, difficult labour, hip arthroplasty.',
      },
    ],
    source: src(UTD_LE, 'Obturator nerve'),
  },
  {
    id: 'lateral-femoral-cutaneous',
    name: 'Lateral femoral cutaneous nerve',
    roots: ['L2', 'L3'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Lumbar plexus (L2–L3 posterior divisions), lateral border of psoas', branchesHere: [], muscles: [] },
      { site: 'Crosses iliacus toward the anterior superior iliac spine', branchesHere: [], muscles: [] },
      { site: 'Passes under or through the inguinal ligament just medial to the ASIS', branchesHere: [], muscles: [] },
      { site: 'Thigh — anterior and posterior branches', branchesHere: ['cutaneous branches to the anterolateral and lateral thigh'], muscles: [] },
    ],
    sensoryTerritory: 'Anterolateral and lateral thigh down toward the knee (pure sensory nerve).',
    commonLesionSites: [
      {
        site: 'Inguinal ligament near the ASIS (meralgia paresthetica)',
        clues: 'Burning paraesthesia/numbness of the lateral thigh, worse standing/walking; NO weakness, knee jerk normal, no sensory loss below the knee.',
        causes: 'Obesity, pregnancy, tight belts/garments, diabetes, older age; iliac crest graft harvest, hip surgery, prone positioning.',
      },
    ],
    source: src(H446, 'Lateral femoral cutaneous neuropathy (meralgia paresthetica)'),
  },
  // ======================================== sacral plexus
  {
    id: 'superior-gluteal',
    name: 'Superior gluteal nerve',
    roots: ['L5', 'L4', 'S1'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Sacral plexus — posterior divisions of L4–S1', branchesHere: [], muscles: [] },
      { site: 'Leaves the pelvis through the greater sciatic foramen ABOVE piriformis', branchesHere: [], muscles: [] },
      { site: 'Between gluteus medius and minimus', branchesHere: ['gluteus medius', 'gluteus minimus', 'tensor fasciae latae'], muscles: ['gluteus-medius-minimus', 'tensor-fasciae-latae'] },
    ],
    sensoryTerritory: 'None (motor).',
    commonLesionSites: [
      {
        site: 'Gluteal region',
        clues: 'Weak hip abduction/internal rotation, Trendelenburg sign and waddling (Trendelenburg) gait; no sensory loss; foot strength normal (vs L5 radiculopathy).',
        causes: 'Misplaced intramuscular gluteal injection, hip arthroplasty (lateral/anterolateral approaches), pelvic fracture or mass.',
      },
    ],
    source: src(M90, 'The sacral plexus: superior gluteal nerve'),
  },
  {
    id: 'inferior-gluteal',
    name: 'Inferior gluteal nerve',
    roots: ['S1', 'L5', 'S2'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Sacral plexus — posterior divisions of L5–S2', branchesHere: [], muscles: [] },
      { site: 'Leaves the pelvis through the greater sciatic foramen BELOW piriformis (with the sciatic and posterior femoral cutaneous nerves)', branchesHere: [], muscles: [] },
      { site: 'Deep surface of gluteus maximus', branchesHere: ['gluteus maximus'], muscles: ['gluteus-maximus'] },
    ],
    sensoryTerritory: 'None (motor).',
    commonLesionSites: [
      {
        site: 'Gluteal region',
        clues: 'Weak hip extension (difficulty climbing stairs/rising from a chair) and buttock wasting; often accompanied by posterior femoral cutaneous involvement (posterior thigh numbness).',
        causes: 'Posterior approach hip arthroplasty, intramuscular injection, pelvic tumour, colorectal surgery.',
      },
    ],
    source: src(M90, 'The sacral plexus: inferior gluteal nerve'),
  },
  {
    id: 'posterior-femoral-cutaneous',
    name: 'Posterior femoral cutaneous nerve (posterior cutaneous nerve of the thigh)',
    roots: ['S1', 'S2', 'S3'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Sacral plexus (S1–S3, anterior and posterior divisions)', branchesHere: [], muscles: [] },
      { site: 'Greater sciatic foramen below piriformis, posteromedial to the sciatic nerve', branchesHere: ['inferior cluneal nerves (lower buttock)', 'perineal branches'], muscles: [] },
      { site: 'Posterior thigh deep to the fascia lata down to the popliteal fossa', branchesHere: ['cutaneous branches to the posterior thigh and popliteal fossa'], muscles: [] },
    ],
    sensoryTerritory: 'Lower buttock, posterior thigh, popliteal fossa and part of the perineum/posterior scrotum or labia.',
    commonLesionSites: [
      {
        site: 'Gluteal region',
        clues: 'Posterior thigh numbness without weakness. Its involvement separates sacral plexus / S1–S3 root lesions from sciatic neuropathy, in which posterior thigh sensation is spared.',
        causes: 'Intramuscular injection, gluteal hematoma/tumour, prolonged sitting/cycling, sacral plexopathy.',
      },
    ],
    source: src(UTD_LSP, 'Anatomy — sacral plexus branches'),
  },
  {
    id: 'sciatic',
    name: 'Sciatic nerve (tibial and peroneal divisions)',
    roots: ['L4', 'L5', 'S1', 'S2', 'S3'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Sacral plexus on the posterolateral pelvic wall: lumbosacral trunk (L4–L5) + S1–S3. Anterior divisions → tibial (medial) division; posterior divisions → peroneal (lateral) division', branchesHere: ['(superior and inferior gluteal and posterior femoral cutaneous nerves arise from the plexus, NOT from the sciatic nerve)'], muscles: [] },
      { site: 'Greater sciatic notch, below (or through) piriformis — gluteal region; no branches in the buttock', branchesHere: [], muscles: [] },
      { site: 'Posterior thigh — tibial division branches', branchesHere: ['semitendinosus', 'semimembranosus', 'biceps femoris long head', 'hamstring part of adductor magnus'], muscles: ['medial-hamstrings', 'biceps-femoris-long-head'] },
      { site: 'Posterior thigh — peroneal division branch', branchesHere: ['biceps femoris short head (the only thigh muscle from the peroneal division)'], muscles: ['biceps-femoris-short-head'] },
      { site: 'Distal thigh / apex of the popliteal fossa', branchesHere: ['divides into the tibial nerve and the common peroneal (fibular) nerve'], muscles: [] },
    ],
    sensoryTerritory: 'Via its terminal branches: the entire foot except the medial arch/ankle (saphenous), and the lateral and posterior leg (sural, superficial and deep peroneal, lateral sural cutaneous). Thigh skin is NOT sciatic (posterior thigh = posterior femoral cutaneous).',
    commonLesionSites: [
      {
        site: 'Sciatic notch / gluteal region',
        clues: 'Hamstring weakness plus weakness of all muscles below the knee (foot drop + plantar-flexion weakness, or flail foot); ankle jerk lost, knee jerk normal; hip abduction/extension NORMAL (gluteal nerves spared); sensory loss in the foot and lateral/posterior leg sparing the medial leg (saphenous) and the thigh.',
        causes: 'Hip arthroplasty, hip fracture/dislocation, misplaced buttock injection, external compression (coma, prolonged immobilization), pelvic mass/hematoma; piriformis syndrome is controversial.',
      },
      {
        site: 'Mid-thigh',
        clues: 'As above but hamstrings may be partly spared. Peroneal division is usually affected more than the tibial division, mimicking a peroneal neuropathy (check biceps short head on EMG, ankle jerk, sural SNAP).',
        causes: 'Femur fracture, mass, ischaemic infarction (vasculitis — the most common lower-limb nerve infarct site), gunshot wound.',
      },
    ],
    source: src(UTD_LE, 'Sciatic nerve'),
  },
  {
    id: 'common-peroneal',
    name: 'Common fibular (peroneal) nerve — deep and superficial branches',
    roots: ['L5', 'L4', 'S1', 'S2'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Peroneal division of the sciatic nerve in the thigh (supplies biceps femoris short head above the knee — see sciatic)', branchesHere: [], muscles: [] },
      { site: 'Popliteal fossa (lateral, along the biceps femoris tendon)', branchesHere: ['lateral sural cutaneous nerve (upper lateral calf)', 'sural communicating branch (joins the medial sural cutaneous nerve to form the sural nerve)'], muscles: [] },
      { site: 'Fibular head/neck — superficial, against bone; enters the fibular tunnel under the origin of peroneus longus', branchesHere: ['articular branch to the knee', 'divides into superficial and deep fibular nerves'], muscles: [] },
      { site: 'Superficial fibular nerve — lateral compartment', branchesHere: ['peroneus longus', 'peroneus brevis'], muscles: ['peroneus-longus-brevis'] },
      { site: 'Superficial fibular nerve — pierces the crural fascia in the distal third of the leg', branchesHere: ['medial and intermediate dorsal cutaneous nerves (lower lateral leg and dorsum of foot except the first web space)'], muscles: [] },
      { site: 'Deep fibular nerve — anterior compartment', branchesHere: ['tibialis anterior', 'extensor digitorum longus', 'extensor hallucis longus', 'peroneus tertius'], muscles: ['tibialis-anterior', 'extensor-digitorum-longus', 'extensor-hallucis-longus'] },
      { site: 'Deep fibular nerve — ankle (anterior tarsal tunnel under the extensor retinaculum)', branchesHere: ['lateral branch to extensor digitorum brevis', 'medial cutaneous branch to the first dorsal web space'], muscles: ['extensor-digitorum-brevis'] },
    ],
    sensoryTerritory: 'Upper lateral calf (lateral sural cutaneous), lower lateral leg and dorsum of the foot (superficial fibular), first dorsal web space (deep fibular).',
    commonLesionSites: [
      {
        site: 'Fibular head / neck',
        clues: 'Acute painless foot drop with steppage gait; weak dorsiflexion, toe extension AND eversion; inversion (tibialis posterior), plantar flexion, hip abduction normal; ankle jerk normal; sensory loss of lateral shin and dorsum of foot incl. first web space.',
        causes: 'Habitual leg crossing, prolonged squatting or kneeling, weight loss, prolonged lying/surgery/hospitalization, casts, fibular fracture, knee dislocation, ganglion.',
      },
      {
        site: 'Popliteal fossa',
        clues: 'As for fibular head; pain prominent in vasculitic lesions. Lateral calf numbness (lateral sural cutaneous) suggests a lesion above the fibular head.',
        causes: "Baker's cyst, vasculitic nerve infarction, trauma.",
      },
      {
        site: 'Deep fibular nerve (anterior compartment or ankle)',
        clues: 'Foot drop WITHOUT eversion weakness and sensory loss confined to the first web space; at the ankle only EDB wasting and web-space numbness.',
        causes: 'Anterior compartment syndrome, selective fascicular compression at the fibular neck; tight shoe straps/rims at the ankle.',
      },
      {
        site: 'Superficial fibular nerve',
        clues: 'Eversion weakness (if proximal) and numbness of the lateral lower leg/dorsum of foot, sparing the first web space; distal lesions are purely sensory.',
        causes: 'Fascial entrapment where it pierces the crural fascia, ankle sprain, lateral compartment syndrome.',
      },
    ],
    source: src(UTD_LE, 'Fibular (peroneal) nerve'),
  },
  {
    id: 'tibial',
    name: 'Tibial nerve (including plantar nerves and sural contribution)',
    roots: ['S1', 'L4', 'L5', 'S2', 'S3'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Tibial division of the sciatic nerve in the thigh (hamstrings supplied in the thigh — see sciatic)', branchesHere: [], muscles: [] },
      { site: 'Popliteal fossa', branchesHere: ['medial sural cutaneous nerve (forms the sural nerve with the peroneal communicating branch)', 'branches to gastrocnemius (both heads), soleus, plantaris and popliteus'], muscles: ['gastrocnemius', 'soleus'] },
      { site: 'Leg — deep posterior compartment (deep to soleus)', branchesHere: ['tibialis posterior', 'flexor digitorum longus', 'flexor hallucis longus'], muscles: ['tibialis-posterior', 'flexor-digitorum-longus', 'flexor-hallucis-longus'] },
      { site: 'Medial ankle, at or just proximal to the flexor retinaculum', branchesHere: ['medial calcaneal branches (heel sensation; often arise proximal to the tarsal tunnel)'], muscles: [] },
      { site: 'Tarsal tunnel (behind the medial malleolus under the flexor retinaculum)', branchesHere: ['divides into medial and lateral plantar nerves'], muscles: [] },
      { site: 'Medial plantar nerve (sole)', branchesHere: ['abductor hallucis, flexor digitorum brevis, flexor hallucis brevis, first lumbrical', 'sensation of the medial sole and plantar medial 3½ toes'], muscles: ['abductor-hallucis'] },
      { site: 'Lateral plantar nerve (sole)', branchesHere: ['abductor digiti minimi pedis, quadratus plantae, interossei, lumbricals 2–4, adductor hallucis', 'sensation of the lateral sole and lateral 1½ toes'], muscles: ['foot-interossei'] },
    ],
    sensoryTerritory: 'Sole of the foot (medial and lateral plantar nerves) and heel (medial calcaneal branches); via the sural nerve (with peroneal contribution) the posterolateral lower calf, lateral ankle and lateral border of the foot.',
    commonLesionSites: [
      {
        site: 'Tarsal tunnel (ankle)',
        clues: 'Burning/numbness of the sole and toes, worse at night/after standing; sensory loss on the plantar foot NOT extending to the dorsum; heel often spared; Tinel behind the medial malleolus; ankle jerk normal; intrinsic wasting only if severe.',
        causes: 'Prior ankle fracture/dislocation (most true cases), ganglion, tenosynovitis/RA, tumour; idiopathic tarsal tunnel is rare.',
      },
      {
        site: 'Popliteal fossa',
        clues: 'Weak plantar flexion and inversion, toe flexion; sole + sural numbness; ankle jerk reduced.',
        causes: "Baker's cyst, trauma, tumour (rare — deep location protects the nerve).",
      },
      {
        site: 'Plantar nerves (foot)',
        clues: 'Medial or lateral plantar sensory loss / focal intrinsic weakness only.',
        causes: "Trauma, fibrosis, entrapment (e.g., 'jogger's foot' — medial plantar nerve).",
      },
    ],
    source: src(UTD_LE, 'Tibial nerve'),
  },
  {
    id: 'pudendal',
    name: 'Pudendal nerve',
    roots: ['S2', 'S3', 'S4'],
    plexus: 'lumbosacral',
    course: [
      { site: 'Sacral plexus (S2–S4 ventral rami; motor neurons in Onuf nucleus S2–S4)', branchesHere: [], muscles: [] },
      { site: 'Leaves the pelvis through the greater sciatic foramen below piriformis, hooks around the sacrospinous ligament/ischial spine and re-enters through the lesser sciatic foramen', branchesHere: [], muscles: [] },
      { site: "Pudendal (Alcock's) canal on the lateral wall of the ischioanal fossa", branchesHere: ['inferior rectal (anal) nerve → external anal sphincter and perianal skin'], muscles: ['external-anal-sphincter'] },
      { site: 'Perineum', branchesHere: ['perineal nerve → external urethral sphincter, bulbospongiosus, ischiocavernosus, perineal skin, posterior scrotum/labia', 'dorsal nerve of the penis/clitoris (sensory)'], muscles: [] },
    ],
    sensoryTerritory: 'Perineum, perianal skin, posterior scrotum/labia and the penis/clitoris.',
    commonLesionSites: [
      {
        site: "Sacrospinous ligament / Alcock's canal",
        clues: 'Perineal burning pain worse with sitting and relieved by standing or sitting on a toilet seat; no leg weakness or leg sensory loss; may have reduced anal wink/bulbocavernosus and sphincter or sexual dysfunction. Unilateral perineal findings with normal legs distinguish it from cauda equina/conus lesions.',
        causes: 'Childbirth (stretch), prolonged cycling or sitting, pelvic surgery/fracture, chronic straining.',
      },
    ],
    source: {
      book: 'Paper',
      where: 'Labat JJ et al. Diagnostic criteria for pudendal neuralgia by pudendal nerve entrapment (Nantes criteria). Neurourol Urodyn 2008',
      detail: 'Anatomy/innervation also in Merritt14 Ch 126 (Onuf nucleus S2–S4 via pudendal nerves)',
    },
  },
];

// ---------------------------------------------------------------- 5. plexus graphs

export type PlexusNodeKind = 'root' | 'trunk' | 'division' | 'cord' | 'plexus-part' | 'nerve' | 'branch';

export interface PlexusNode {
  id: string;
  name: string;
  kind: PlexusNodeKind;
  /** layout column for a schematic: 0 = roots (proximal) → larger = more distal */
  layer: number;
  /** upstream node ids (computed from `to` of other nodes) */
  from: string[];
  /** downstream node ids */
  to: string[];
  /** PeripheralNerve.id described in `nerves`, if any */
  nerveId?: string;
  /** spinal roots whose fibres pass through this element */
  roots?: Root[];
  note?: string;
}

export interface PlexusEdge { from: string; to: string }

export interface PlexusGraph {
  id: 'brachial' | 'lumbosacral';
  name: string;
  nodes: PlexusNode[];
  edges: PlexusEdge[];
  sources: SourceRef[];
}

export interface PlexusData { brachial: PlexusGraph; lumbosacral: PlexusGraph }

type RawNode = Omit<PlexusNode, 'from'>;

/** Builds `from` lists and edges from the `to` lists; throws on dangling ids (dev-time check). */
function buildGraph(id: PlexusGraph['id'], name: string, raw: RawNode[], sources: SourceRef[]): PlexusGraph {
  const ids = new Set(raw.map((n) => n.id));
  const edges: PlexusEdge[] = [];
  for (const n of raw) {
    for (const t of n.to) {
      if (!ids.has(t)) throw new Error(`plexus ${id}: node ${n.id} points to unknown node ${t}`);
      edges.push({ from: n.id, to: t });
    }
  }
  const nodes: PlexusNode[] = raw.map((n) => ({ ...n, from: edges.filter((e) => e.to === n.id).map((e) => e.from) }));
  return { id, name, nodes, edges, sources };
}

const brachialRaw: RawNode[] = [
  // roots (ventral rami)
  { id: 'C5-root', name: 'C5 ventral ramus', kind: 'root', layer: 0, roots: ['C5'], to: ['upper-trunk', 'dorsal-scapular', 'long-thoracic', 'phrenic'] },
  { id: 'C6-root', name: 'C6 ventral ramus', kind: 'root', layer: 0, roots: ['C6'], to: ['upper-trunk', 'long-thoracic'] },
  { id: 'C7-root', name: 'C7 ventral ramus', kind: 'root', layer: 0, roots: ['C7'], to: ['middle-trunk', 'long-thoracic'] },
  { id: 'C8-root', name: 'C8 ventral ramus', kind: 'root', layer: 0, roots: ['C8'], to: ['lower-trunk'] },
  { id: 'T1-root', name: 'T1 ventral ramus', kind: 'root', layer: 0, roots: ['T1'], to: ['lower-trunk', 'oculosympathetic-t1'] },
  // branches straight from roots
  { id: 'dorsal-scapular', name: 'Dorsal scapular nerve', kind: 'nerve', layer: 1, nerveId: 'dorsal-scapular', roots: ['C5'], to: [], note: 'Rhomboids. Arises from the C5 root — weakness implies a root-level lesion.' },
  { id: 'long-thoracic', name: 'Long thoracic nerve', kind: 'nerve', layer: 1, nerveId: 'long-thoracic', roots: ['C5', 'C6', 'C7'], to: [], note: 'Serratus anterior. Arises from C5–C7 roots.' },
  { id: 'phrenic', name: 'Phrenic nerve (C5 contribution)', kind: 'nerve', layer: 1, nerveId: 'phrenic', roots: ['C3', 'C4', 'C5'], to: [], note: 'Mainly C3–C4 from the cervical plexus; C5 joins it.' },
  { id: 'oculosympathetic-t1', name: 'T1 white ramus → cervical sympathetic chain', kind: 'branch', layer: 1, roots: ['T1'], to: [], note: 'Preganglionic oculosympathetic fibres leave via the T1 root: a proximal lower-plexus/T1 root lesion (avulsion, Pancoast) causes an ipsilateral Horner syndrome.' },
  // trunks
  { id: 'upper-trunk', name: 'Upper trunk', kind: 'trunk', layer: 1, roots: ['C5', 'C6'], to: ['upper-trunk-anterior-division', 'upper-trunk-posterior-division', 'suprascapular', 'nerve-to-subclavius'] },
  { id: 'middle-trunk', name: 'Middle trunk', kind: 'trunk', layer: 1, roots: ['C7'], to: ['middle-trunk-anterior-division', 'middle-trunk-posterior-division'], note: 'Isolated middle trunk lesions are almost nonexistent; a C7 radiculopathy is far more likely.' },
  { id: 'lower-trunk', name: 'Lower trunk', kind: 'trunk', layer: 1, roots: ['C8', 'T1'], to: ['lower-trunk-anterior-division', 'lower-trunk-posterior-division'] },
  { id: 'suprascapular', name: 'Suprascapular nerve', kind: 'nerve', layer: 2, nerveId: 'suprascapular', roots: ['C5', 'C6'], to: [] },
  { id: 'nerve-to-subclavius', name: 'Nerve to subclavius', kind: 'branch', layer: 2, roots: ['C5', 'C6'], to: [] },
  // divisions (behind the clavicle)
  { id: 'upper-trunk-anterior-division', name: 'Upper trunk — anterior division', kind: 'division', layer: 2, roots: ['C5', 'C6'], to: ['lateral-cord'] },
  { id: 'upper-trunk-posterior-division', name: 'Upper trunk — posterior division', kind: 'division', layer: 2, roots: ['C5', 'C6'], to: ['posterior-cord'] },
  { id: 'middle-trunk-anterior-division', name: 'Middle trunk — anterior division', kind: 'division', layer: 2, roots: ['C7'], to: ['lateral-cord'] },
  { id: 'middle-trunk-posterior-division', name: 'Middle trunk — posterior division', kind: 'division', layer: 2, roots: ['C7'], to: ['posterior-cord'] },
  { id: 'lower-trunk-anterior-division', name: 'Lower trunk — anterior division', kind: 'division', layer: 2, roots: ['C8', 'T1'], to: ['medial-cord'] },
  { id: 'lower-trunk-posterior-division', name: 'Lower trunk — posterior division', kind: 'division', layer: 2, roots: ['C8'], to: ['posterior-cord'], note: 'Small; carries mainly C8 fibres (radial C8 muscles such as EIP, EPL).' },
  // cords (infraclavicular)
  { id: 'lateral-cord', name: 'Lateral cord', kind: 'cord', layer: 3, roots: ['C5', 'C6', 'C7'], to: ['lateral-pectoral', 'musculocutaneous', 'median'] },
  { id: 'posterior-cord', name: 'Posterior cord', kind: 'cord', layer: 3, roots: ['C5', 'C6', 'C7', 'C8'], to: ['upper-subscapular', 'thoracodorsal', 'lower-subscapular', 'axillary', 'radial'] },
  { id: 'medial-cord', name: 'Medial cord', kind: 'cord', layer: 3, roots: ['C8', 'T1'], to: ['medial-pectoral', 'medial-brachial-cutaneous', 'medial-antebrachial-cutaneous', 'ulnar', 'median'] },
  // cord branches / terminal nerves
  { id: 'lateral-pectoral', name: 'Lateral pectoral nerve', kind: 'nerve', layer: 4, nerveId: 'lateral-pectoral', roots: ['C5', 'C6', 'C7'], to: [] },
  { id: 'musculocutaneous', name: 'Musculocutaneous nerve', kind: 'nerve', layer: 4, nerveId: 'musculocutaneous', roots: ['C5', 'C6', 'C7'], to: [] },
  { id: 'median', name: 'Median nerve', kind: 'nerve', layer: 4, nerveId: 'median', roots: ['C6', 'C7', 'C8', 'T1'], to: ['anterior-interosseous'], note: 'Lateral root (lateral cord, C6–C7: sensory + forearm pronator/FCR) and medial root (medial cord, C8–T1: hand and long flexors).' },
  { id: 'upper-subscapular', name: 'Upper subscapular nerve', kind: 'branch', layer: 4, roots: ['C5', 'C6'], to: [], note: 'Subscapularis.' },
  { id: 'thoracodorsal', name: 'Thoracodorsal nerve', kind: 'nerve', layer: 4, nerveId: 'thoracodorsal', roots: ['C6', 'C7', 'C8'], to: [] },
  { id: 'lower-subscapular', name: 'Lower subscapular nerve', kind: 'branch', layer: 4, roots: ['C5', 'C6'], to: [], note: 'Subscapularis and teres major.' },
  { id: 'axillary', name: 'Axillary nerve', kind: 'nerve', layer: 4, nerveId: 'axillary', roots: ['C5', 'C6'], to: [] },
  { id: 'radial', name: 'Radial nerve', kind: 'nerve', layer: 4, nerveId: 'radial', roots: ['C5', 'C6', 'C7', 'C8'], to: ['posterior-interosseous', 'superficial-radial'] },
  { id: 'medial-pectoral', name: 'Medial pectoral nerve', kind: 'nerve', layer: 4, nerveId: 'medial-pectoral', roots: ['C8', 'T1'], to: [] },
  { id: 'medial-brachial-cutaneous', name: 'Medial brachial cutaneous nerve', kind: 'branch', layer: 4, roots: ['T1'], to: [], note: 'Medial arm skin (with intercostobrachial T2).' },
  { id: 'medial-antebrachial-cutaneous', name: 'Medial antebrachial cutaneous nerve', kind: 'nerve', layer: 4, nerveId: 'medial-antebrachial-cutaneous', roots: ['C8', 'T1'], to: [], note: 'Medial forearm skin; numbness here = lesion proximal to the ulnar nerve.' },
  { id: 'ulnar', name: 'Ulnar nerve', kind: 'nerve', layer: 4, nerveId: 'ulnar', roots: ['C8', 'T1'], to: [] },
  // distal named branches
  { id: 'anterior-interosseous', name: 'Anterior interosseous nerve', kind: 'branch', layer: 5, nerveId: 'median', roots: ['C7', 'C8'], to: [], note: 'FPL, FDP index/middle, pronator quadratus; no cutaneous territory.' },
  { id: 'posterior-interosseous', name: 'Posterior interosseous nerve', kind: 'branch', layer: 5, nerveId: 'radial', roots: ['C6', 'C7', 'C8'], to: [], note: 'Supinator and forearm extensors (ECU, EDC, EDM, APL, EPL, EPB, EIP); no cutaneous territory.' },
  { id: 'superficial-radial', name: 'Superficial radial nerve', kind: 'branch', layer: 5, nerveId: 'radial', roots: ['C6', 'C7'], to: [], note: 'Sensory: dorsoradial hand.' },
];

const lumbosacralRaw: RawNode[] = [
  // roots (ventral rami)
  { id: 'T12-root', name: 'T12 ventral ramus (subcostal)', kind: 'root', layer: 0, roots: ['T12'], to: ['iliohypogastric'] },
  { id: 'L1-root', name: 'L1 ventral ramus', kind: 'root', layer: 0, roots: ['L1'], to: ['iliohypogastric', 'ilioinguinal', 'genitofemoral'] },
  { id: 'L2-root', name: 'L2 ventral ramus', kind: 'root', layer: 0, roots: ['L2'], to: ['genitofemoral', 'lumbar-anterior-divisions', 'lumbar-posterior-divisions'] },
  { id: 'L3-root', name: 'L3 ventral ramus', kind: 'root', layer: 0, roots: ['L3'], to: ['lumbar-anterior-divisions', 'lumbar-posterior-divisions'] },
  { id: 'L4-root', name: 'L4 ventral ramus', kind: 'root', layer: 0, roots: ['L4'], to: ['lumbar-anterior-divisions', 'lumbar-posterior-divisions', 'lumbosacral-trunk'] },
  { id: 'L5-root', name: 'L5 ventral ramus', kind: 'root', layer: 0, roots: ['L5'], to: ['lumbosacral-trunk'] },
  { id: 'S1-root', name: 'S1 ventral ramus', kind: 'root', layer: 0, roots: ['S1'], to: ['sacral-anterior-divisions', 'sacral-posterior-divisions'] },
  { id: 'S2-root', name: 'S2 ventral ramus', kind: 'root', layer: 0, roots: ['S2'], to: ['sacral-anterior-divisions', 'sacral-posterior-divisions', 'pudendal'] },
  { id: 'S3-root', name: 'S3 ventral ramus', kind: 'root', layer: 0, roots: ['S3'], to: ['sacral-anterior-divisions', 'pudendal'] },
  { id: 'S4-root', name: 'S4 ventral ramus', kind: 'root', layer: 0, roots: ['S4'], to: ['pudendal'] },
  // lumbar plexus (within psoas)
  { id: 'iliohypogastric', name: 'Iliohypogastric nerve', kind: 'branch', layer: 2, roots: ['T12', 'L1'], to: [], note: 'Suprapubic and lateral gluteal skin; lowest abdominal muscles.' },
  { id: 'ilioinguinal', name: 'Ilioinguinal nerve', kind: 'branch', layer: 2, roots: ['L1'], to: [], note: 'Groin, root of penis/mons, anterior scrotum/labia; injured in hernia repair.' },
  { id: 'genitofemoral', name: 'Genitofemoral nerve', kind: 'branch', layer: 2, roots: ['L1', 'L2'], to: [], note: 'Genital branch = cremaster (efferent of cremasteric reflex); femoral branch = skin over the femoral triangle.' },
  { id: 'lumbar-anterior-divisions', name: 'Lumbar plexus — anterior divisions (L2–L4)', kind: 'division', layer: 1, roots: ['L2', 'L3', 'L4'], to: ['obturator'] },
  { id: 'lumbar-posterior-divisions', name: 'Lumbar plexus — posterior divisions (L2–L4)', kind: 'division', layer: 1, roots: ['L2', 'L3', 'L4'], to: ['femoral', 'lateral-femoral-cutaneous'] },
  { id: 'obturator', name: 'Obturator nerve', kind: 'nerve', layer: 2, nerveId: 'obturator', roots: ['L2', 'L3', 'L4'], to: [] },
  { id: 'femoral', name: 'Femoral nerve', kind: 'nerve', layer: 2, nerveId: 'femoral', roots: ['L2', 'L3', 'L4'], to: ['saphenous'] },
  { id: 'lateral-femoral-cutaneous', name: 'Lateral femoral cutaneous nerve', kind: 'nerve', layer: 2, nerveId: 'lateral-femoral-cutaneous', roots: ['L2', 'L3'], to: [] },
  { id: 'saphenous', name: 'Saphenous nerve', kind: 'branch', layer: 4, nerveId: 'femoral', roots: ['L3', 'L4'], to: [], note: 'Sensory: medial knee, leg and arch.' },
  // lumbosacral trunk + sacral plexus
  { id: 'lumbosacral-trunk', name: 'Lumbosacral trunk (part of L4 + all of L5)', kind: 'plexus-part', layer: 1, roots: ['L4', 'L5'], to: ['sacral-anterior-divisions', 'sacral-posterior-divisions'], note: 'Crosses the sacral ala/pelvic brim unprotected by psoas — compressed by the fetal head (postpartum foot drop) and pelvic masses.' },
  { id: 'sacral-anterior-divisions', name: 'Sacral plexus — anterior divisions (L4–S3)', kind: 'division', layer: 2, roots: ['L4', 'L5', 'S1', 'S2', 'S3'], to: ['sciatic-tibial-division', 'posterior-femoral-cutaneous'] },
  { id: 'sacral-posterior-divisions', name: 'Sacral plexus — posterior divisions (L4–S2)', kind: 'division', layer: 2, roots: ['L4', 'L5', 'S1', 'S2'], to: ['sciatic-peroneal-division', 'superior-gluteal', 'inferior-gluteal', 'posterior-femoral-cutaneous'] },
  { id: 'superior-gluteal', name: 'Superior gluteal nerve', kind: 'nerve', layer: 3, nerveId: 'superior-gluteal', roots: ['L4', 'L5', 'S1'], to: [] },
  { id: 'inferior-gluteal', name: 'Inferior gluteal nerve', kind: 'nerve', layer: 3, nerveId: 'inferior-gluteal', roots: ['L5', 'S1', 'S2'], to: [] },
  { id: 'posterior-femoral-cutaneous', name: 'Posterior femoral cutaneous nerve', kind: 'nerve', layer: 3, nerveId: 'posterior-femoral-cutaneous', roots: ['S1', 'S2', 'S3'], to: [] },
  { id: 'pudendal', name: 'Pudendal nerve', kind: 'nerve', layer: 3, nerveId: 'pudendal', roots: ['S2', 'S3', 'S4'], to: [] },
  { id: 'sciatic-tibial-division', name: 'Sciatic nerve — tibial (medial) division', kind: 'nerve', layer: 3, nerveId: 'sciatic', roots: ['L4', 'L5', 'S1', 'S2', 'S3'], to: ['tibial'], note: 'Travels in a common sheath with the peroneal division from the sciatic notch to the popliteal fossa; supplies semitendinosus, semimembranosus, biceps long head.' },
  { id: 'sciatic-peroneal-division', name: 'Sciatic nerve — peroneal (lateral) division', kind: 'nerve', layer: 3, nerveId: 'sciatic', roots: ['L4', 'L5', 'S1', 'S2'], to: ['common-peroneal'], note: 'Supplies only biceps femoris short head in the thigh; more vulnerable than the tibial division.' },
  { id: 'tibial', name: 'Tibial nerve', kind: 'nerve', layer: 4, nerveId: 'tibial', roots: ['L4', 'L5', 'S1', 'S2', 'S3'], to: ['sural', 'medial-plantar', 'lateral-plantar'] },
  { id: 'common-peroneal', name: 'Common fibular (peroneal) nerve', kind: 'nerve', layer: 4, nerveId: 'common-peroneal', roots: ['L4', 'L5', 'S1', 'S2'], to: ['deep-peroneal', 'superficial-peroneal', 'sural'] },
  { id: 'deep-peroneal', name: 'Deep fibular (peroneal) nerve', kind: 'branch', layer: 5, nerveId: 'common-peroneal', roots: ['L4', 'L5', 'S1'], to: [], note: 'Tibialis anterior, EDL, EHL, EDB; first web space.' },
  { id: 'superficial-peroneal', name: 'Superficial fibular (peroneal) nerve', kind: 'branch', layer: 5, nerveId: 'common-peroneal', roots: ['L5', 'S1'], to: [], note: 'Peroneus longus and brevis; lower lateral leg and dorsum of foot.' },
  { id: 'sural', name: 'Sural nerve', kind: 'branch', layer: 5, nerveId: 'tibial', roots: ['S1', 'S2'], to: [], note: 'Medial sural cutaneous (tibial) + sural communicating (peroneal) branches; lateral ankle and foot. Sural SNAP spared in S1 radiculopathy, reduced in plexus/sciatic/polyneuropathy.' },
  { id: 'medial-plantar', name: 'Medial plantar nerve', kind: 'branch', layer: 5, nerveId: 'tibial', roots: ['L5', 'S1'], to: [] },
  { id: 'lateral-plantar', name: 'Lateral plantar nerve', kind: 'branch', layer: 5, nerveId: 'tibial', roots: ['S1', 'S2'], to: [] },
];

export const plexus: PlexusData = {
  brachial: buildGraph('brachial', 'Brachial plexus (C5–T1)', brachialRaw, [
    src(UTD_BP, 'Anatomy'),
    src(M90, 'The spinal roots and brachial plexus; Tables 90.1–90.2'),
  ]),
  lumbosacral: buildGraph('lumbosacral', 'Lumbosacral plexus (T12–S4)', lumbosacralRaw, [
    src(UTD_LSP, 'Anatomy'),
    src(M90, 'The lumbar plexus; the sacral plexus'),
  ]),
};

// ---------------------------------------------------------------- 6. localization rules

export const pnsLocalizationRules: { pattern: string; points_to: string; discriminators: string[]; source: SourceRef }[] = [
  // ---- radial
  {
    pattern: 'Wrist drop and finger drop with weak brachioradialis, normal triceps (and triceps reflex), numbness of the dorsoradial hand.',
    points_to: 'Radial nerve at the spiral groove (mid-humerus).',
    discriminators: [
      'Triceps branches leave the nerve proximal to the groove → triceps spared.',
      'Brachioradialis and ECRL branches arise distal to the groove → weak (tests the lesion is not PIN).',
      'Brachioradialis weakness also separates a radial nerve lesion from a central (UMN) wrist drop, in which brachioradialis is relatively spared.',
      'Apparent interossei/grip weakness corrects when the wrist is passively extended (loss of wrist stabilisation, not ulnar involvement).',
    ],
    source: src(UTD_UE, 'Radial neuropathy at the spiral groove'),
  },
  {
    pattern: 'Radial-pattern weakness that also involves triceps (reflex lost) ± posterior arm/forearm sensory loss.',
    points_to: 'Radial nerve in the axilla — or the posterior cord if deltoid and latissimus dorsi are also weak.',
    discriminators: [
      'Deltoid (axillary) and latissimus dorsi (thoracodorsal) are posterior-cord branches proximal to the radial nerve: weak → posterior cord.',
      'Sensory loss in the regimental-badge area (axillary) also points to the posterior cord.',
      'Crutch use or humeral head injury favours the axillary radial nerve.',
    ],
    source: src(UTD_UE, 'Brachial plexopathy — posterior cord involvement'),
  },
  {
    pattern: 'Cannot extend the fingers or thumb at the MCP joints, but the wrist extends (in radial deviation); no sensory loss; brachioradialis normal.',
    points_to: 'Posterior interosseous nerve (radial tunnel / arcade of Frohse).',
    discriminators: [
      'ECRL (and brachioradialis) branch arises before the PIN → wrist extension preserved, drifting radially because ECU is weak.',
      'Superficial radial sensation intact (pure motor branch).',
      'Consider neuralgic amyotrophy if painful onset with other patchy weakness.',
      'Rule out extensor tendon rupture (RA): tenodesis test preserves passive finger extension with wrist flexion when tendons are intact.',
    ],
    source: src(UTD_UE, 'Posterior interosseous neuropathy'),
  },
  // ---- median
  {
    pattern: 'Paraesthesia of the thumb, index, middle and radial ring finger, nocturnal; weak/wasted APB and opponens; sensation over the thenar eminence normal.',
    points_to: 'Median nerve at the wrist (carpal tunnel syndrome).',
    discriminators: [
      'The palmar cutaneous branch leaves a few cm above the wrist and passes over the transverse carpal ligament → thenar skin spared in CTS.',
      'Pronator teres, FCR, FPL and FDP-index normal (all supplied above the wrist).',
      'Thenar-palm sensory loss or forearm median weakness → proximal median lesion (pronator syndrome, above the elbow) or C6/C7 root.',
      'C6/C7 radiculopathy: neck pain, reflex change, weakness outside the median nerve (triceps, wrist extensors, biceps).',
    ],
    source: src(UTD_UE, 'Carpal tunnel syndrome; pronator teres syndrome'),
  },
  {
    pattern: 'Weak pinch: cannot make an "O"/OK sign (thumb IP and index DIP flexion weak), weak pronation with the elbow flexed; no sensory loss.',
    points_to: 'Anterior interosseous nerve (often a fragment of neuralgic amyotrophy).',
    discriminators: [
      'FPL, FDP index/middle and pronator quadratus only; APB and sensation normal (distinguishes from CTS and proximal median).',
      'Painful onset followed by weakness and other patchy shoulder-girdle involvement → neuralgic amyotrophy.',
      'Isolated FPL tendon rupture (RA) mimics it: no tenodesis-induced IP flexion.',
    ],
    source: src(UTD_UE, 'Anterior interosseous neuropathy'),
  },
  {
    pattern: 'All median-innervated muscles weak, including pronator teres and FCR, with median sensory loss including the palm.',
    points_to: 'Median nerve above the elbow (ligament of Struthers, humeral lesion, vasculitic infarct) or the lateral + medial cord contributions.',
    discriminators: [
      'Pronator teres branch arises at/above the elbow → weakness places the lesion proximal to the forearm.',
      'Weak biceps (musculocutaneous) as well → lateral cord rather than median nerve.',
      'Vasculitic infarcts cluster just above the elbow — look for other mononeuropathies.',
    ],
    source: src(UTD_UE, 'Median nerve — other disorders'),
  },
  // ---- ulnar
  {
    pattern: 'Numb little finger and ulnar half of the ring finger INCLUDING the dorsal ulnar hand; weak FDI, interossei, ADM, Froment sign; FDP to the little finger weak.',
    points_to: 'Ulnar nerve at (or above) the elbow.',
    discriminators: [
      'Dorsal ulnar cutaneous branch leaves ~5–8 cm above the wrist → dorsal-hand numbness excludes a Guyon canal lesion.',
      'FDP 4–5 weakness confirms a lesion proximal to the mid-forearm; FCU is often spared even in elbow lesions (branches can arise distal to the groove).',
      'Sensory loss stops at the wrist: medial forearm numbness means a lesion proximal to the ulnar nerve (medial cord/lower trunk/C8).',
    ],
    source: src(UTD_UE, 'Ulnar neuropathy at the elbow and wrist'),
  },
  {
    pattern: 'Ulnar intrinsic weakness with palmar digit 4–5 numbness, but dorsal ulnar hand sensation, FDP 4–5 and FCU normal.',
    points_to: "Ulnar nerve at the wrist (Guyon's canal); if purely motor with ADM spared and FDI weak → deep palmar motor branch distal to the hypothenar branches.",
    discriminators: [
      'Dorsal cutaneous and forearm branches are proximal to the wrist → spared.',
      'Hypothenar muscles may be less affected than FDI (branches leave before the deep branch crosses the palm).',
      'Pure-motor distal ulnar lesion mimics motor neuron disease — look for UMN signs and fasciculations elsewhere.',
    ],
    source: src(UTD_UE, 'Ulnar neuropathy at the wrist'),
  },
  {
    pattern: '"Ulnar-looking" hand weakness that also involves APB, FPL, FDP-index (median C8/T1) and/or EIP, EPL (radial C8), ± medial forearm numbness.',
    points_to: 'Not an ulnar neuropathy: C8/T1 root, lower trunk or medial cord.',
    discriminators: [
      'Median (APB, FPL) and radial (EIP, EPL) C8/T1 muscles share the root/trunk with ulnar muscles but not the ulnar nerve.',
      'Medial forearm sensory loss (medial antebrachial cutaneous, a direct medial-cord branch) → plexus or root, not ulnar nerve.',
      'Radial C8 muscles (EIP, EPL) weak → lower trunk or C8 root (posterior-division fibres); spared in medial cord lesions.',
      'Ulnar and MABC SNAPs reduced → plexus (postganglionic); normal SNAPs with numbness + paraspinal denervation → C8 root (preganglionic).',
      'C8 root: neck pain radiating down the medial arm; triceps may be mildly hyporeflexic.',
    ],
    source: src(UTD_UE, 'Brachial plexopathy localization rules; cervical radiculopathy (C8)'),
  },
  {
    pattern: 'Slowly progressive wasting of the thenar (APB) more than hypothenar/interossei, medial forearm numbness/ache, in a young woman; ± cervical rib.',
    points_to: 'Lower trunk (T1 > C8) — true neurogenic thoracic outlet syndrome (Gilliatt–Sumner hand).',
    discriminators: [
      'APB (T1-predominant) more wasted than ulnar muscles; median CMAP low but median SNAP normal; ulnar and MABC SNAPs reduced.',
      'CTS is excluded by normal median sensory conduction and medial forearm involvement.',
      'Imaging may show a cervical rib or elongated C7 transverse process (fibrous band).',
    ],
    source: { book: 'Paper', where: 'Gilliatt RW, Le Quesne PM, Logue V, Sumner AJ. Wasting of the hand associated with a cervical rib or band. J Neurol Neurosurg Psychiatry 1970;33:615–624' },
  },
  {
    pattern: 'C8–T1 weakness (intrinsic hand, finger flexors), medial arm/forearm sensory loss and severe shoulder/axillary pain with an ipsilateral Horner syndrome.',
    points_to: 'Lower trunk / C8–T1 roots at the lung apex (Pancoast tumour) or T1 root avulsion.',
    discriminators: [
      'Horner = preganglionic oculosympathetic fibres leaving via the T1 root/ramus → lesion very proximal (root or apical lower trunk).',
      'Neoplastic invasion favours the lower plexus and is painful; radiation plexopathy is often painless, upper plexus-predominant and shows myokymia on EMG.',
      'Lower roots (C8, T1) are the most avulsion-prone in traction injury; avulsion = preganglionic (SNAPs preserved despite anaesthesia).',
    ],
    source: src(UTD_BP, 'Root avulsions; neoplastic and radiation-induced plexopathy'),
  },
  // ---- upper plexus / roots
  {
    pattern: 'Weak shoulder abduction and external rotation and elbow flexion (deltoid, spinati, biceps, brachioradialis), biceps reflex reduced, lateral arm/forearm numbness.',
    points_to: 'Upper trunk if rhomboids and serratus anterior are normal; C5–C6 roots if they are weak.',
    discriminators: [
      'Dorsal scapular (rhomboids, C5) and long thoracic (serratus, C5–C7) nerves arise from the roots before the upper trunk forms.',
      'Paraspinal denervation on EMG → root.',
      'Lateral antebrachial cutaneous / superficial radial SNAP reduced → postganglionic (trunk); normal SNAPs with sensory loss → root.',
      'Neck pain worsened by Spurling manoeuvre favours radiculopathy; acute severe shoulder pain followed by patchy weakness favours neuralgic amyotrophy (exception: serratus often involved).',
      'Supraspinatus/infraspinatus are also very proximal (suprascapular nerve from the upper trunk) — weakness is consistent with either root or trunk.',
    ],
    source: src(UTD_UE, 'Brachial plexopathy — localization rules'),
  },
  {
    pattern: 'Weak triceps, wrist flexion (FCR), pronation and wrist/finger extension with brachioradialis spared; triceps reflex lost; numb middle finger.',
    points_to: 'C7 radiculopathy (an isolated middle trunk lesion is almost never seen).',
    discriminators: [
      'Brachioradialis (C5–C6) spared unlike a radial nerve lesion; FCR and pronator teres (median) weak, which a radial lesion never causes.',
      'C7 is the most common cervical radiculopathy (C6–C7 disc/spondylosis).',
      'Paraspinal denervation and normal SNAPs confirm a root lesion.',
    ],
    source: src(UTD_CR, 'C7 radiculopathy'),
  },
  {
    pattern: 'Weakness of the musculocutaneous (biceps) and the lateral-cord part of the median nerve (pronator teres, FCR) with lateral forearm and median-digit sensory loss; APB, intrinsic hand muscles and deltoid normal.',
    points_to: 'Lateral cord of the brachial plexus.',
    discriminators: [
      'Deltoid normal → not upper trunk (posterior-division fibres spared).',
      'Hand intrinsics and FPL normal → median involvement limited to the lateral-cord contribution.',
      'Clavicular pectoralis (lateral pectoral nerve) weakness supports the cord level.',
    ],
    source: src(M90, 'Cord injury'),
  },
  // ---- shoulder girdle nerves
  {
    pattern: 'Scapular winging.',
    points_to: 'Long thoracic nerve if medial winging on pushing forward; spinal accessory nerve if lateral winging with shoulder droop on abduction; dorsal scapular / C5 root if rhomboids are weak.',
    discriminators: [
      'Serratus (long thoracic): winging most obvious pushing against a wall; inferior angle moves medially.',
      'Trapezius (spinal accessory): drooped shoulder, winging accentuated by arm abduction, cannot abduct the last 90°; SCM spared if the lesion is in the posterior triangle.',
      'Also seen with cervical radiculopathy, neuralgic amyotrophy and muscular dystrophy (FSHD) — check the face and other girdle muscles.',
    ],
    source: src(UTD_UE, 'Long thoracic and spinal accessory neuropathies'),
  },
  {
    pattern: 'Shoulder pain with weak initial abduction and external rotation, wasting above and below the scapular spine; deltoid, biceps and sensation normal.',
    points_to: 'Suprascapular nerve at the suprascapular notch (infraspinatus-only painless wasting → spinoglenoid notch).',
    discriminators: [
      'Deltoid normal excludes axillary nerve, upper trunk and C5 root (which also weaken deltoid/biceps).',
      'No cutaneous sensory loss (joint afferents only) vs axillary neuropathy (regimental badge numbness).',
      'Rotator cuff tear mimics weakness — check atrophy, EMG or imaging.',
    ],
    source: src(UTD_UE, 'Suprascapular neuropathy'),
  },
  // ---- lower limb
  {
    pattern: 'Foot drop (weak ankle dorsiflexion and toe extension).',
    points_to: 'Common fibular neuropathy at the fibular head if eversion is weak but inversion, hip abduction and reflexes are normal; L5 radiculopathy if inversion (tibialis posterior) and hip abduction (gluteus medius) are also weak.',
    discriminators: [
      'Tibialis posterior (tibial nerve, L5) and gluteus medius (superior gluteal, L5) are outside the peroneal nerve but share the L5 root.',
      'Medial hamstring reflex reduced → L5 root; back pain radiating down the lateral leg → L5.',
      'Sensory loss confined to dorsum of foot/lateral shin in both; posterior thigh or lateral calf involvement suggests more proximal lesions.',
      'Painless foot drop with UMN signs or fasciculations → consider ALS.',
      'EMG: conduction block at the fibular head = peroneal; L5 paraspinals and tibialis posterior abnormal = root.',
    ],
    source: src(UTD_LR, 'Differential diagnosis — fibular neuropathy and L5 radiculopathy'),
  },
  {
    pattern: 'Foot drop that looks peroneal, but the ankle jerk is reduced, sural sensation is impaired, or knee flexion is weak.',
    points_to: 'Sciatic nerve (peroneal division predominantly affected) rather than common fibular nerve at the knee.',
    discriminators: [
      'Peroneal fascicles in the sciatic nerve are more vulnerable → can mimic a fibular neuropathy.',
      'Biceps femoris short head (peroneal division, thigh) abnormal on EMG → lesion above the knee.',
      'Ankle jerk and sural SNAP (tibial contributions) abnormal → sciatic.',
      'History: hip arthroplasty, buttock injection, femur fracture, coma/immobilization.',
    ],
    source: src(H446, 'Sciatic neuropathy'),
  },
  {
    pattern: 'Foot drop without eversion weakness and with numbness only in the first dorsal web space.',
    points_to: 'Deep fibular (peroneal) nerve (anterior compartment, or selective deep-fascicle lesion at the fibular neck); at the ankle only EDB wasting and web-space numbness.',
    discriminators: [
      'Superficial fibular branch (peronei, lateral shin/dorsal foot skin) spared.',
      'Anterior compartment pain/swelling after trauma or exertion → compartment syndrome (emergency).',
      'L5 would also weaken inversion and hip abduction.',
    ],
    source: src(UTD_LE, 'Fibular (peroneal) nerve — compression at the ankle'),
  },
  {
    pattern: 'Weakness of all foot movements and knee flexion, ankle jerk lost, sensory loss of foot and lateral leg.',
    points_to: 'Sciatic nerve if hip abduction/extension and posterior thigh sensation are normal; sacral plexus or L5–S1 roots if gluteal muscles or the posterior thigh are involved.',
    discriminators: [
      'Superior/inferior gluteal and posterior femoral cutaneous nerves arise from the sacral plexus proximal to the sciatic nerve → spared in sciatic neuropathy.',
      'Paraspinal denervation → root; normal sural/superficial peroneal SNAPs despite numbness → root (preganglionic).',
      'Saphenous territory (medial leg) spared in all three; abnormal saphenous SNAP points to a more extensive lumbosacral plexopathy.',
    ],
    source: src(UTD_LE, 'Sciatic nerve — clinical features'),
  },
  {
    pattern: 'Weak knee extension, absent knee jerk, numbness of the anterior thigh and medial leg.',
    points_to: 'Femoral nerve if hip adduction is normal; L3–L4 radiculopathy or lumbar plexus if hip adductors (obturator) are also weak.',
    discriminators: [
      'Adductors share the L2–L4 roots/lumbar plexus but are obturator-innervated → weak adductors exclude an isolated femoral neuropathy.',
      'Iliopsoas weak → femoral lesion in the pelvis/retroperitoneum (e.g., iliacus hematoma) or plexus; iliopsoas normal → femoral at/below the inguinal ligament.',
      'Tibialis anterior weakness (L4) with quadriceps weakness → L4 root.',
      'Saphenous SNAP reduced → postganglionic (nerve/plexus); paraspinal denervation → root.',
    ],
    source: src(UTD_LSP, 'Retroperitoneal hematoma — obturator involvement excludes isolated femoral neuropathy'),
  },
  {
    pattern: 'Burning numbness of the anterolateral thigh, no weakness, knee jerk normal.',
    points_to: 'Lateral femoral cutaneous nerve at the inguinal ligament (meralgia paresthetica).',
    discriminators: [
      'Pure sensory nerve → any weakness or reflex change points to L2–L3 root, lumbar plexus or femoral nerve.',
      'Sensory loss stays above the knee and lateral (anterior/medial thigh = femoral; medial leg = saphenous).',
      'Risk factors: obesity, pregnancy, tight belts, diabetes.',
    ],
    source: src(H446, 'Lateral femoral cutaneous neuropathy (meralgia paresthetica)'),
  },
  {
    pattern: 'Burning sole of the foot with plantar sensory loss sparing the dorsum (and often the heel), Tinel behind the medial malleolus, ankle jerk normal.',
    points_to: 'Tibial nerve in the tarsal tunnel.',
    discriminators: [
      'Dorsum of foot (peroneal) and lateral border (sural) spared.',
      'Heel often spared because medial calcaneal branches arise proximal to the tunnel.',
      'S1 radiculopathy: back/buttock pain, posterior calf and lateral foot sensory loss, weak plantar flexion, lost ankle jerk.',
      'Bilateral burning soles = polyneuropathy until proven otherwise.',
    ],
    source: src(UTD_LE, 'Tarsal tunnel syndrome'),
  },
  {
    pattern: 'Subacute severe asymmetric thigh pain followed by weakness of hip flexion, knee extension and hip adduction, weight loss, in a patient with type 2 diabetes; later spreads distally and to the other leg.',
    points_to: 'Lumbosacral radiculoplexus neuropathy (diabetic amyotrophy) — roots, plexus and nerves (microvasculitis).',
    discriminators: [
      'Multiple nerve territories (femoral + obturator ± sciatic) and both legs over time → not a single nerve or root.',
      'Paraspinal denervation and reduced SNAPs together indicate root + plexus involvement.',
      'Non-diabetic equivalent: idiopathic lumbosacral radiculoplexus neuropathy; exclude neoplastic/retroperitoneal causes with MRI.',
    ],
    source: src(UTD_LE, 'Diabetic amyotrophy and idiopathic lumbosacral radiculoplexus neuropathy'),
  },
  {
    pattern: 'Postpartum unilateral foot drop with numbness of the lateral leg and dorsum of the foot.',
    points_to: 'Lumbosacral trunk (L4–L5) compressed at the pelvic brim — not a peroneal neuropathy (though compression at the fibular head during labour also occurs).',
    discriminators: [
      'Weak hip abduction, inversion or knee flexion → lumbosacral trunk.',
      'If axon loss occurs, the superficial peroneal SNAP is reduced (postganglionic) unlike L5 radiculopathy; paraspinals normal.',
      'Usually demyelinating with good recovery over months.',
    ],
    source: src(UTD_LSP, 'Intrapartum and postpartum plexopathy'),
  },
  {
    pattern: 'Asymmetric bilateral radicular leg pain, saddle anaesthesia, flaccid areflexic legs and sphincter dysfunction.',
    points_to: 'Cauda equina (multiple lumbosacral roots) — versus conus medullaris if sphincter/saddle loss is early, symmetric and relatively painless with mild leg weakness.',
    discriminators: [
      'Cauda equina: prominent asymmetric radicular pain, LMN only, ankle jerks lost; S3–S5 roots → bladder/bowel.',
      'Conus (vertebral level L1–L2): early prominent bladder/bowel and sexual dysfunction, symmetric saddle (S3–S5) anaesthesia, pain less prominent; may mix UMN and LMN signs.',
      'Hip flexion and anterolateral thigh sensation are often spared in cauda equina syndrome.',
    ],
    source: src(UTD_SC, 'Conus medullaris syndrome; cauda equina syndrome'),
  },
  // ---- generalized patterns
  {
    pattern: 'Symmetric distal sensory loss in a stocking (later glove) distribution, ankle jerks lost first, toe/ankle weakness; hands become involved when leg symptoms reach about the knees.',
    points_to: 'Length-dependent (dying-back) axonal polyneuropathy.',
    discriminators: [
      'Symmetry and length dependence (longest axons first) distinguish it from radiculopathy and mononeuropathy multiplex.',
      'Prominent proprioceptive loss with normal strength → sensory neuronopathy (ganglionopathy), which is non-length-dependent (can start in arms/face).',
      'Proximal + distal weakness with global areflexia → demyelinating polyradiculoneuropathy (GBS/CIDP).',
      'Common causes: diabetes, alcohol, B12 deficiency, drugs/toxins, hereditary (CMT); many remain cryptogenic.',
    ],
    source: src(H446, 'Table 446-2 Patterns of neuropathic disorders (Pattern 2)'),
  },
  {
    pattern: 'Symmetric weakness of proximal AND distal muscles with generalized areflexia, relatively mild sensory loss, evolving over days (GBS) or > 8 weeks (CIDP).',
    points_to: 'Acquired demyelinating polyradiculoneuropathy (roots and nerves): AIDP/GBS or CIDP.',
    discriminators: [
      'Proximal weakness reflects root involvement; length-dependent axonal neuropathy is distal-predominant.',
      'Facial/bulbar or respiratory involvement and CSF albuminocytologic dissociation support GBS.',
      'NCS: conduction block, temporal dispersion, slowed velocities, prolonged distal and F-wave latencies.',
    ],
    source: src(H446, 'Table 446-2 Pattern 1: symmetric proximal and distal weakness with sensory loss'),
  },
  {
    pattern: 'Stepwise, painful deficits in separate named nerves (e.g., a peroneal foot drop then an ulnar hand) in an asymmetric pattern.',
    points_to: 'Mononeuropathy multiplex — usually vasculitic nerve infarction.',
    discriminators: [
      'Infarcts favour proximal watershed sites (mid-arm just above the elbow, mid-thigh sciatic), not entrapment sites.',
      'Confluent lesions can mimic an asymmetric polyneuropathy — map each nerve.',
      'Other causes: diabetes, cryoglobulinaemia, sarcoid, leprosy, HNPP (painless, at compression sites), multifocal CIDP.',
    ],
    source: src(H446, 'Table 446-2 Pattern 3: asymmetric distal weakness with sensory loss, multiple nerves'),
  },
  {
    pattern: 'Asymmetric pure motor weakness in individual nerve territories (often hand/wrist extensors), no sensory loss, reflexes reduced or normal, no UMN signs.',
    points_to: 'Multifocal motor neuropathy with conduction block (vs motor neuron disease if UMN signs).',
    discriminators: [
      'Weakness follows named nerves rather than myotomes; motor conduction block with normal sensory conduction through the same segment.',
      'Anti-GM1 antibodies in a proportion; responds to IVIg.',
      'UMN signs (brisk reflexes in wasted limbs, spasticity) → ALS.',
    ],
    source: src(UTD_UE, 'Multifocal motor neuropathy'),
  },
  {
    pattern: 'Fluctuating, fatigable weakness that worsens with repeated use, often with ptosis, diplopia or bulbar weakness; normal sensation and reflexes.',
    points_to: 'Neuromuscular junction, postsynaptic (myasthenia gravis). Proximal leg weakness with depressed reflexes that improve after brief exercise and autonomic symptoms → presynaptic (Lambert–Eaton).',
    discriminators: [
      'No sensory loss and no fixed nerve/root distribution.',
      'Ocular involvement (asymmetric ptosis, variable diplopia not fitting one nerve) favours MG.',
      'Lambert–Eaton: post-exercise facilitation of strength and reflexes, dry mouth, associated small-cell lung cancer.',
    ],
    source: src(H24, 'Neuromuscular junction weakness; generalized weakness patterns'),
  },
  {
    pattern: 'Symmetric proximal weakness of the shoulder and pelvic girdles (and neck flexors), difficulty rising from a chair or combing hair, normal sensation, reflexes preserved until weakness is severe.',
    points_to: 'Myopathy.',
    discriminators: [
      'No sensory loss and no fatigability (vs NMJ); no fasciculations or UMN signs (vs motor neuron disease).',
      'Raised CK, myopathic EMG; distal or selective patterns suggest specific myopathies (e.g., inclusion body myositis: finger flexors and quadriceps).',
      'Symmetric proximal weakness with areflexia and sensory signs → polyradiculoneuropathy instead.',
    ],
    source: src(H24, 'Myopathic weakness; pattern of weakness'),
  },
];
