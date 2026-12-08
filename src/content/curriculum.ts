/**
 * NeuroLoc curriculum: the localization roadmap, a 12-week study plan and the roadmap intro.
 * Clinical content paraphrased from the locally available references (Merritt 14e, Harrison 21e,
 * UpToDate) and cited with SourceRef. Blumenfeld 3e chapter numbers follow the book's 19-chapter structure.
 */
import type { CurriculumModule, StudyPlanWeek, SourceRef, Reading } from './types';

// ---------------------------------------------------------------- source helpers

const mer = (ch: number, title: string, detail?: string): SourceRef =>
  detail ? { book: 'Merritt14', where: `Ch ${ch} - ${title}`, detail } : { book: 'Merritt14', where: `Ch ${ch} - ${title}` };
const har = (ch: number | string, title: string, detail?: string): SourceRef =>
  detail ? { book: 'Harrison21', where: `Ch ${ch} - ${title}`, detail } : { book: 'Harrison21', where: `Ch ${ch} - ${title}` };
const utd = (title: string, detail?: string): SourceRef =>
  detail ? { book: 'UpToDate', where: title, detail } : { book: 'UpToDate', where: title };
const blu = (ch: number, title: string): SourceRef => ({ book: 'Blumenfeld3', where: `Ch ${ch} - ${title}` });
const paper = (where: string, detail?: string): SourceRef =>
  detail ? { book: 'Paper', where, detail } : { book: 'Paper', where };
const r = (source: SourceRef, why: string, minutes?: number): Reading =>
  minutes ? { source, why, minutes } : { source, why };

// Merritt 14e
const M3 = mer(3, 'Neurologic History Taking, Localization, and Differential Diagnosis');
const M4 = mer(4, 'The Neurologic Examination');
const M10 = mer(10, 'Visual Disturbances');
const M12 = mer(12, 'Dementia and Memory Loss');
const M13 = mer(13, 'Involuntary Movements');
const M14 = mer(14, 'Muscle Weakness, Cramps, and Stiffness');
const M15 = mer(15, 'Gait Disorders');
const M16 = mer(16, 'Acute Stroke: The First Hour');
const M17 = mer(17, 'Acute Spinal Cord Syndromes');
const M19 = mer(19, 'Stupor and Coma');
const M20 = mer(20, 'Brain Death');
const M27 = mer(27, 'Electromyography, Nerve Conduction Studies, and Magnetic Stimulation');
const M31 = mer(31, 'Neuropsychological Evaluation');
const M36 = mer(36, 'Acute Ischemic Stroke');
const M41 = mer(41, 'Cerebral Venous and Sinus Thrombosis');
const M48 = mer(48, 'Traumatic Spinal Cord Injury');
const M82 = mer(82, 'Hereditary and Acquired Ataxias');
const M89 = mer(89, 'Bell’s Palsy and Cranial Neuropathies');
const M90 = mer(90, 'Mononeuropathies and Compression Neuropathies');
const M93 = mer(93, 'Myasthenia Gravis and Other Disorders of the Neuromuscular Junction');
const M94 = mer(94, 'Inflammatory and Autoimmune Myopathies');
const M106 = mer(106, 'Acoustic Neuroma and Other Skull Base Tumors');
const M111 = mer(111, 'Brain Edema and Increased Intracranial Pressure');
const M113 = mer(113, 'Intervertebral Disk Disease and Radiculopathy');
const M114 = mer(114, 'Cervical and Lumbar Spinal Stenosis');
const M115 = mer(115, 'Acquired and Hereditary Myelopathies');

// Harrison 21e
const H17 = har(17, 'Back and Neck Pain');
const H22 = har(22, 'Dizziness and Vertigo');
const H24 = har(24, 'Neurologic Causes of Weakness and Paralysis');
const H25 = har(25, 'Numbness, Tingling, and Sensory Loss');
const H26 = har(26, 'Gait Disorders, Imbalance, and Falls');
const H28 = har(28, 'Coma');
const H30 = har(30, 'Aphasia, Memory Loss, and Other Cognitive Disorders');
const H32 = har(32, 'Disorders of the Eye');
const H422 = har(422, 'Approach to the Patient with Neurologic Disease');
const H423 = har(423, 'Neuroimaging in Neurologic Disorders');
const H425 = har(425, 'Seizures and Epilepsy');
const H426 = har(426, 'Introduction to Cerebrovascular Diseases');
const H427 = har(427, 'Ischemic Stroke');
const H428 = har(428, 'Intracranial Hemorrhage');
const H435 = har(435, 'Parkinson’s Disease');
const H436 = har(436, 'Tremor, Chorea, and Other Movement Disorders');
const H437 = har(437, 'Amyotrophic Lateral Sclerosis and Other Motor Neuron Diseases');
const H439 = har(439, 'Ataxic Disorders');
const H441 = har(441, 'Trigeminal Neuralgia, Bell’s Palsy, and Other Cranial Nerve Disorders');
const H442 = har(442, 'Diseases of the Spinal Cord');
const H444 = har(444, 'Multiple Sclerosis');
const H445 = har(445, 'Neuromyelitis Optica');
const H446 = har(446, 'Peripheral Neuropathy');
const H448 = har(448, 'Myasthenia Gravis and Other Diseases of the Neuromuscular Junction');
const H449 = har(449, 'Muscular Dystrophies and Other Muscle Diseases');
const HV2 = har('V2', 'Primary Progressive Aphasia, Memory Loss, and Other Focal Cerebral Disorders');
const HV4 = har('V4', 'Examination of the Comatose Patient');
const HV7 = har('V7', 'Video Atlas of the Detailed Neurologic Examination');

// UpToDate
const U_EXAM = utd('The detailed neurologic examination in adults');
const U_WEAK_ED = utd('Evaluation of the adult with acute weakness in the emergency department');
const U_MG = utd('Clinical manifestations of myasthenia gravis');
const U_ALS = utd('Clinical features of amyotrophic lateral sclerosis and other forms of motor neuron disease');
const U_UE = utd('Overview of upper extremity peripheral nerve syndromes');
const U_LE = utd('Overview of lower extremity peripheral nerve syndromes');
const U_BP = utd('Brachial plexus syndromes');
const U_LSP = utd('Lumbosacral plexus syndromes');
const U_PNP = utd('Overview of polyneuropathy');
const U_CRAD = utd('Clinical features and diagnosis of cervical radiculopathy');
const U_LRAD = utd('Acute lumbosacral radiculopathy: Etiology, clinical features, and diagnosis');
const U_POLYRAD = utd('Polyradiculopathy: Spinal stenosis, infectious, carcinomatous, and inflammatory nerve root syndromes');
const U_CORD_ANAT = utd('Anatomy and localization of spinal cord disorders');
const U_CORD_DIS = utd('Disorders affecting the spinal cord');
const U_CORD_INF = utd('Spinal cord infarction: Clinical presentation and diagnosis');
const U_POST = utd('Posterior circulation cerebrovascular syndromes');
const U_INO = utd('Internuclear ophthalmoparesis');
const U_CN3 = utd('Third cranial nerve (oculomotor nerve) palsy in adults');
const U_CN4 = utd('Fourth cranial nerve (trochlear nerve) palsy');
const U_CN6 = utd('Sixth cranial nerve (abducens nerve) palsy');
const U_BELL = utd('Bell\'s palsy: Pathogenesis, clinical features, and diagnosis in adults');
const U_HH = utd('Homonymous hemianopia');
const U_ANISO = utd('Approach to the patient with anisocoria (unequal pupil size)');
const U_HORNER = utd('Horner syndrome');
const U_GAZE = utd('Ocular gaze disorders');
const U_DIPLOPIA = utd('Overview of diplopia');
const U_NYST = utd('Overview of nystagmus');
const U_ATAXIA = utd('Overview of cerebellar ataxia in adults');
const U_VERTIGO = utd('Evaluation of the patient with vertigo');
const U_DIZZY = utd('Approach to the patient with dizziness');
const U_PD = utd('Clinical manifestations of Parkinson disease');
const U_CHOREA = utd('Overview of chorea');
const U_LACUNE = utd('Lacunar infarcts');
const U_APHASIA = utd('Approach to the patient with aphasia');
const U_SUBTYPES = utd('Clinical diagnosis of stroke subtypes');
const U_COMA = utd('Stupor and coma in adults');

// Blumenfeld 3e
const B3 = blu(3, 'The Neurologic Exam as a Lesson in Neuroanatomy');
const B5 = blu(5, 'Brain and Environs: Cranium, Ventricles, and Meninges');
const B7 = blu(7, 'Somatosensory Pathways');
const B8 = blu(8, 'Spinal Nerve Roots');
const B9 = blu(9, 'Major Plexuses and Peripheral Nerves');
const B10 = blu(10, 'Cerebral Hemispheres and Vascular Supply');
const B11 = blu(11, 'Visual System');
const B12 = blu(12, 'Brainstem I: Surface Anatomy and Cranial Nerves');
const B13 = blu(13, 'Brainstem II: Eye Movements and Pupillary Control');
const B14 = blu(14, 'Brainstem III: Internal Structures and Vascular Supply');
const B15 = blu(15, 'Cerebellum');
const B16 = blu(16, 'Basal Ganglia');
const B19 = blu(19, 'Higher-Order Cerebral Function');

// Papers
const GATES_2005 = paper(
  'Gates P. 2005, Internal Medicine Journal',
  'The rule of 4 of the brainstem: a simplified method for understanding brainstem anatomy and brainstem vascular syndromes for the non-neurologist. Intern Med J 2005;35(4):263-266',
);
const GATES_2011 = paper(
  'Gates P. 2011, Practical Neurology',
  'Work out where the problem is in the brainstem using ‘the rule of 4’. Pract Neurol 2011;11(3):167-172',
);

// ---------------------------------------------------------------- modules

export const curriculum: CurriculumModule[] = [
  // ============================================================ m0
  {
    id: 'm0-principles',
    title: 'Principles of Localization',
    summary: 'Four questions, levels of the neuraxis, UMN vs LMN, and why the time course names the disease.',
    prerequisites: [],
    objectives: [
      'Apply the four questions (Is it neurological? Where? Which side? What?) in order to any neurological vignette.',
      'Classify a weakness pattern as upper motor neuron, lower motor neuron, neuromuscular junction or myopathic from tone, reflexes, bulk, fasciculations, plantar response and distribution.',
      'Assign a lesion to a level of the neuraxis (cortex/subcortex, brainstem, cerebellum, cord, root, plexus, nerve, NMJ, muscle) from the combination of motor, sensory, cranial-nerve and cognitive findings.',
      'Predict the side of a lesion from the decussation points of the corticospinal tract, dorsal column–medial lemniscus, spinothalamic tract and cerebellar pathways.',
      'Infer the most likely etiologic category from onset, tempo and course (sudden, subacute, chronic progressive, relapsing–remitting, fluctuating).',
      'Justify a single-lesion localization, or argue explicitly for multifocal or diffuse disease when parsimony fails.',
      'Use pertinent negatives (no aphasia, no field defect, no cranial nerve signs) to exclude levels.',
    ],
    keyConcepts: [
      {
        term: 'The four questions',
        explanation:
          'Neurological diagnosis proceeds from an anatomic diagnosis (which structures are affected) to a syndromic diagnosis, then to likely etiologies weighed by tempo, course and context, while always asking which diagnosis cannot be missed. Knowing where the lesion is restricts what it can be.',
        source: M3,
      },
      {
        term: 'Levels of the neuraxis',
        explanation:
          'Supratentorial (cortex, white matter, basal ganglia, thalamus), posterior fossa (brainstem, cerebellum), spinal cord, and the motor unit/PNS (anterior horn, root, plexus, nerve, NMJ, muscle). Signatures: cortex = language, fields, neglect, cortical sensory loss, seizures; brainstem = cranial nerves plus long tracts, often crossed; cord = sensory level, bilateral long-tract signs and sphincters with normal cranial nerves; PNS = LMN signs in a nerve, root or length-dependent pattern.',
        source: H422,
      },
      {
        term: 'UMN vs LMN',
        explanation:
          'UMN: weakness favoring arm extensors and leg flexors, velocity-dependent spasticity, hyperreflexia, clonus, extensor plantar response, no fasciculations and only disuse atrophy. LMN: flaccidity, hypo- or areflexia, atrophy, fasciculations and weakness confined to a segment, root or nerve. A severe acute UMN lesion can be flaccid and areflexic at first (cerebral or spinal shock).',
        source: H24,
      },
      {
        term: 'Motor-only weakness',
        explanation:
          'Weakness without sensory involvement points to anterior horn cells (with UMN signs too in ALS), pure motor neuropathy, the NMJ or muscle — or to a CNS lesion confined to motor fibers (pure motor lacune). Sensory signs move the lesion away from NMJ and muscle.',
        source: M3,
      },
      {
        term: 'Decussations decide the side',
        explanation:
          'Corticospinal fibers cross at the cervicomedullary junction: lesions above give contralateral weakness, cord lesions ipsilateral. The dorsal columns ascend ipsilaterally and cross in the lower medulla (internal arcuate fibers). Spinothalamic fibers cross within 1–2 segments of entry, so pain/temperature loss is contralateral from the cord upward. A cerebellar hemisphere governs the ipsilateral limbs (its output and the corticospinal tract each cross once).',
        source: B3,
      },
      {
        term: 'Crossed findings',
        explanation:
          'An ipsilateral cranial nerve deficit with contralateral hemiparesis or hemisensory loss localizes to the brainstem at the level of that cranial nerve. Pain/temperature loss on one side of the face and the other side of the body localizes to the lateral medulla or lower pons.',
        source: M3,
      },
      {
        term: 'Dissociated sensory loss',
        explanation:
          'Pain/temperature separated from vibration/proprioception implies a site where the two systems run apart: the spinal cord (Brown-Séquard, central or anterior cord) or lower brainstem — or, peripherally, a selective small- vs large-fiber neuropathy or ganglionopathy.',
        source: H25,
      },
      {
        term: 'Temporal profile → etiology',
        explanation:
          'Seconds to minutes and maximal at onset: vascular (also seizure; migraine aura marches more slowly). Hours to days: toxic-metabolic, infectious, inflammatory. Weeks to months: neoplasm, chronic infection or inflammation, deficiency. Years: degenerative or hereditary. Relapses at different CNS sites: MS or other inflammatory disease. Positive spreading symptoms favor seizure or migraine; negative symptoms maximal at onset favor TIA.',
        source: H422,
      },
      {
        term: 'Parsimony and its limits',
        explanation:
          'Seek one lesion that explains every finding. When none can, consider multifocal processes (MS, metastases, vasculitis, mononeuritis multiplex, emboli) or diffuse/systemic disease (toxic-metabolic encephalopathy, NMJ disorders, myopathy).',
        source: M3,
      },
      {
        term: 'Pertinent negatives',
        explanation:
          'Right hemiparesis with aphasia places the lesion in the left hemisphere; right hemiparesis without aphasia, field defect or cortical sensory loss suggests the internal capsule, brainstem or cord. A hemiparesis that spares the face lies below the facial nucleus (medial medulla, high cervical cord) or is a selective cortical lesion (e.g., ACA, leg-predominant).',
        source: H422,
      },
    ],
    explore: {
      pathways: ['corticospinal', 'corticobulbar', 'dcml', 'spinothalamic', 'cerebellar-output'],
      presets: ['mca-stem-l', 'lacune-pure-motor', 'brown-sequard-c5-l', 'wallenberg-l', 'polyneuropathy-length-dependent', 'myopathy-proximal', 'als'],
    },
    readings: [
      r(M3, 'The four questions, localizing features in the history (Table 3.1), timing and tempo.', 40),
      r(H422, 'Where vs what; temporal course; Table 422-2 of localizing findings.', 35),
      r(M4, 'How each part of the examination maps onto anatomy.', 45),
      r(H24, 'UMN vs LMN vs myopathic weakness and patterns of weakness.', 30),
      r(H25, 'Sensory patterns and what they localize.', 25),
      r(U_EXAM, 'Practical reference for exam technique and interpretation.', 40),
      r(B3, 'The exam taught as applied neuroanatomy; read once as an overview.', 60),
    ],
    pearls: [
      'Localize before naming a disease: recurrent vertigo, diplopia and nystagmus should first trigger “brainstem”, not “MS”, so that a brainstem AVM or tumor stays on the list.',
      'Establish handedness: most right-handers are left-hemisphere dominant for language; left-handers are far more variable.',
      'Reflexes and the plantar response are the least effort-dependent part of the motor exam; an asymmetric reflex often anchors the localization.',
      'Pronator drift is a sensitive screen for mild UMN arm weakness.',
      'A sensory level on the trunk means spinal cord until proven otherwise — and the lesion may lie several segments above the level.',
      'Ask how fast the deficit reached its worst point; that single answer usually separates vascular, inflammatory and neoplastic processes.',
    ],
    pitfalls: [
      'Calling acute flaccid, areflexic weakness “LMN” when it is acute cord or hemispheric injury in the shock phase.',
      'Accepting “dizzy”, “weak” or “numb” at face value instead of clarifying vertigo vs presyncope, true weakness vs fatigue or clumsiness.',
      'Forcing one lesion when the findings require two (e.g., cervical myelopathy plus neuropathy: brisk knees, absent ankle jerks, extensor plantars).',
      'Imaging without a localizing hypothesis — and scanning the wrong segment (lumbar MRI for a thoracic cord lesion).',
      'Labeling every sudden deficit “stroke” and missing mimics: hypoglycemia, postictal paresis, migraine aura, functional disorder.',
    ],
    hours: 2.5,
    masteryCriteria:
      'In 10 mixed difficulty-1/2 Cases, state level, side and etiologic category correctly in at least 8, with mean confidence within 15 percentage points of accuracy on the calibration chart.',
  },

  // ============================================================ m1
  {
    id: 'm1-muscle-nmj',
    title: 'Muscle and Neuromuscular Junction',
    summary: 'Weakness without sensory loss: proximal, fatigable or ocular-bulbar — reading the end of the motor unit.',
    prerequisites: ['m0-principles'],
    objectives: [
      'Distinguish myopathy, postsynaptic NMJ disease, presynaptic NMJ disease and motor neuron disease using distribution, reflexes, fatigability, sensory findings and pupils.',
      'Recognize ocular myasthenia as a mimic of third, fourth and sixth nerve palsies and of INO, and list bedside discriminators (fatigable or shifting ptosis, variability, ice test, normal pupils).',
      'Predict repetitive nerve stimulation findings in MG (decrement at 2–3 Hz) and LEMS (low baseline CMAP, increment after brief exercise or high-rate stimulation).',
      'Name the exceptions to “myopathy = proximal” (myotonic dystrophy type 1, inclusion body myositis, FSHD, distal myopathies).',
      'Recognize red flags of neuromuscular respiratory failure (neck-flexor and bulbar weakness, falling vital capacity) in the acutely weak patient.',
      'Contrast botulism (descending paralysis, early pupillary and autonomic involvement) with GBS (ascending, areflexic, sensory symptoms).',
    ],
    keyConcepts: [
      {
        term: 'Myopathic pattern',
        explanation:
          'Symmetric proximal (hip and shoulder girdle) and often neck-flexor weakness, normal sensation, no fasciculations, reflexes preserved until weakness is advanced. Cramps suggest muscle disease but also occur in motor neuron disease.',
        source: M14,
      },
      {
        term: 'Exceptions to proximal',
        explanation:
          'Inclusion body myositis: older patients, often asymmetric, deep finger flexors and quadriceps. Myotonic dystrophy type 1: distal limb, facial and neck weakness with ptosis and grip myotonia. FSHD: facial and scapular weakness with winging, often asymmetric.',
        source: M94,
      },
      {
        term: 'Postsynaptic NMJ: myasthenia gravis',
        explanation:
          'Fatigable, fluctuating weakness, worse with use and later in the day. Most patients first notice droopy lids or double vision; weakness of bulbar, neck and proximal limb muscles comes next. Pupils, sensation and reflexes are normal.',
        source: U_MG,
      },
      {
        term: 'Presynaptic NMJ: Lambert–Eaton',
        explanation:
          'Proximal, leg-predominant weakness with depressed or absent reflexes and autonomic features (dry mouth, erectile dysfunction); ptosis and diplopia can occur. Antibodies against P/Q-type calcium channels impair acetylcholine release; in older adults most cases are paraneoplastic, usually small-cell lung cancer.',
        source: H448,
      },
      {
        term: 'Repetitive nerve stimulation',
        explanation:
          'MG: decrement at low rates (2–3 Hz). LEMS: low-amplitude baseline CMAP, decrement at low rates, and a marked increment at high rates (20–50 Hz) or after brief maximal exercise — the electrical counterpart of clinical facilitation.',
        source: H448,
      },
      {
        term: 'Botulism',
        explanation:
          'Symmetric descending paralysis starting with the cranial muscles (ptosis, ophthalmoplegia, dysphagia) then limbs and respiration, with dry mouth and pupillary paralysis; sensation and alertness preserved. Pupillary involvement separates it from MG.',
        source: M93,
      },
      {
        term: 'Anterior horn cell vs muscle',
        explanation:
          'ALS produces asymmetric, often distal-onset weakness with atrophy and fasciculations plus UMN signs in the same region, without sensory loss. NMJ and muscle disease never produce UMN signs, and fasciculations are not a feature.',
        source: H437,
      },
      {
        term: 'Ocular MG as the great mimic',
        explanation:
          'MG can imitate any painless, pupil-sparing ophthalmoparesis, including an isolated third nerve palsy or INO. Look for variability, fatigable or alternating ptosis and other weakness; a ≥2 mm improvement of ptosis after 2 minutes of ice supports MG.',
        source: U_CN3,
      },
      {
        term: 'Neuromuscular respiratory failure',
        explanation:
          'Neck-flexor and bulbar weakness travel with diaphragmatic weakness. Track vital capacity and inspiratory force serially; oxygen saturation falls late. Assess swallowing and cough before the patient tires.',
        source: U_WEAK_ED,
      },
    ],
    explore: {
      pathways: ['corticospinal', 'corticobulbar', 'cn3', 'cn6'],
      presets: ['myasthenia-gravis', 'lambert-eaton', 'myopathy-proximal', 'als', 'gbs-aidp', 'cn3-microvascular-l', 'ino-l'],
    },
    readings: [
      r(M14, 'Clinical approach to weakness, cramps and stiffness.', 30),
      r(U_MG, 'Ocular, bulbar and limb presentation; fatigability; crisis.', 30),
      r(H448, 'MG vs LEMS clinically and electrophysiologically.', 30),
      r(M93, 'NMJ disorders including LEMS and botulism.', 40),
      r(H449, 'Dystrophies and the distribution of weakness.', 30),
      r(M94, 'Inflammatory myopathies; why IBM is different.', 30),
      r(M27, 'EMG/NCS and repetitive stimulation — what the lab can and cannot localize.', 30),
    ],
    pearls: [
      'Weakness with normal sensation and no UMN signs: sort anterior horn, motor nerve, NMJ and muscle by distribution, fatigability and reflexes.',
      'MG never involves the pupil: ptosis plus ophthalmoparesis plus a dilated pupil is a third nerve palsy (or botulism).',
      'Ptosis that shifts sides or worsens during sustained upgaze is myasthenia until proven otherwise.',
      'Neck-flexion strength at the bedside is a quick surrogate for diaphragm strength in GBS and MG.',
      'In suspected LEMS, retest a reflex after 10 seconds of maximal contraction — post-exercise facilitation is a highly suggestive sign.',
      'A normal CK does not exclude myopathy (e.g., steroid myopathy, late-stage dystrophy).',
    ],
    pitfalls: [
      'Attributing fluctuating diplopia to a microvascular cranial neuropathy without testing fatigability.',
      'Monitoring neuromuscular respiratory failure with pulse oximetry instead of vital capacity.',
      'Dismissing LEMS as “neuropathy” because reflexes are absent — check facilitation and autonomic symptoms.',
      'Labeling asymmetric finger-flexor and quadriceps weakness in an older adult as polymyositis instead of inclusion body myositis.',
    ],
    hours: 2.5,
    masteryCriteria:
      'Classify at least 8 of 10 motor-only weakness vignettes as anterior horn, motor nerve, presynaptic NMJ, postsynaptic NMJ or muscle, naming the single most discriminating bedside test for each.',
  },

  // ============================================================ m2
  {
    id: 'm2-nerve-plexus',
    title: 'Peripheral Nerves and Plexuses',
    summary: 'Which muscles are weak — and which are spared — tells you whether it is a nerve, a plexus or a root.',
    prerequisites: ['m0-principles', 'm1-muscle-nmj'],
    objectives: [
      'Localize a lesion along the median, ulnar, radial, axillary, long thoracic, femoral, sciatic, common fibular and tibial nerves from the most proximal weak muscle and the sensory territory.',
      'Distinguish common fibular neuropathy, sciatic neuropathy and L5 radiculopathy in foot drop by testing inversion, hip abduction and hamstrings.',
      'Distinguish ulnar neuropathy from C8 radiculopathy and lower-trunk plexopathy using median- and radial-innervated C8 muscles and medial forearm sensation.',
      'Use paraspinal EMG and sensory nerve action potentials to separate root, plexus and nerve lesions.',
      'Classify polyneuropathy as length-dependent, polyradiculoneuropathy, mononeuritis multiplex or sensory neuronopathy and state the etiologic implications.',
      'Map upper-trunk, lower-trunk and posterior-cord brachial plexus lesions and lumbosacral plexopathies to their deficits.',
    ],
    keyConcepts: [
      {
        term: 'Bracketing the site along a nerve',
        explanation:
          'A nerve lesion weakens only muscles whose branches arise distal to it. The most proximal weak muscle and the most distal spared muscle bracket the site (e.g., radial lesion at the spiral groove spares triceps).',
        source: U_UE,
      },
      {
        term: 'Foot drop: three tests',
        explanation:
          'Common fibular neuropathy at the fibular head weakens dorsiflexion and eversion but spares inversion (tibialis posterior, tibial nerve) and plantar flexion; sensory loss on the dorsum of the foot and lateral shin; reflexes normal. L5 radiculopathy also weakens inversion and, when severe, hip abduction. Sciatic lesions add hamstring and tibial-innervated weakness.',
        source: U_LE,
      },
      {
        term: 'Hand wasting triage',
        explanation:
          'Ulnar neuropathy spares median-innervated thenar muscles (APB) and the medial forearm, and splits the ring finger. C8 radiculopathy and lower-trunk plexopathy weaken C8/T1 muscles of all three nerves (APB, FPL, EIP and ulnar intrinsics); the plexus lesion reduces medial antebrachial cutaneous and ulnar SNAPs, the root lesion does not.',
        source: U_BP,
      },
      {
        term: 'Median nerve at the carpal tunnel',
        explanation:
          'Numbness of the thumb, index, middle and radial half of the ring finger, with thenar (APB, opponens) weakness. Skin over the thenar eminence is spared because the palmar cutaneous branch leaves proximal to the tunnel.',
        source: M90,
      },
      {
        term: 'Radial nerve levels',
        explanation:
          'Axilla: triceps weak. Spiral groove: triceps spared; brachioradialis, wrist and finger extensors weak; dorsal-hand sensory loss. Posterior interosseous: finger drop, wrist extends with radial deviation, brachioradialis spared, no sensory loss.',
        source: U_UE,
      },
      {
        term: 'SNAPs and paraspinals',
        explanation:
          'The dorsal root ganglion sits in the foramen, so preganglionic (root) lesions preserve SNAPs despite sensory loss, while plexus and nerve lesions reduce them. Paraspinal denervation implies a root lesion, because the posterior ramus leaves just outside the foramen.',
        source: M27,
      },
      {
        term: 'Plexus vs root at the shoulder',
        explanation:
          'Upper-trunk (C5–C6) lesions weaken deltoid, spinati, biceps and brachioradialis. Rhomboids (dorsal scapular nerve) and serratus anterior (long thoracic nerve) arise directly from the roots, so their weakness points proximal to the plexus.',
        source: U_CRAD,
      },
      {
        term: 'Length-dependent polyneuropathy',
        explanation:
          'Distal, symmetric, starting in the toes; the fingertips become involved when leg symptoms reach about the knees (stocking-glove). Ankle reflexes are lost first. Usually axonal and metabolic or toxic (diabetes, alcohol, drugs).',
        source: U_PNP,
      },
      {
        term: 'Non-length-dependent patterns',
        explanation:
          'Polyradiculoneuropathy (GBS, CIDP): proximal and distal weakness with global areflexia. Mononeuritis multiplex: stepwise, asymmetric involvement of named nerves (vasculitis, diabetes, leprosy). Sensory neuronopathy: asymmetric, non-length-dependent proprioceptive loss with pseudoathetosis and areflexia (Sjögren, paraneoplastic, cisplatin, pyridoxine).',
        source: H446,
      },
      {
        term: 'Femoral vs L3–L4 root or lumbar plexus',
        explanation:
          'Femoral neuropathy weakens knee extension (and hip flexion if proximal) with a lost knee jerk but spares hip adduction (obturator). Weak adduction places the lesion at the L3–L4 roots or lumbar plexus (diabetic radiculoplexus neuropathy, retroperitoneal hematoma).',
        source: U_LSP,
      },
    ],
    explore: {
      pathways: ['dcml', 'spinothalamic', 'corticospinal'],
      presets: [
        'median-carpal-tunnel-l', 'ulnar-elbow-l', 'radial-spiral-groove-l', 'axillary-l', 'long-thoracic-l',
        'upper-trunk-l', 'lower-trunk-l', 'posterior-cord-plexus-l', 'lumbosacral-plexus-l', 'femoral-l', 'sciatic-l',
        'peroneal-fibular-head-l', 'tibial-tarsal-tunnel-l', 'polyneuropathy-length-dependent', 'gbs-aidp',
      ],
    },
    readings: [
      r(U_UE, 'Median, ulnar, radial and other arm nerve syndromes with localizing exam.', 45),
      r(U_LE, 'Femoral, sciatic, fibular and tibial nerve syndromes; foot drop differential.', 40),
      r(U_BP, 'Trunks, cords and the role of SNAPs in plexus localization.', 35),
      r(U_LSP, 'Lumbar vs sacral plexopathy; diabetic radiculoplexus neuropathy.', 30),
      r(U_PNP, 'Classifying polyneuropathy by pattern and tempo.', 30),
      r(M90, 'Entrapment and compression neuropathies.', 40),
      r(H446, 'Approach to peripheral neuropathy, including non-length-dependent patterns.', 35),
      r(B9, 'Plexus anatomy and nerve-by-nerve muscle tables.', 75),
    ],
    pearls: [
      'Always test one muscle from the same root but a different nerve, and one from the same nerve but a different root.',
      'Wrist drop makes the intrinsics look weak — test finger abduction with the hand flat on a table.',
      'Severe shoulder pain followed by patchy weakness (long thoracic, suprascapular, anterior interosseous) is neuralgic amyotrophy.',
      'Rapidly ascending, symmetric weakness with early areflexia and back or limb pain is GBS until proven otherwise; sensory signs may be minimal.',
      'Early, asymmetric sensory ataxia with areflexia, starting in the arms, suggests ganglionopathy rather than length-dependent neuropathy.',
      'Thenar wasting with medial forearm numbness is the lower trunk (neurogenic thoracic outlet), not carpal tunnel.',
    ],
    pitfalls: [
      'Calling every foot drop a “peroneal palsy” without testing inversion and hip abduction.',
      'Diagnosing ulnar entrapment when APB is weak too (C8/T1 root, lower trunk — or ALS if there is no sensory loss).',
      'Over-reading early normal nerve conduction studies in GBS; abnormalities can lag, and a “sural-sparing” pattern is typical.',
      'Assuming normal SNAPs exclude a serious lesion: with sensory loss they point to a preganglionic (root, e.g., avulsion) lesion.',
    ],
    hours: 4,
    masteryCriteria:
      'In Lesion Lab, name nerve and site for at least 9 of 12 random peripheral presets from the deficit list alone; in difficulty-3 Cases, correctly separate nerve, plexus and root in foot drop and hand-wasting cases.',
  },

  // ============================================================ m3
  {
    id: 'm3-roots',
    title: 'Roots, Dermatomes and the Cauda Equina',
    summary: 'Radiating pain, a myotome and a reflex: localizing radiculopathy, and telling cauda equina from conus.',
    prerequisites: ['m2-nerve-plexus'],
    objectives: [
      'Recall the key muscles, reflex and dermatome for C5, C6, C7, C8, T1, L2–L4, L5 and S1.',
      'Predict which root a disc herniation compresses from its level and position (posterolateral vs far-lateral), using the cervical and lumbar numbering conventions.',
      'Distinguish radiculopathy from plexopathy and mononeuropathy using multi-nerve myotomal weakness, pain features, paraspinal EMG and SNAPs.',
      'Contrast conus medullaris and cauda equina syndromes and recognize the emergency features (saddle anesthesia, urinary retention).',
      'Recognize polyradiculopathy and its main causes (leptomeningeal, infectious, inflammatory, diabetic, stenotic).',
      'Use provocative tests (Spurling, straight-leg raise, crossed straight-leg raise, femoral stretch) and know their limits.',
    ],
    keyConcepts: [
      {
        term: 'Root numbering',
        explanation:
          'Cervical roots C1–C7 exit above the vertebra of the same number, C8 exits between C7 and T1, and all lower roots exit below their vertebra. A C5–C6 disc compresses C6; C6–C7 compresses C7. In the lumbar spine a posterolateral L4–L5 disc compresses the traversing L5 root; a far-lateral L4–L5 disc compresses the exiting L4 root.',
        source: M113,
      },
      {
        term: 'Upper-limb roots',
        explanation:
          'C5: shoulder abduction, elbow flexion, biceps reflex (C5–C6), lateral arm. C6: elbow flexion, wrist extension, brachioradialis reflex, thumb and index. C7: elbow, wrist and finger extension, triceps reflex, middle finger. C8: finger flexors and intrinsics, little finger and medial hand. T1: finger abduction, medial arm. C7 is the most commonly affected cervical root (about 70% in surgical series), then C6.',
        source: U_CRAD,
      },
      {
        term: 'Lower-limb roots',
        explanation:
          'L2–L3: hip flexion and adduction, anterior thigh. L4: knee extension, knee jerk, medial leg. L5: ankle dorsiflexion, great-toe extension, inversion and eversion, hip abduction; dorsum of foot; no reliable reflex. S1: plantar flexion, hip extension, ankle jerk, lateral foot and sole. L5 is the most common lumbosacral radiculopathy.',
        source: U_LRAD,
      },
      {
        term: 'Radicular pain and provocative tests',
        explanation:
          'Shooting dermatomal pain worsened by cough, sneeze or root stretch. Spurling reproduces cervical radicular pain; straight-leg raise is sensitive for L5/S1 compression and the crossed straight-leg raise is more specific; femoral stretch tests L2–L4.',
        source: U_LRAD,
      },
      {
        term: 'Root vs plexus vs nerve',
        explanation:
          'A root lesion weakens muscles of one segment across several nerves, may denervate paraspinals and preserves SNAPs. Sensory loss is often patchy because dermatomes overlap; pain and weakness localize better than sensory testing.',
        source: M27,
      },
      {
        term: 'Conus medullaris syndrome',
        explanation:
          'At about vertebral level L1–L2: early, prominent bladder, bowel and sexual dysfunction with symmetric saddle (S3–S5) anesthesia; leg weakness may be mild. UMN and LMN signs can coexist.',
        source: U_CORD_ANAT,
      },
      {
        term: 'Cauda equina syndrome',
        explanation:
          'Lesion of two or more lumbosacral roots below the conus: often asymmetric LMN weakness, radicular pain, areflexia and saddle sensory loss, with sphincter involvement. Causes include central disc herniation, epidural abscess or tumor, stenosis, carcinomatous meningitis, infections and inflammatory disease.',
        source: U_CORD_ANAT,
      },
      {
        term: 'Polyradiculopathy',
        explanation:
          'Multiple roots, usually lumbosacral: leptomeningeal metastasis, CMV and other infections in the immunosuppressed, Lyme disease, sarcoidosis, diabetic radiculoplexus neuropathy and multilevel lumbar stenosis.',
        source: U_POLYRAD,
      },
      {
        term: 'Neurogenic claudication',
        explanation:
          'Lumbar stenosis causes leg pain, numbness or weakness on standing and walking, relieved by sitting or flexing forward; pulses are normal. Vascular claudication is relieved by simply standing still.',
        source: M114,
      },
    ],
    explore: {
      pathways: ['dcml', 'spinothalamic', 'corticospinal'],
      presets: [
        'root-c5-l', 'root-c6-l', 'root-c7-l', 'root-c8-l', 'root-l4-l', 'root-l5-l', 'root-s1-l',
        'cauda-equina', 'conus-medullaris', 'upper-trunk-l', 'lower-trunk-l', 'peroneal-fibular-head-l',
      ],
    },
    readings: [
      r(U_CRAD, 'Cervical root syndromes and their frequency.', 30),
      r(U_LRAD, 'Lumbosacral root syndromes, provocative tests and red flags.', 30),
      r(M113, 'Disc disease and radiculopathy.', 35),
      r(M114, 'Cervical and lumbar stenosis; neurogenic claudication.', 25),
      r(U_POLYRAD, 'Polyradiculopathy differential.', 25),
      r(H17, 'Back and neck pain with emergency features.', 30),
      r(B8, 'Dermatomes, myotomes and root anatomy.', 60),
    ],
    pearls: [
      'Foot drop plus weak inversion plus weak hip abduction is L5, not fibular neuropathy.',
      'Saddle anesthesia or urinary retention (check a post-void residual) means emergency MRI of the lumbosacral spine.',
      'A unilaterally absent ankle jerk in sciatica supports S1; bilateral absence in older adults is nonspecific.',
      'Dermatomal overlap makes root sensory loss smaller than the map predicts; rely on myotome and reflex.',
      'Band-like thoracic pain: think diabetes and herpes zoster — look for the rash and for abdominal wall bulging.',
    ],
    pitfalls: [
      'Forgetting the C8 convention and naming the wrong root for a C7–T1 disc (it is C8).',
      'Blaming leg symptoms on a lumbar disc when there are UMN signs — image the cord.',
      'Mistaking hip or shoulder joint disease for radiculopathy; check passive range of motion.',
      'Waiting for incontinence before suspecting cauda equina — painless retention often comes first.',
    ],
    hours: 3,
    masteryCriteria:
      'Review retention ≥90% at a 1-week interval for the root map cards (muscles, reflex, dermatome for 12 roots); in difficulty-3 Cases, correctly separate L5 root vs fibular nerve and C8 root vs ulnar nerve.',
  },

  // ============================================================ m4
  {
    id: 'm4-spinal-cord',
    title: 'Spinal Cord Syndromes',
    summary: 'Sensory level, long tracts and sphincters: cross-sectional anatomy predicts every cord syndrome.',
    prerequisites: ['m3-roots'],
    objectives: [
      'Place the lateral corticospinal tract, dorsal columns, spinothalamic tract, anterior horn and descending sympathetic fibers on a cord cross-section, with their somatotopic lamination.',
      'Predict the deficits of complete transection, hemisection, central cord, anterior cord, posterior column and combined (subacute combined degeneration) syndromes at any level.',
      'Determine the cord segment from the sensory level, segmental LMN signs and reflex changes, and convert segment to vertebral level.',
      'Differentiate intramedullary from extramedullary lesions using pain pattern, sacral sparing and tempo.',
      'Recognize disorders combining UMN and LMN, or cord and nerve, signs (ALS, B12 or copper deficiency, cervical spondylotic myelopathy).',
      'Identify presentations that require emergency cord imaging.',
    ],
    keyConcepts: [
      {
        term: 'Cross-sectional anatomy',
        explanation:
          'Lateral corticospinal tract (already crossed: ipsilateral motor), dorsal columns (ipsilateral vibration and position; gracile medial for the leg, cuneate lateral for the arm), spinothalamic tract (contralateral pain and temperature; sacral fibers most lateral), anterior horn (segmental LMN), and descending sympathetic fibers to the intermediolateral column at T1–T2 (cervical cord lesions can cause Horner syndrome).',
        source: U_CORD_ANAT,
      },
      {
        term: 'Sensory level',
        explanation:
          'A pinprick level on the trunk marks a cord lesion at or above that segment, sometimes several segments above. Cord segments lie progressively higher than vertebrae of the same number, and the cord ends at L1–L2. The level of a compressive lesion is shown better by sensory than by motor signs.',
        source: M3,
      },
      {
        term: 'Brown-Séquard (hemisection)',
        explanation:
          'Ipsilateral UMN weakness and loss of vibration and position below the lesion; contralateral loss of pain and temperature beginning 1–2 segments below; ipsilateral segmental LMN signs and a narrow band of sensory loss at the level.',
        source: U_CORD_ANAT,
      },
      {
        term: 'Central cord syndromes',
        explanation:
          'A syrinx interrupts crossing spinothalamic fibers in the anterior commissure: bilateral, “suspended”, cape-like pain/temperature loss with preserved touch and vibration, later segmental LMN wasting in the arms and UMN signs in the legs. Traumatic central cord injury (hyperextension of a spondylotic neck) weakens the arms more than the legs.',
        source: M17,
      },
      {
        term: 'Anterior cord (anterior spinal artery)',
        explanation:
          'The commonest spinal cord infarction pattern: paraparesis or quadriparesis, bilateral pain/temperature loss below the level and sphincter dysfunction, with relative sparing of vibration and position (posterior spinal artery territory). Usually abrupt, often with back pain; associated with aortic disease or surgery and hypotension.',
        source: U_CORD_INF,
      },
      {
        term: 'Posterior column and combined syndromes',
        explanation:
          'Dorsal column loss gives sensory ataxia, a Romberg sign and Lhermitte phenomenon. B12 deficiency (also copper deficiency, nitrous oxide) involves dorsal columns and lateral corticospinal tracts plus peripheral nerves: extensor plantars with absent ankle jerks. Tabes dorsalis affects dorsal roots and columns with lightning pains and Argyll Robertson pupils.',
        source: M115,
      },
      {
        term: 'Intramedullary vs extramedullary',
        explanation:
          'Extramedullary compression: prominent radicular pain, early sacral sensory loss and spastic leg weakness (outer fibers first). Intramedullary: poorly localized burning pain, sacral sparing (sacral spinothalamic fibers are outermost), later corticospinal signs. Extradural masses are mostly malignant, intradural extramedullary mostly benign.',
        source: H442,
      },
      {
        term: 'Spinal shock',
        explanation:
          'After an acute severe cord lesion, paralysis below the level is initially flaccid and areflexic with urinary retention; spasticity, hyperreflexia and extensor plantars emerge over days to weeks.',
        source: M48,
      },
      {
        term: 'Segmental level from reflexes',
        explanation:
          'At the lesion the reflex arc is damaged (reduced reflex, LMN signs); below it reflexes are brisk. Example: absent biceps and brachioradialis with brisk triceps and finger flexors (inverted brachioradialis reflex) localizes to C5–C6.',
        source: M4,
      },
      {
        term: 'Combined UMN and LMN',
        explanation:
          'ALS: UMN and LMN signs in several regions with no sensory loss, spared sphincters and eye movements. Cervical spondylotic myelopathy: LMN signs at the compressed segments, UMN signs below, often with numb clumsy hands.',
        source: U_ALS,
      },
    ],
    explore: {
      pathways: ['corticospinal', 'dcml', 'spinothalamic', 'spinocerebellar', 'sympathetic-oculo'],
      presets: [
        'transection-c5', 'transection-t4', 'transection-t10', 'brown-sequard-c5-l', 'brown-sequard-t8-l',
        'central-cord-c5-c7', 'syringomyelia', 'anterior-cord-asa-t6', 'posterior-cord', 'scd-b12', 'tabes-dorsalis',
        'als', 'conus-medullaris', 'cauda-equina', 'horner-central-l',
      ],
    },
    readings: [
      r(U_CORD_ANAT, 'Tracts, lamination and the classic cord syndromes.', 40),
      r(H442, 'Intramedullary vs extramedullary; compressive and non-compressive myelopathies.', 40),
      r(M17, 'Acute cord syndromes and their emergency management.', 35),
      r(M115, 'Acquired and hereditary myelopathies including B12 and copper deficiency.', 40),
      r(U_CORD_INF, 'Anterior spinal artery syndrome and other infarct patterns.', 25),
      r(U_CORD_DIS, 'Broad differential of spinal cord disease.', 30),
      r(M48, 'Spinal shock and incomplete injury syndromes.', 30),
      r(B7, 'Somatosensory pathways and spinal cord lesions.', 75),
    ],
    pearls: [
      'With a thoracic sensory level, image the cord above it as well — cervical lesions can produce a thoracic level.',
      'Numb, clumsy hands with brisk legs in an older adult: cervical spondylotic myelopathy; look for the inverted brachioradialis reflex and Hoffmann sign.',
      'Brisk knees, absent ankle jerks and extensor plantars: B12 or copper deficiency, or myelopathy plus neuropathy.',
      'Paraplegia with dense pain/temperature loss but preserved vibration after aortic surgery is an anterior spinal artery infarct.',
      'Back pain plus fever plus new weakness is an epidural abscess until proven otherwise; known cancer plus new back pain is epidural metastasis until proven otherwise.',
      'Lesions above C5 threaten the diaphragm (C3–C5); lesions above T1 can produce Horner syndrome.',
    ],
    pitfalls: [
      'Equating the sensory level with the lesion level.',
      'Calling early flaccid paraparesis with a sensory level and urinary retention GBS (a sharp sensory level is unusual in GBS).',
      'Concluding that a normal brain MRI excludes MS or NMOSD myelitis — image the cord.',
      'Testing pinprick only on the legs and missing a trunk level; always sweep up the trunk and back.',
    ],
    hours: 4,
    masteryCriteria:
      'For each cord preset in Lesion Lab, predict motor, both sensory modalities, reflexes and sphincter findings before reveal with ≥85% item accuracy; localize the segment within ±1 level in difficulty-3 Cases.',
  },

  // ============================================================ m5
  {
    id: 'm5-brainstem',
    title: 'Brainstem: Crossed Syndromes and the Rule of 4',
    summary: 'The cranial nerve gives the level, the long tracts give medial vs lateral: decoding midbrain, pons and medulla.',
    prerequisites: ['m4-spinal-cord'],
    objectives: [
      'Apply the rule of 4 to name the medial “M” and lateral “S” structures and the cranial nerves at each brainstem level.',
      'Localize a crossed syndrome to midbrain, pons or medulla, medial or lateral, from the cranial nerve and long-tract findings.',
      'Predict the full deficit list of Weber, Benedikt, Claude, dorsal midbrain, Millard-Gubler, Foville, locked-in, lateral pontine (AICA), lateral medullary and medial medullary syndromes.',
      'Explain INO and the one-and-a-half syndrome in terms of PPRF, abducens nucleus and MLF, and predict the eye movements.',
      'Match brainstem syndromes to their arterial supply (paramedian perforators vs circumferential PICA, AICA, SCA and PCA branches).',
      'Distinguish brainstem from hemispheric hemiparesis using cranial nerve, ocular motor and crossed sensory signs.',
    ],
    keyConcepts: [
      {
        term: 'Rule of 4 (Gates)',
        explanation:
          'Four midline structures start with M: Motor pathway (corticospinal), Medial lemniscus, Medial longitudinal fasciculus, Motor cranial nuclei (III, IV, VI, XII — those dividing equally into 12, except I and II). Four lateral structures start with S: Spinocerebellar, Spinothalamic, Sensory nucleus of V, Sympathetic. Four cranial nerves in the medulla (IX–XII), four in the pons (V–VIII), four above the pons (I–IV; III and IV in the midbrain). Medial syndromes = M signs plus a motor cranial nerve; lateral syndromes = S signs plus V, VII, VIII, IX or X.',
        source: GATES_2005,
      },
      {
        term: 'Crossed syndrome logic',
        explanation:
          'An ipsilateral LMN cranial nerve deficit fixes the level and side; contralateral hemiparesis (corticospinal, above its decussation) or contralateral body pain/temperature loss (spinothalamic) confirms an intra-axial lesion. Ocular signs have special localizing value.',
        source: M3,
      },
      {
        term: 'Midbrain syndromes',
        explanation:
          'Weber: third nerve fascicle plus cerebral peduncle — ipsilateral third nerve palsy, contralateral hemiparesis including the face. Benedikt: third nerve plus red nucleus — contralateral involuntary movements or tremor ± ataxia. Claude: third nerve plus superior cerebellar peduncle/red nucleus — contralateral ataxia. Dorsal midbrain (Parinaud): upgaze palsy, light-near dissociation, convergence-retraction nystagmus, eyelid retraction.',
        source: U_POST,
      },
      {
        term: 'Pontine syndromes',
        explanation:
          'Ventral caudal pons (Millard-Gubler): ipsilateral LMN facial palsy ± sixth nerve palsy, contralateral hemiparesis. Dorsal caudal pons (Foville): ipsilateral horizontal gaze palsy (abducens nucleus/PPRF) and facial palsy, contralateral hemiparesis. Bilateral ventral pons (locked-in): quadriplegia and anarthria with preserved consciousness, blinking and vertical eye movements.',
        source: U_POST,
      },
      {
        term: 'Lateral medullary (Wallenberg) syndrome',
        explanation:
          'Ipsilateral facial pain/temperature loss (spinal trigeminal tract and nucleus), contralateral body pain/temperature loss (spinothalamic), ipsilateral Horner (descending sympathetics), ipsilateral limb ataxia (inferior cerebellar peduncle), dysphagia, hoarseness and palatal weakness (nucleus ambiguus), vertigo and nystagmus (vestibular nuclei), hiccups. No hemiparesis. Usually intracranial vertebral artery occlusion, less often PICA.',
        source: U_POST,
      },
      {
        term: 'Medial medullary (Dejerine) syndrome',
        explanation:
          'Ipsilateral tongue weakness (XII; tongue deviates toward the lesion), contralateral hemiparesis sparing the face (pyramid), contralateral loss of vibration and position (medial lemniscus).',
        source: U_POST,
      },
      {
        term: 'Lateral pontine (AICA) syndrome',
        explanation:
          'Ipsilateral deafness and tinnitus (labyrinthine artery), ipsilateral facial weakness and facial sensory loss, ipsilateral Horner and ataxia, vertigo, contralateral body pain/temperature loss. Hearing loss is the clinical discriminator from PICA/lateral medullary infarction.',
        source: U_POST,
      },
      {
        term: 'INO and one-and-a-half',
        explanation:
          'An MLF lesion impairs or slows adduction of the ipsilateral eye on lateral gaze with abducting nystagmus of the fellow eye; convergence is often preserved; the INO is named for the side of impaired adduction. Abducens nucleus/PPRF plus the ipsilateral MLF gives one-and-a-half: the only horizontal movement left is abduction of the contralateral eye. Bilateral INO in a young adult suggests MS; unilateral INO in an older adult suggests ischemia.',
        source: U_INO,
      },
      {
        term: 'Abducens nucleus vs nerve',
        explanation:
          'The abducens nucleus contains motor neurons and internuclear neurons that project through the contralateral MLF, so a nuclear lesion causes an ipsilateral horizontal gaze palsy, not isolated abduction weakness. The facial fascicle loops around it (facial colliculus), so an ipsilateral LMN facial palsy often coexists.',
        source: U_CN6,
      },
      {
        term: 'Vascular organization',
        explanation:
          'Paramedian perforators (from basilar and vertebral arteries) supply the medial “M” structures; circumferential arteries (PICA, AICA, SCA) supply the lateral “S” structures and the cerebellum. Medial syndromes suggest branch or perforator disease; lateral syndromes suggest circumferential artery or vertebral occlusion.',
        source: B14,
      },
    ],
    explore: {
      pathways: [
        'corticospinal', 'corticobulbar', 'dcml', 'spinothalamic', 'trigeminothalamic', 'sympathetic-oculo',
        'horizontal-gaze', 'vertical-gaze', 'facial-motor', 'spinocerebellar', 'vestibular', 'cn3', 'cn6', 'cn9-10', 'cn12',
      ],
      presets: [
        'weber', 'benedikt', 'claude', 'parinaud', 'top-of-basilar', 'cn3-nucleus',
        'millard-gubler', 'foville', 'raymond', 'locked-in', 'ino-l', 'ino-bilateral', 'one-and-a-half-l',
        'lateral-pons-aica', 'midpons-lateral-trigeminal', 'vi-nucleus-l',
        'wallenberg-l', 'medial-medullary-l', 'hemimedullary-l',
      ],
    },
    readings: [
      r(U_POST, 'Core reading: every brainstem vascular syndrome with its vessel.', 60),
      r(H427, 'Brainstem and posterior circulation stroke syndromes.', 40),
      r(M36, 'Clinical syndromes of ischemic stroke including posterior circulation.', 35),
      r(U_INO, 'MLF anatomy, INO variants and causes.', 20),
      r(GATES_2005, 'The original short rule-of-4 paper; the fastest way to a brainstem map.', 15),
      r(GATES_2011, 'Extended rule-of-4 teaching article with worked examples.', 20),
      r(B14, 'Brainstem cross-sections and vascular supply; work through the clinical cases.', 90),
    ],
    pearls: [
      '“Crossed” is the signature of the brainstem: ipsilateral face or cranial nerve, contralateral body.',
      'Wallenberg has no hemiparesis — if there is weakness, look for extension medially (hemimedullary) or a second lesion.',
      'In any apparently unresponsive patient, ask them to look up and blink: locked-in patients can.',
      'LMN facial palsy plus ipsilateral horizontal gaze palsy localizes to the facial colliculus in the dorsal pons.',
      'Basilar occlusion can stutter with prodromal dizziness, diplopia, dysarthria or bilateral signs — treat as an emergency.',
    ],
    pitfalls: [
      'Labeling vertigo with nystagmus as peripheral without checking for Horner, dysmetria, crossed sensory loss and skew deviation.',
      'Calling an INO a partial third nerve palsy — check convergence and the fellow eye’s abducting nystagmus, and consider myasthenia.',
      'Expecting textbook syndromes: real infarcts cross boundaries and partial syndromes are the rule.',
      'Overlooking bilateral pontine signs (bilateral Babinski, dysarthria) as a basilar prodrome.',
    ],
    hours: 5,
    masteryCriteria:
      'Given a brainstem preset name, list ≥90% of its components and its usual vessel; given a deficit list, state level, medial vs lateral and side within 60 seconds in at least 10 of 12 Lesion Lab trials.',
  },

  // ============================================================ m6
  {
    id: 'm6-cranial-nerves',
    title: 'Cranial Nerves Along Their Course',
    summary: 'From nucleus to target: the company a cranial nerve keeps — sinus, fissure, foramen, angle — localizes it.',
    prerequisites: ['m5-brainstem'],
    objectives: [
      'Trace each cranial nerve from nucleus through fascicle, subarachnoid space, skull-base foramen and target, naming its neighbors at each segment.',
      'Apply the pupil rule to a third nerve palsy correctly, including its limits, and decide when urgent vascular imaging is needed.',
      'Localize facial weakness (cortex, nucleus/fascicle, canal segments) using forehead involvement, hyperacusis, taste and lacrimation.',
      'Distinguish orbital apex, superior orbital fissure, cavernous sinus, cerebellopontine angle and jugular foramen syndromes by the combination of nerves involved.',
      'Diagnose a fourth nerve palsy with the three-step test, and recognize sixth nerve palsy as a false-localizing sign of altered intracranial pressure.',
      'Separate UMN from LMN involvement of cranial nerves V, VII, IX–X, XI and XII.',
    ],
    keyConcepts: [
      {
        term: 'Third nerve and the pupil rule',
        explanation:
          'Pupillomotor fibers run superficially, so compression (PCom aneurysm, uncal herniation) usually dilates the pupil, while microvascular ischemia often spares it. A pupil-involving palsy is aneurysmal until proven otherwise. Only a palsy with complete external dysfunction and a completely normal pupil is reliably non-aneurysmal; incomplete or “relative” pupil-sparing palsies still need vascular imaging.',
        source: U_CN3,
      },
      {
        term: 'Third nerve nucleus',
        explanation:
          'A nuclear lesion causes an ipsilateral third nerve palsy with bilateral ptosis (one midline levator subnucleus) and contralateral superior rectus weakness (its fibers cross). Unilateral complete ptosis with ophthalmoplegia argues against a nuclear lesion.',
        source: B13,
      },
      {
        term: 'Fourth nerve',
        explanation:
          'The only nerve that exits dorsally and decussates (a nuclear lesion affects the contralateral superior oblique). Vertical diplopia is worst looking down and in; patients tilt the head away from the affected side. Use the three-step (Parks–Bielschowsky) test. Trauma and decompensated congenital palsy are common causes.',
        source: U_CN4,
      },
      {
        term: 'Sixth nerve',
        explanation:
          'Its long course over the petrous apex makes it a false-localizing sign of raised (or low) intracranial pressure. Petrous apex lesions combine VI with facial pain (Gradenigo). Nuclear lesions produce a gaze palsy instead.',
        source: U_CN6,
      },
      {
        term: 'Facial nerve: central vs peripheral, and the canal',
        explanation:
          'A central (UMN) lesion spares the forehead because the upper face has bilateral cortical input; a nuclear or peripheral lesion weakens the whole hemiface. Along the canal the nerve gives the greater petrosal nerve (lacrimation), nerve to stapedius (hyperacusis) and chorda tympani (taste, anterior two-thirds); loss of each places the lesion proximal to that branch. Vesicles in the ear canal indicate Ramsay Hunt syndrome.',
        source: U_BELL,
      },
      {
        term: 'Apex, fissure and cavernous sinus',
        explanation:
          'Orbital apex: II, III, IV, V1, VI (visual loss is the discriminator). Superior orbital fissure: III, IV, V1, VI. Lateral wall of cavernous sinus: III, IV, V1, VI, often with proptosis; V2 and oculosympathetic fibers may be involved. VI runs free in the sinus beside the carotid, so VI plus Horner suggests the cavernous sinus.',
        source: H441,
      },
      {
        term: 'Cerebellopontine angle',
        explanation:
          'Vestibular schwannoma typically causes asymmetric sensorineural hearing loss and tinnitus first, then imbalance and facial numbness with a reduced corneal reflex; facial weakness is a late sign; large tumors add ataxia and hydrocephalus.',
        source: M106,
      },
      {
        term: 'Jugular foramen and below',
        explanation:
          'Jugular foramen: IX, X, XI — dysphagia, hoarseness, palatal droop, weak sternocleidomastoid and trapezius. Adding XII indicates the posterior laterocondylar space (Collet–Sicard); adding Horner indicates the retroparotid space (Villaret). Glomus jugulare tumors are the commonest primary tumor of the foramen.',
        source: H441,
      },
      {
        term: 'Trigeminal patterns',
        explanation:
          'Jaw deviates toward a weak pterygoid. V1 ± V2 involvement points to the cavernous sinus; isolated numb chin (mental nerve) suggests metastatic disease. Lesions of the spinal trigeminal nucleus give pain/temperature loss in an onion-skin pattern with touch preserved.',
        source: H441,
      },
      {
        term: 'Bulbar vs pseudobulbar',
        explanation:
          'Bilateral corticobulbar lesions cause pseudobulbar palsy (spastic dysarthria, brisk jaw jerk, emotional lability). LMN bulbar palsy gives tongue wasting and fasciculations and nasal speech. A peripheral XII lesion deviates the tongue toward the weak side. Accessory nerve injury in the posterior triangle weakens trapezius but spares the sternocleidomastoid.',
        source: M89,
      },
    ],
    explore: {
      pathways: ['cn3', 'cn4', 'cn5', 'cn6', 'facial-motor', 'cn9-10', 'cn11', 'cn12', 'auditory', 'vestibular', 'corticobulbar', 'trigeminothalamic', 'pupillary-light'],
      presets: [
        'cn3-compressive-l', 'cn3-microvascular-l', 'cn3-nucleus', 'cn4-l', 'cn6-l', 'cn7-bells-l', 'cn7-umn-l',
        'cavernous-sinus-l', 'orbital-apex-l', 'cpa-tumor-l', 'jugular-foramen-l', 'cn12-peripheral-l', 'midpons-lateral-trigeminal',
      ],
    },
    readings: [
      r(U_CN3, 'Pupil-sparing vs pupil-involving palsy and the imaging algorithm.', 30),
      r(U_CN4, 'Three-step test and causes.', 20),
      r(U_CN6, 'Localization along the sixth nerve’s course.', 20),
      r(U_BELL, 'Bell’s palsy vs other causes of facial weakness.', 25),
      r(H441, 'Cranial nerve disorders; Table 441-2 of multiple cranial nerve syndromes by site.', 35),
      r(M89, 'Cranial neuropathies nerve by nerve.', 40),
      r(M106, 'CPA and skull-base tumors.', 30),
      r(B12, 'Surface anatomy of the brainstem and cranial nerve exits.', 75),
    ],
    pearls: [
      'Painful, pupil-involving third nerve palsy: CTA or MRA today.',
      'Bilateral sixth nerve palsies with headache and papilledema indicate raised intracranial pressure.',
      'Facial palsy with hearing loss, vertigo or other cranial nerve deficits is not Bell’s palsy — image.',
      'Reduced corneal reflex is an early sign of a CPA mass.',
      'Bilateral or recurrent facial palsy: think sarcoidosis, Lyme disease, GBS variants, HIV, leptomeningeal disease.',
      'An isolated hypoglossal palsy can be the presentation of carotid dissection or skull-base metastasis.',
    ],
    pitfalls: [
      'Reassuring an incomplete third nerve palsy because the pupil is spared.',
      'Calling forehead-sparing facial weakness “Bell’s palsy” — it is central.',
      'Missing an orbital apex lesion because acuity was not checked in a patient with ophthalmoplegia.',
      'Overlooking myasthenia as the cause of variable “cranial neuropathies”.',
    ],
    hours: 4,
    masteryCriteria:
      'In Lesion Lab, identify the site (nucleus, fascicle, subarachnoid, sinus/fissure/apex, foramen) for ≥85% of cranial nerve presets from the deficit list; in Cases, make the correct imaging decision for every third nerve palsy vignette.',
  },

  // ============================================================ m7
  {
    id: 'm7-neuro-ophth',
    title: 'Neuro-ophthalmology: Fields, Pupils and Eye Movements',
    summary: 'The visual system spans the whole brain: fields, pupils and gaze localize with unusual precision.',
    prerequisites: ['m5-brainstem', 'm6-cranial-nerves'],
    objectives: [
      'Localize a visual field defect to optic nerve, chiasm, optic tract, LGN, temporal or parietal radiations, or occipital cortex from monocularity, respect of the vertical meridian, congruity and associated signs.',
      'Predict pupil findings (RAPD, anisocoria greater in light vs dark, light-near dissociation) for afferent and efferent pupillary lesions.',
      'Localize Horner syndrome to the central, preganglionic or postganglionic neuron and identify urgent causes.',
      'Trace the horizontal and vertical gaze circuits and predict gaze deviation after destructive, irritative and pontine lesions.',
      'Analyze diplopia (monocular vs binocular, direction of maximal separation) and map it to muscle, nerve, NMJ or supranuclear lesion.',
      'Separate peripheral from central nystagmus and recognize localizing nystagmus types.',
    ],
    keyConcepts: [
      {
        term: 'Field localization rules',
        explanation:
          'Monocular loss localizes anterior to the chiasm, bitemporal loss to the chiasm, homonymous loss behind it. Defects respecting the vertical meridian arise at or behind the chiasm. Homonymous defects become more congruous the more posterior the lesion.',
        source: M10,
      },
      {
        term: 'Chiasm and junction',
        explanation:
          'Compression of crossing nasal fibers produces bitemporal hemianopia; pituitary tumors pressing from below typically affect the superior temporal quadrants first. Lesions just anterior to the chiasm cause a junctional scotoma: optic neuropathy in one eye with a superotemporal defect in the other.',
        source: H32,
      },
      {
        term: 'Optic tract',
        explanation:
          'Incongruous contralateral homonymous hemianopia with an RAPD in the contralateral eye (the eye losing its temporal field, whose crossed fibers predominate).',
        source: M10,
      },
      {
        term: 'Optic radiations',
        explanation:
          'Meyer loop in the temporal lobe: contralateral superior homonymous quadrantanopia. Parietal radiations: inferior quadrantanopia, often with neglect or other parietal signs. LGN (posterior choroidal territory): sectoranopias.',
        source: M10,
      },
      {
        term: 'Occipital cortex and macular sparing',
        explanation:
          'Macular-sparing homonymous hemianopia is commoner with stroke because the occipital pole often has dual MCA and PCA supply; sparing of 3° or less is not meaningful. Occipital pole lesions give central homonymous scotomas; bilateral occipital lesions give cortical blindness with normal pupils.',
        source: U_HH,
      },
      {
        term: 'Which pupil is abnormal?',
        explanation:
          'Anisocoria greater in bright light: the larger pupil fails to constrict (third nerve, tonic pupil, pharmacologic). Greater in dim light: the smaller pupil fails to dilate (Horner, physiologic). An afferent defect (RAPD) does not cause anisocoria.',
        source: U_ANISO,
      },
      {
        term: 'Horner syndrome localization',
        explanation:
          'Ptosis and miosis with dilation lag ± anhidrosis. Central (hypothalamus–brainstem–cervical cord, e.g., lateral medullary infarct, syrinx); preganglionic (T1 root, lung apex, neck); postganglionic (superior cervical ganglion, internal carotid, cavernous sinus — e.g., carotid dissection). An acute painful Horner is carotid dissection until proven otherwise. Apraclonidine confirms; hydroxyamphetamine distinguishes postganglionic lesions.',
        source: U_HORNER,
      },
      {
        term: 'Light-near dissociation',
        explanation:
          'Constriction to a near target better than to light: dorsal midbrain lesions, Argyll Robertson pupils (neurosyphilis; small, irregular), Adie tonic pupil, and severe bilateral afferent visual loss.',
        source: U_ANISO,
      },
      {
        term: 'Horizontal gaze circuit',
        explanation:
          'Frontal eye field → contralateral PPRF → abducens nucleus (lateral rectus motor neurons plus internuclear neurons crossing to the contralateral MLF → medial rectus subnucleus). A destructive hemispheric lesion deviates the eyes toward the lesion; a seizure focus drives them away; a pontine lesion deviates them away from the lesion (toward the hemiparesis). Thalamic hemorrhage can cause “wrong-way” deviation.',
        source: U_GAZE,
      },
      {
        term: 'Vertical gaze',
        explanation:
          'Vertical saccades are generated in the rostral midbrain (riMLF, interstitial nucleus of Cajal, posterior commissure). Dorsal midbrain lesions impair upgaze first; PSP slows vertical, especially downward, saccades early; preserved vertical vestibulo-ocular responses indicate a supranuclear palsy.',
        source: U_GAZE,
      },
      {
        term: 'Diplopia analysis',
        explanation:
          'Diplopia persisting with one eye covered is monocular and ocular in origin. Binocular diplopia reflects misalignment and is maximal in the field of action of the weak muscle. Vertical diplopia: fourth or third nerve, skew deviation, myasthenia, thyroid eye disease.',
        source: U_DIPLOPIA,
      },
      {
        term: 'Central vs peripheral nystagmus',
        explanation:
          'Peripheral vestibular: unidirectional, horizontal-torsional, suppressed by fixation, stronger when looking toward the fast phase. Central: direction-changing gaze-evoked, pure vertical or pure torsional, not suppressed by fixation. Downbeat nystagmus points to the cervicomedullary junction or flocculus; convergence-retraction nystagmus to the dorsal midbrain.',
        source: U_NYST,
      },
    ],
    explore: {
      pathways: ['visual', 'pupillary-light', 'sympathetic-oculo', 'horizontal-gaze', 'vertical-gaze', 'cn3', 'cn4', 'cn6'],
      presets: [
        'optic-nerve-l', 'junctional-scotoma-l', 'chiasm', 'optic-tract-l', 'meyer-loop-l', 'parietal-radiation-l',
        'occipital-macular-sparing-l', 'occipital-pole-l', 'horner-central-l', 'horner-preganglionic-l', 'horner-postganglionic-l',
        'ino-l', 'ino-bilateral', 'one-and-a-half-l', 'parinaud', 'fef-l-destructive', 'vi-nucleus-l',
      ],
    },
    readings: [
      r(M10, 'Field defects along the visual pathway and the pupil exam.', 40),
      r(H32, 'Disorders of the eye with neuro-ophthalmic emphasis.', 40),
      r(U_HH, 'Retrochiasmal field defects and their localization.', 25),
      r(U_ANISO, 'Stepwise approach to unequal pupils.', 25),
      r(U_HORNER, 'Three-neuron pathway, pharmacologic testing, urgent causes.', 25),
      r(U_GAZE, 'Horizontal and vertical gaze palsies.', 30),
      r(U_NYST, 'Central vs peripheral nystagmus.', 25),
      r(B11, 'Visual pathway anatomy and field defects.', 60),
    ],
    pearls: [
      'Test each eye separately: a “hemianopia” present in one eye only is not homonymous.',
      'Isolated homonymous hemianopia in an older adult is a PCA stroke until proven otherwise.',
      'Painful Horner with headache or neck pain: image the cervical and intracranial carotid.',
      'Upgaze palsy with light-near dissociation and lid retraction in a teenager suggests a pineal region mass or hydrocephalus.',
      'Eyes deviated away from a supratentorial hemorrhage (“wrong-way eyes”) suggests a thalamic hemorrhage.',
    ],
    pitfalls: [
      'Confusing RAPD with anisocoria — the swinging flashlight test compares responses, not sizes.',
      'Trusting confrontation fields alone; they miss quadrantanopias and small scotomas.',
      'Calling a myasthenic pseudo-INO multiple sclerosis.',
      'Assuming every bitemporal defect is a pituitary adenoma (craniopharyngioma, meningioma, aneurysm, tilted discs).',
    ],
    hours: 5,
    masteryCriteria:
      'In the Visual fields module, localize ≥10 of 12 random field defects; in Eye movements, predict the gaze findings of each brainstem and frontal preset; correctly localize all three Horner variants from associated signs.',
  },

  // ============================================================ m8
  {
    id: 'm8-cerebellum',
    title: 'Cerebellum and Ataxia',
    summary: 'Ipsilateral, midline vs hemisphere, cerebellar vs sensory: localizing incoordination and acute vertigo.',
    prerequisites: ['m5-brainstem'],
    objectives: [
      'Elicit and name the cerebellar signs (dysmetria, dysdiadochokinesia, intention tremor, rebound, hypotonia, scanning dysarthria, gaze-evoked nystagmus, saccadic dysmetria).',
      'Localize ataxia to vermis/flocculonodular lobe, hemisphere, peduncles or afferent pathways.',
      'Distinguish cerebellar, sensory (proprioceptive) and vestibular ataxia using the Romberg test, proprioception and eye findings.',
      'Apply HINTS (plus hearing) correctly in the acute vestibular syndrome.',
      'Match PICA, AICA and SCA infarcts to their cerebellar and brainstem deficits.',
      'Recognize cerebellar mass effect as a neurosurgical emergency.',
    ],
    keyConcepts: [
      {
        term: 'Ipsilateral rule',
        explanation:
          'A cerebellar hemisphere lesion causes ipsilateral limb ataxia: cerebellar output crosses in the superior cerebellar peduncle to the contralateral red nucleus and thalamus, and the corticospinal tract crosses back.',
        source: B15,
      },
      {
        term: 'Midline vs lateral',
        explanation:
          'Vermis and flocculonodular lobe: truncal and gait ataxia, titubation, nystagmus and ocular motor abnormalities with relatively normal limb testing (e.g., alcohol-related anterior vermis degeneration with broad-based gait and heel–shin ataxia). Hemispheres: ipsilateral appendicular ataxia and dysarthria.',
        source: U_ATAXIA,
      },
      {
        term: 'Cerebellar vs sensory ataxia',
        explanation:
          'The Romberg test probes proprioception (and vestibular function), not the cerebellum. Cerebellar ataxia is present with eyes open; sensory ataxia worsens markedly with eyes closed and comes with impaired joint position and vibration sense, often with areflexia.',
        source: H26,
      },
      {
        term: 'Cerebellar peduncles',
        explanation:
          'Inferior peduncle: spinocerebellar, olivocerebellar and vestibular input (lateral medulla). Middle: pontocerebellar input. Superior: main output from the dentate, crossing in the caudal midbrain — lesions above the crossing (red nucleus region) give contralateral ataxia.',
        source: B15,
      },
      {
        term: 'Cerebellar eye signs',
        explanation:
          'Gaze-evoked nystagmus, saccadic dysmetria, broken-up smooth pursuit, impaired suppression of the vestibulo-ocular reflex, downbeat nystagmus (flocculus).',
        source: U_NYST,
      },
      {
        term: 'HINTS in the acute vestibular syndrome',
        explanation:
          'When vertigo is acute, continuous and accompanied by spontaneous nystagmus, think central if any one of three signs is present: an intact head impulse, nystagmus that reverses direction with gaze, or skew deviation. A cerebellar stroke usually leaves the head impulse intact. New unilateral hearing loss suggests AICA ischemia. HINTS does not apply to episodic or positional vertigo.',
        source: U_VERTIGO,
      },
      {
        term: 'Cerebellar arterial territories',
        explanation:
          'PICA: inferior cerebellum — vertigo, gait and truncal ataxia (may mimic vestibular neuritis) ± lateral medulla. AICA: anterior inferior cerebellum, lateral pons and inner ear (hearing loss). SCA: superior cerebellum — limb ataxia and dysarthria ± rostral lateral pons/midbrain.',
        source: U_POST,
      },
      {
        term: 'Ataxic hemiparesis',
        explanation:
          'A lacune in the basis pontis or internal capsule/corona radiata produces weakness with disproportionate ataxia on the same side; the ataxia here does not localize to the cerebellum.',
        source: U_LACUNE,
      },
      {
        term: 'Tempo and cause of ataxia',
        explanation:
          'Acute: stroke, hemorrhage, drugs and toxins, Wernicke encephalopathy. Subacute: paraneoplastic, autoimmune, infectious, prion disease. Chronic: hereditary ataxias, MSA, alcohol-related degeneration.',
        source: M82,
      },
    ],
    explore: {
      pathways: ['spinocerebellar', 'cerebellar-output', 'vestibular', 'dcml'],
      presets: ['cerebellar-hemisphere-l', 'cerebellar-vermis', 'sca-l', 'pica-cerebellar-l', 'lateral-pons-aica', 'wallenberg-l', 'claude', 'lacune-ataxic-hemiparesis', 'posterior-cord'],
    },
    readings: [
      r(U_ATAXIA, 'Localization and etiologic approach to ataxia.', 35),
      r(H439, 'Ataxic disorders by tempo and genetics.', 30),
      r(M82, 'Hereditary and acquired ataxias.', 35),
      r(U_VERTIGO, 'Head impulse test, nystagmus and skew in acute vertigo.', 30),
      r(M15, 'Gait examination and gait syndromes.', 30),
      r(H22, 'Central vs peripheral vertigo.', 25),
      r(B15, 'Cerebellar circuitry and clinical cases.', 60),
    ],
    pearls: [
      'A “vestibular neuritis” who cannot stand or walk unaided is a cerebellar stroke until proven otherwise.',
      'Large cerebellar infarcts or hemorrhages can swell over the first days; falling consciousness signals hydrocephalus or brainstem compression.',
      'Truncal ataxia is missed in bed — always watch the patient sit unsupported and walk.',
      'Ataxia, areflexia and extensor plantars in a young patient suggest Friedreich ataxia.',
      'Ataxia with ophthalmoparesis or confusion in a malnourished patient: give thiamine now.',
    ],
    pitfalls: [
      'Calling clumsiness in a weak limb cerebellar ataxia.',
      'Applying HINTS to a patient without ongoing nystagmus or with positional vertigo.',
      'Equating a positive Romberg with cerebellar disease.',
      'Forgetting that SCA, AICA and PICA infarcts often include brainstem signs (Horner, crossed sensory loss, hearing loss).',
    ],
    hours: 2.5,
    masteryCriteria:
      'Correctly classify ataxia as cerebellar hemispheric, midline, sensory or vestibular in ≥8 of 10 Cases, and apply HINTS correctly (including when not to use it) in every acute vertigo vignette.',
  },

  // ============================================================ m9
  {
    id: 'm9-basal-ganglia-thalamus',
    title: 'Basal Ganglia, Thalamus and Internal Capsule',
    summary: 'Deep gray matter: movement disorders, thalamic sensory and cognitive syndromes, and the capsular bottleneck.',
    prerequisites: ['m4-spinal-cord', 'm8-cerebellum'],
    objectives: [
      'Describe the direct and indirect basal ganglia pathways and predict hypokinetic vs hyperkinetic syndromes.',
      'Classify involuntary movements (tremor, chorea, ballism, dystonia, myoclonus, tics) and state their localizing value.',
      'Localize thalamic syndromes to nucleus and vascular territory (tuberothalamic, paramedian, inferolateral, posterior choroidal).',
      'Predict the presentation of putaminal, thalamic and caudate hemorrhage, including eye findings.',
      'Map internal capsule fibers and blood supply onto lacunar syndromes.',
      'Recognize red flags for atypical parkinsonism.',
    ],
    keyConcepts: [
      {
        term: 'Basal ganglia loops',
        explanation:
          'Cortex → striatum → GPi/SNr (inhibitory output) → VA/VL thalamus → cortex. The direct pathway (D1) releases the thalamus and facilitates movement; the indirect pathway (D2, via GPe and subthalamic nucleus) increases inhibition. Dopamine loss produces hypokinesia; damage to the subthalamic nucleus or indirect pathway produces hyperkinesia.',
        source: B16,
      },
      {
        term: 'Lateralization',
        explanation:
          'Focal basal ganglia lesions produce contralateral movement disorders. Parkinson disease starts asymmetrically and usually remains worse on the side of onset.',
        source: U_PD,
      },
      {
        term: 'Hemiballism and hemichorea',
        explanation:
          'Classically from a contralateral subthalamic nucleus lesion, but lesions elsewhere in the circuit can produce it. Nonketotic hyperglycemia causes hemichorea with contralateral striatal T1 hyperintensity.',
        source: U_CHOREA,
      },
      {
        term: 'Parkinsonism and its imitators',
        explanation:
          'Bradykinesia with rest tremor and/or rigidity. Red flags for atypical parkinsonism: early falls and vertical supranuclear gaze palsy (PSP), early autonomic failure or cerebellar signs (MSA), early dementia and hallucinations (DLB), limb apraxia, alien limb or cortical sensory loss (corticobasal syndrome), and poor levodopa response. Always exclude drug-induced parkinsonism.',
        source: H435,
      },
      {
        term: 'Tremor types',
        explanation:
          'Rest tremor (parkinsonian), postural/action tremor (essential, enhanced physiologic, drug-induced), intention tremor (cerebellar outflow), and Holmes tremor (rest, postural and intention, from midbrain or thalamic lesions).',
        source: H436,
      },
      {
        term: 'Thalamic nuclei',
        explanation:
          'VPL (body) and VPM (face) relay somatosensation; VL/VA relay cerebellar and pallidal output; LGN vision; MGN hearing; anterior and mediodorsal nuclei memory and limbic function; pulvinar attention; intralaminar nuclei arousal.',
        source: B7,
      },
      {
        term: 'Thalamic vascular syndromes',
        explanation:
          'Tuberothalamic (from PCom): abulia, amnesia, perseveration. Paramedian (P1 perforators; a single artery of Percheron can supply both sides): hypersomnolence, vertical gaze palsy, amnesia. Inferolateral (thalamogeniculate, P2): contralateral hemisensory loss, later central pain, hemiataxia. Posterior choroidal: field defects from LGN or pulvinar involvement.',
        source: U_POST,
      },
      {
        term: 'Deep hemorrhage signatures',
        explanation:
          'Putamen (commonest hypertensive site): contralateral hemiparesis and sensory loss, eyes deviated toward the lesion. Thalamus: dense hemisensory loss, eyes deviated down and in, vertical gaze palsy, small pupils, sometimes wrong-way eyes, hydrocephalus. Caudate: intraventricular blood, headache, confusion. Pons: coma, pinpoint pupils, quadriplegia.',
        source: H428,
      },
      {
        term: 'Internal capsule',
        explanation:
          'Posterior limb: corticospinal and thalamocortical sensory fibers; genu: corticobulbar; anterior limb: frontopontine and thalamic fibers. Supplied by lenticulostriate (MCA) and anterior choroidal arteries. Compact fibers mean a small lesion can cause dense, proportional face–arm–leg hemiparesis.',
        source: U_LACUNE,
      },
    ],
    explore: {
      pathways: ['basal-ganglia-loop', 'dcml', 'spinothalamic', 'trigeminothalamic', 'corticospinal', 'vertical-gaze'],
      presets: [
        'hemiballismus-stn', 'putaminal-hemorrhage', 'thalamic-hemorrhage', 'thalamic-pain-syndrome', 'paramedian-thalamic-bilateral',
        'lacune-pure-sensory', 'lacune-sensorimotor', 'lacune-pure-motor', 'acha-l',
      ],
    },
    readings: [
      r(M13, 'Classifying involuntary movements.', 30),
      r(H436, 'Tremor, chorea, dystonia and other movement disorders.', 35),
      r(U_PD, 'Motor and nonmotor features of Parkinson disease.', 30),
      r(U_CHOREA, 'Causes and localization of chorea and ballism.', 25),
      r(H428, 'Hypertensive hemorrhage by location.', 30),
      r(U_LACUNE, 'Lacunar syndromes and their sites.', 30),
      r(B16, 'Basal ganglia circuitry and clinical cases.', 60),
    ],
    pearls: [
      'Proportional face = arm = leg hemiparesis without cortical signs: posterior limb of the internal capsule or basis pontis.',
      'Sudden hypersomnolence with vertical gaze palsy and bilateral paramedian thalamic lesions: artery of Percheron infarction.',
      'Burning pain appearing weeks to months after a sensory stroke on the same side: central post-stroke (thalamic) pain.',
      'Acute hemichorea in a person with diabetes: check the glucose.',
      'Rest tremor that re-emerges after a delay when the arms are outstretched is parkinsonian.',
    ],
    pitfalls: [
      'Diagnosing Parkinson disease without excluding dopamine-blocking drugs, including antiemetics.',
      'Calling a thalamic aphasia or neglect “cortical” and missing a deep hemorrhage.',
      'Labeling bizarre hyperkinetic movements functional before excluding structural or metabolic causes.',
      'Expecting weakness from a pure basal ganglia lesion — weakness implies capsular involvement.',
    ],
    hours: 2.5,
    masteryCriteria:
      'Name the thalamic territory for 4 of 4 thalamic stroke vignettes, classify 8 of 10 movement disorder descriptions, and predict eye findings for putaminal vs thalamic hemorrhage in Lesion Lab.',
  },

  // ============================================================ m10
  {
    id: 'm10-cortex',
    title: 'Cerebral Cortex and Higher Functions',
    summary: 'Language, attention, praxis and perception: cortical signs that lateralize and localize.',
    prerequisites: ['m7-neuro-ophth', 'm9-basal-ganglia-thalamus'],
    objectives: [
      'Classify aphasia by fluency, comprehension, repetition and naming, and localize the classic syndromes.',
      'Recognize nondominant parietal syndromes (neglect, anosognosia, extinction, constructional and dressing apraxia) and dominant parietal syndromes (Gerstmann, ideomotor apraxia).',
      'Localize disconnection syndromes (alexia without agraphia, conduction aphasia, callosal apraxia).',
      'Identify frontal lobe syndromes and medial temporal or diencephalic amnesia.',
      'Distinguish ventral-stream (prosopagnosia, achromatopsia, object agnosia) from dorsal-stream (Balint) syndromes.',
      'Use cortical sensory signs and seizure semiology to localize cortical dysfunction.',
    ],
    keyConcepts: [
      {
        term: 'Language dominance',
        explanation:
          'Language is left-lateralized in the great majority of right-handers; left-handers are more often right-dominant or bilateral. Always record handedness before localizing aphasia.',
        source: M3,
      },
      {
        term: 'Aphasia triage',
        explanation:
          'Broca: nonfluent, agrammatic, comprehension relatively preserved, repetition impaired, often with right face/arm weakness. Wernicke: fluent with paraphasias, poor comprehension and repetition, often no hemiparesis. Conduction: fluent, good comprehension, poor repetition. Transcortical motor: nonfluent with preserved repetition. Transcortical sensory: fluent, poor comprehension, preserved repetition. Global: all impaired. Preserved repetition points outside the perisylvian region (watershed, SMA).',
        source: U_APHASIA,
      },
      {
        term: 'Neglect',
        explanation:
          'Usually from right inferior parietal/temporoparietal lesions (also right frontal, thalamic or striatal): left hemispatial neglect, extinction to double simultaneous stimulation and anosognosia. The right hemisphere attends to both hemispaces, so left lesions cause milder neglect.',
        source: H30,
      },
      {
        term: 'Gerstmann syndrome',
        explanation:
          'Dominant angular gyrus: agraphia, acalculia, finger agnosia and right–left disorientation, often with anomia or alexia.',
        source: H30,
      },
      {
        term: 'Alexia without agraphia',
        explanation:
          'Left occipital cortex plus splenium (left PCA): right homonymous hemianopia, and visual input from the intact right occipital lobe cannot reach left-hemisphere language areas. The patient writes but cannot read what was written.',
        source: H30,
      },
      {
        term: 'Apraxia',
        explanation:
          'Ideomotor apraxia (cannot pantomime tool use despite intact strength and comprehension) follows dominant parietal or premotor lesions; anterior callosal lesions cause left-hand apraxia; dressing and constructional apraxia follow nondominant parietal lesions.',
        source: H30,
      },
      {
        term: 'Visual association cortex',
        explanation:
          'Ventral occipitotemporal stream: prosopagnosia (right or bilateral fusiform), achromatopsia, object agnosia. Dorsal parieto-occipital stream, bilaterally (often watershed): Balint syndrome — simultanagnosia, optic ataxia, oculomotor apraxia.',
        source: H30,
      },
      {
        term: 'Frontal lobe syndromes',
        explanation:
          'Dorsolateral: executive dysfunction, perseveration. Orbitofrontal: disinhibition. Medial frontal/anterior cingulate: abulia to akinetic mutism. SMA: contralateral akinesia and, if dominant, transcortical motor aphasia. Destruction of a frontal eye field deviates the eyes toward the lesion.',
        source: H30,
      },
      {
        term: 'Amnesia',
        explanation:
          'Anterograde amnesia follows bilateral medial temporal (hippocampal) or diencephalic lesions (anterior or mediodorsal thalamus, mammillothalamic tract, fornix); unilateral left lesions mainly impair verbal memory.',
        source: M12,
      },
      {
        term: 'Cortical sensory loss',
        explanation:
          'Primary modalities are intact, but stereognosis, graphesthesia, two-point discrimination and localization are impaired, with tactile extinction — contralateral parietal cortex.',
        source: H25,
      },
      {
        term: 'Seizure semiology',
        explanation:
          'A Jacksonian march follows the motor homunculus; forced head and eye version is usually away from the seizure focus; postictal (Todd) paresis is contralateral to the focus.',
        source: H425,
      },
    ],
    explore: {
      pathways: ['language-network', 'visual', 'horizontal-gaze', 'corticospinal'],
      presets: [
        'broca', 'wernicke', 'conduction-aphasia', 'transcortical-motor', 'transcortical-sensory', 'gerstmann',
        'neglect-r-parietal', 'alexia-without-agraphia', 'balint', 'prosopagnosia', 'fef-l-destructive', 'precentral-seizure-r-hand', 'sma-l',
      ],
    },
    readings: [
      r(H30, 'Core reading for aphasia, neglect, agnosia and apraxia.', 45),
      r(U_APHASIA, 'Bedside aphasia classification.', 30),
      r(HV2, 'Video cases of focal cerebral disorders — watch before Cases.', 30),
      r(M12, 'Memory systems and amnesia.', 30),
      r(M31, 'What neuropsychological testing adds.', 25),
      r(B19, 'Higher-order cerebral function with clinical cases.', 75),
    ],
    pearls: [
      'Test repetition in every aphasic patient: preserved repetition points to the watershed and changes the vascular hypothesis.',
      'Wernicke aphasia without weakness is often mislabeled as delirium or psychosis — listen for paraphasias.',
      'Neglect may be the main sign of a large right MCA stroke: test line bisection, cancellation and double simultaneous stimulation.',
      'Sudden inability to read with a right field cut but preserved writing: left PCA infarction.',
      'A patient who cannot see but denies it, with normal pupils and fundi, has bilateral occipital damage (Anton syndrome).',
    ],
    pitfalls: [
      'Labeling a fluent aphasia as “confusion” or encephalopathy.',
      'Testing only spontaneous speech and naming, missing comprehension of complex syntax.',
      'Assuming left-handers are right-hemisphere dominant.',
      'Mistaking simultanagnosia or neglect for primary visual loss.',
    ],
    hours: 3.5,
    masteryCriteria:
      'Classify ≥8 of 10 aphasia vignettes by fluency, comprehension and repetition with correct localization, and identify the lesion for each cortical preset in Lesion Lab from its deficit list.',
  },

  // ============================================================ m11
  {
    id: 'm11-vascular',
    title: 'Vascular Territories and Stroke Syndromes',
    summary: 'Map the deficit to the artery: MCA divisions, ACA, PCA, anterior choroidal, lacunes, watershed and the basilar.',
    prerequisites: ['m5-brainstem', 'm9-basal-ganglia-thalamus', 'm10-cortex'],
    objectives: [
      'Predict the deficits of MCA stem, superior and inferior division, ACA, PCA, anterior choroidal and top-of-basilar occlusions on either side.',
      'Distinguish cortical (large-vessel or embolic) from lacunar (small-vessel) syndromes by the presence of cortical signs.',
      'Recognize the five classic lacunar syndromes and their usual sites.',
      'Identify watershed and venous infarct patterns.',
      'Recognize posterior circulation stroke presentations, including isolated vertigo.',
      'Infer stroke mechanism from the territory pattern and tempo.',
    ],
    keyConcepts: [
      {
        term: 'MCA stem',
        explanation:
          'Contralateral face and arm more than leg weakness and sensory loss, homonymous hemianopia, gaze deviation toward the lesion, plus global aphasia (dominant) or neglect and anosognosia (nondominant). Lenticulostriate involvement adds dense capsular weakness.',
        source: H427,
      },
      {
        term: 'MCA divisions',
        explanation:
          'Superior division: contralateral face/arm weakness and sensory loss with Broca aphasia (dominant) or neglect (nondominant). Inferior division: Wernicke aphasia (dominant) or confusional state and neglect (nondominant), with superior quadrantanopia or hemianopia and little weakness.',
        source: H427,
      },
      {
        term: 'Anterior cerebral artery',
        explanation:
          'Contralateral leg more than arm weakness and sensory loss with the face spared, abulia, urinary incontinence, grasp reflex, transcortical motor aphasia (dominant), and callosal apraxia or alien hand.',
        source: H427,
      },
      {
        term: 'Posterior cerebral artery',
        explanation:
          'Contralateral homonymous hemianopia, often macular sparing; dominant side adds alexia without agraphia, anomia and memory impairment; bilateral infarction causes cortical blindness and amnesia. Proximal (P1) involvement adds thalamic and midbrain signs.',
        source: H427,
      },
      {
        term: 'Anterior choroidal artery',
        explanation:
          'Contralateral hemiparesis, hemisensory loss and homonymous hemianopia (posterior limb of the internal capsule, optic tract/LGN) without cortical signs.',
        source: H427,
      },
      {
        term: 'Lacunar syndromes',
        explanation:
          'Pure motor hemiparesis (commonest: internal capsule, basis pontis, corona radiata), pure sensory stroke (thalamus), sensorimotor stroke (thalamocapsular), ataxic hemiparesis (pons, internal capsule) and dysarthria–clumsy hand (pons, genu). Lacunar syndromes lack aphasia, agnosia, neglect, apraxia and hemianopia.',
        source: U_LACUNE,
      },
      {
        term: 'Cortical vs subcortical signs',
        explanation:
          'Aphasia, neglect, hemianopia, gaze deviation, cortical sensory loss, seizures and disproportionate face/arm vs leg weakness point to cortex and large-vessel or embolic disease; proportional face–arm–leg weakness without cortical signs points to capsule or pons.',
        source: U_SUBTYPES,
      },
      {
        term: 'Watershed infarction',
        explanation:
          'ACA–MCA border zone: proximal arm and hip weakness (bilaterally: “man in a barrel”) and transcortical aphasia. MCA–PCA border zone: parieto-occipital syndromes (transcortical sensory aphasia, Balint features). Internal border-zone infarcts in the corona radiata suggest carotid disease with hypoperfusion.',
        source: M36,
      },
      {
        term: 'Posterior circulation',
        explanation:
          'Vertigo, diplopia, dysarthria, dysphagia, ataxia, crossed or bilateral signs, field defects and decreased consciousness. Isolated acute vertigo can be a cerebellar stroke; basilar occlusion may fluctuate.',
        source: U_POST,
      },
      {
        term: 'Top of the basilar',
        explanation:
          'Usually embolic: midbrain and thalamic ischemia (vertical gaze and pupillary abnormalities, somnolence, hallucinations, amnesia) with bilateral PCA territory infarction (field defects, cortical blindness).',
        source: U_POST,
      },
      {
        term: 'Venous infarction',
        explanation:
          'Does not respect arterial territories, is often hemorrhagic and bilateral (parasagittal with superior sagittal sinus thrombosis; thalami with deep venous thrombosis), and presents with headache, seizures and papilledema over a subacute course.',
        source: M41,
      },
      {
        term: 'Tempo and mechanism',
        explanation:
          'Embolism: abrupt, maximal at onset, cortical or branch territory, sometimes several territories. Large-artery atherosclerosis: may stutter or follow TIAs in the same territory. Lacunes: may fluctuate (capsular warning syndrome). Hemorrhage: progression over minutes to hours, often with headache, vomiting and falling consciousness.',
        source: H426,
      },
    ],
    explore: {
      pathways: ['corticospinal', 'language-network', 'visual', 'horizontal-gaze', 'dcml'],
      presets: [
        'mca-stem-l', 'mca-stem-r', 'mca-sup-l', 'mca-sup-r', 'mca-inf-l', 'mca-inf-r', 'aca-l', 'aca-r',
        'pca-l', 'pca-r', 'pca-bilateral', 'acha-l', 'lacune-pure-motor', 'lacune-pure-sensory', 'lacune-ataxic-hemiparesis',
        'lacune-dysarthria-clumsy-hand', 'lacune-sensorimotor', 'top-of-basilar', 'wallenberg-l', 'locked-in', 'anterior-cord-asa-t6',
      ],
    },
    readings: [
      r(H427, 'Core reading: clinical syndromes of each arterial territory.', 50),
      r(H426, 'Approach to cerebrovascular disease and stroke tempo.', 30),
      r(U_SUBTYPES, 'Clinical clues to stroke subtype.', 30),
      r(U_LACUNE, 'Lacunar syndromes.', 25),
      r(U_POST, 'Posterior circulation syndromes (review from m5).', 30),
      r(M36, 'Ischemic stroke syndromes and mechanisms.', 35),
      r(M16, 'First-hour assessment of acute stroke.', 25),
      r(B10, 'Arterial territories with imaging-based cases.', 75),
    ],
    pearls: [
      'Gaze deviation toward the lesion with hemiparesis and aphasia or neglect suggests large-vessel occlusion — activate the thrombectomy pathway.',
      'Leg-predominant weakness with abulia or incontinence points to the ACA.',
      'Hemianopia with hemisensory loss but no weakness suggests PCA infarction including the thalamus.',
      'Repeated stereotyped episodes of pure motor weakness over hours (capsular warning syndrome) can herald a lacunar infarct.',
      'Infarcts in several vascular territories suggest cardioembolism, aortic arch disease, vasculitis or a hypercoagulable state.',
      'Isolated vertigo or isolated dysarthria can be stroke; absence of hemiparesis does not exclude it.',
    ],
    pitfalls: [
      'Calling a Wernicke aphasia “confusion” and missing an inferior-division MCA stroke.',
      'Assuming a lacunar syndrome always means small-vessel disease — a minority have embolic or large-artery causes.',
      'Ignoring the posterior circulation in dizzy patients with vascular risk factors.',
      'Missing venous sinus thrombosis because the infarct “doesn’t fit a territory”.',
      'Treating fluctuating basilar symptoms as benign TIAs without vessel imaging.',
    ],
    hours: 4,
    masteryCriteria:
      'Name the vessel (and side and dominance effects) for ≥90% of vascular presets in Lesion Lab, and separate cortical from lacunar syndromes in all difficulty-2/3 stroke Cases.',
  },

  // ============================================================ m12
  {
    id: 'm12-coma-herniation',
    title: 'Coma, Herniation and the Unresponsive Patient',
    summary: 'Pupils, eye movements, motor responses and breathing localize depressed consciousness.',
    prerequisites: ['m5-brainstem', 'm7-neuro-ophth', 'm11-vascular'],
    objectives: [
      'Explain the anatomical substrate of consciousness and which lesions cause coma.',
      'Perform and interpret a structured coma examination: responsiveness, pupils, oculocephalic and oculovestibular reflexes, corneal, cough and gag, motor responses and breathing pattern.',
      'Distinguish structural from toxic-metabolic coma.',
      'Recognize uncal, central, subfalcine, tonsillar and upward herniation and false-localizing signs.',
      'Differentiate coma from locked-in syndrome, akinetic mutism and psychogenic unresponsiveness.',
      'Describe the rostrocaudal sequence of deterioration and the time-critical interventions.',
    ],
    keyConcepts: [
      {
        term: 'Substrate of consciousness',
        explanation:
          'Coma requires dysfunction of the ascending arousal system (upper pontine and midbrain tegmentum and its thalamic relays) or of both cerebral hemispheres. A unilateral hemispheric lesion causes coma only through mass effect, herniation or seizures.',
        source: H28,
      },
      {
        term: 'Pupils in coma',
        explanation:
          'Toxic-metabolic coma usually preserves the light reflex. Unilateral dilated unreactive pupil: third nerve compression (uncal herniation, aneurysm). Midposition fixed pupils: midbrain. Pinpoint reactive pupils: pontine lesion or opioids. Small reactive pupils: diencephalic or metabolic. Exceptions include anoxia, hypothermia and some drugs.',
        source: H28,
      },
      {
        term: 'Ocular reflexes',
        explanation:
          'Full conjugate oculocephalic responses and tonic deviation toward the ear irrigated with cold water indicate an intact pontomesencephalic tegmentum. If the patient is actually awake (e.g. psychogenic unresponsiveness), cold water instead triggers nystagmus beating toward the opposite ear. Dysconjugate responses localize to the brainstem.',
        source: U_COMA,
      },
      {
        term: 'Motor responses',
        explanation:
          'Localization and withdrawal imply higher function. Flexor (decorticate) posturing classically reflects lesions above the midbrain; extensor (decerebrate) posturing reflects midbrain–upper pontine involvement or severe metabolic depression. Posturing is useful for trends but imprecise for localization.',
        source: H28,
      },
      {
        term: 'Breathing patterns',
        explanation:
          'Cheyne–Stokes respiration: bilateral hemispheric or diencephalic dysfunction, or metabolic and cardiac causes. Apneustic breathing: pons. Ataxic breathing: medulla, often preterminal.',
        source: M19,
      },
      {
        term: 'Uncal herniation',
        explanation:
          'The medial temporal lobe compresses the ipsilateral third nerve (dilated pupil first) and the midbrain, with contralateral hemiparesis. Compression of the opposite cerebral peduncle against the tentorium (Kernohan notch) produces a false-localizing ipsilateral hemiparesis; PCA compression can infarct the occipital lobe.',
        source: M19,
      },
      {
        term: 'Other herniation syndromes',
        explanation:
          'Central (bilateral downward): drowsiness and small reactive pupils progressing to midposition fixed pupils and posturing with rostrocaudal loss of brainstem reflexes. Subfalcine: ACA compression and leg weakness. Tonsillar: medullary compression and respiratory arrest. Upward: posterior fossa mass.',
        source: M19,
      },
      {
        term: 'Locked-in vs coma',
        explanation:
          'Ventral pontine lesions spare the tegmentum: the patient is awake, quadriplegic and anarthric, and communicates by vertical eye movements and blinking. Test voluntary vertical gaze in every unresponsive patient.',
        source: U_POST,
      },
      {
        term: 'Toxic-metabolic clues',
        explanation:
          'Fluctuating level, symmetric findings, preserved pupillary reflexes, asterixis, multifocal myoclonus and tremor; check glucose immediately.',
        source: U_COMA,
      },
    ],
    explore: {
      pathways: ['pupillary-light', 'cn3', 'horizontal-gaze', 'vestibular', 'sympathetic-oculo', 'corticospinal'],
      presets: ['cn3-compressive-l', 'locked-in', 'top-of-basilar', 'paramedian-thalamic-bilateral', 'thalamic-hemorrhage', 'putaminal-hemorrhage', 'parinaud', 'mca-stem-r'],
    },
    readings: [
      r(M19, 'Coma examination and herniation syndromes.', 40),
      r(H28, 'Anatomy of coma and bedside localization.', 35),
      r(U_COMA, 'Structured approach to stupor and coma, including psychogenic unresponsiveness.', 35),
      r(HV4, 'Video demonstration of the coma exam.', 20),
      r(M111, 'Brain edema and raised intracranial pressure.', 30),
      r(M20, 'Brain death determination (after mastering the coma exam).', 25),
      r(B5, 'Herniation syndromes in anatomical context.', 45),
    ],
    pearls: [
      'In every coma: check glucose, give thiamine, and consider naloxone before the detailed exam.',
      'A unilateral dilated pupil in a drowsy patient with a hemispheric mass is a neurosurgical emergency.',
      'Pinpoint pupils, coma and quadriplegia: pontine hemorrhage vs opioid overdose — check reactivity with magnification and give naloxone.',
      'Preserved pupillary reflexes with absent eye movements and depressed respiration suggest drug intoxication.',
      'Ask any unresponsive patient to look up and down — locked-in patients can.',
    ],
    pitfalls: [
      'Treating posturing as a precise localizer.',
      'Attributing coma to a small unilateral cortical lesion without seeking herniation, nonconvulsive status (EEG) or a second process.',
      'Testing oculocephalic reflexes before cervical spine injury is excluded.',
      'Lateralizing the mass by the hemiparesis alone when a Kernohan notch makes it ipsilateral; the pupil and imaging are more reliable.',
    ],
    hours: 2.5,
    masteryCriteria:
      'Given coma vignettes, localize the level (bihemispheric/diencephalic, midbrain, pons, medulla) and identify the herniation type in ≥8 of 10, and list the immediate actions without prompts.',
  },

  // ============================================================ m13
  {
    id: 'm13-integration',
    title: 'Integration: Mixed Cases and Pattern Fluency',
    summary: 'Interleaved, timed localization across every level — the skill you actually use on call.',
    prerequisites: [
      'm0-principles', 'm1-muscle-nmj', 'm2-nerve-plexus', 'm3-roots', 'm4-spinal-cord', 'm5-brainstem', 'm6-cranial-nerves',
      'm7-neuro-ophth', 'm8-cerebellum', 'm9-basal-ganglia-thalamus', 'm10-cortex', 'm11-vascular', 'm12-coma-herniation',
    ],
    objectives: [
      'Localize mixed-level cases in a structured sequence within 3 minutes each, stating level, side, precise site and etiologic category.',
      'Recognize multifocal and combined-system patterns (MS, NMOSD, mononeuritis multiplex, B12 or copper deficiency, ALS, leptomeningeal disease).',
      'Identify false-localizing signs and common mimics (postictal paresis, hypoglycemia, migraine aura, functional disorder).',
      'Choose the imaging target and modality that follow from the localization.',
      'Produce confidence ratings that match accuracy across mixed cases.',
      'Generate a ranked differential that always includes a can’t-miss diagnosis.',
    ],
    keyConcepts: [
      {
        term: 'Structured localization sequence',
        explanation:
          'Neurological? → motor unit vs CNS (UMN/LMN, sensory pattern) → level → side → one lesion, multifocal or diffuse → temporal profile and context → can’t-miss diagnosis. When the exam does not fit, return to the history.',
        source: M3,
      },
      {
        term: 'Combined-system patterns',
        explanation:
          'UMN plus LMN without sensory loss: ALS. Dorsal columns plus corticospinal tracts plus neuropathy: B12 or copper deficiency, nitrous oxide. Optic nerve plus spinal cord: MS, NMOSD, B12 deficiency, syphilis. Cranial nerves plus roots: leptomeningeal disease, sarcoidosis, Lyme disease.',
        source: H422,
      },
      {
        term: 'Dissemination in space and time',
        explanation:
          'Relapsing deficits at separate CNS sites (optic nerve, brainstem, cord, periventricular white matter) suggest MS; severe optic neuritis, longitudinally extensive myelitis or area postrema syndrome (intractable hiccups, nausea, vomiting) suggest NMOSD.',
        source: H445,
      },
      {
        term: 'False-localizing signs',
        explanation:
          'Sixth nerve palsy from altered intracranial pressure; Kernohan notch hemiparesis ipsilateral to a mass; sensory levels far below a cervical lesion.',
        source: U_CN6,
      },
      {
        term: 'Stroke mimics',
        explanation:
          'Hypoglycemia, postictal paresis, migraine aura (positive, spreading symptoms), mass lesions and subdural hematoma, functional disorder, and infection or metabolic stress unmasking an old deficit.',
        source: M16,
      },
      {
        term: 'Functional neurological disorder',
        explanation:
          'Diagnosed by positive signs — e.g., Hoover sign (involuntary hip extension of the “weak” leg when the other leg flexes against resistance), give-way weakness, tremor entrainment — not by the absence of findings. It may coexist with structural disease, so interpret signs cautiously in dyspraxic or bilaterally weak patients.',
        source: M4,
      },
      {
        term: 'Imaging follows localization',
        explanation:
          'Image the level that explains every finding (brisk arms and legs: cervical cord or brain, not the lumbar spine). Choose the modality by the question: DWI for acute ischemia, contrast MRI for inflammation or tumor, CTA/MRA for dissection or aneurysm.',
        source: H423,
      },
      {
        term: 'Reasoning errors',
        explanation:
          'Knowledge gaps and cognitive biases (anchoring, premature closure, diagnostic momentum carried in records) drive misdiagnosis. Experienced clinicians compare patients with illness scripts and their own “error scripts”.',
        source: M3,
      },
    ],
    explore: {
      pathways: ['corticospinal', 'dcml', 'spinothalamic', 'visual', 'horizontal-gaze', 'cerebellar-output', 'basal-ganglia-loop', 'language-network'],
      presets: [
        'gbs-aidp', 'myasthenia-gravis', 'scd-b12', 'als', 'root-l5-l', 'peroneal-fibular-head-l', 'brown-sequard-t8-l',
        'wallenberg-l', 'ino-bilateral', 'cn3-compressive-l', 'cavernous-sinus-l', 'optic-tract-l', 'pica-cerebellar-l',
        'thalamic-hemorrhage', 'mca-inf-l', 'aca-r', 'lacune-pure-motor', 'top-of-basilar',
      ],
    },
    readings: [
      r(M3, 'Re-read the reasoning section now that you have the anatomy.', 30),
      r(H422, 'Re-read the localization approach as a synthesis.', 25),
      r(U_WEAK_ED, 'Acute weakness across all levels of the neuraxis — a superb integration exercise.', 35),
      r(U_DIZZY, 'Dizziness as a cross-level problem.', 30),
      r(H444, 'MS as the archetype of multifocal disease.', 35),
      r(HV7, 'Video atlas of the detailed exam — watch for signs you still find hard.', 30),
      r(M4, 'Functional signs and the exam as a whole.', 30),
    ],
    pearls: [
      'When stuck, list each finding with every structure that could produce it; the overlap is your lesion.',
      'If two findings cannot coexist in one lesion, say so and look for a multifocal process.',
      'Write a one-line problem representation with semantic qualifiers: acute vs chronic, unilateral vs bilateral, proximal vs distal, UMN vs LMN.',
      'Before committing, ask: what can’t I afford to miss here?',
      'Rate confidence before every answer — your confident errors are your highest-yield study material.',
    ],
    pitfalls: [
      'Premature closure after the first plausible localization.',
      'Anchoring on a prior label (“known MS”) for a new deficit.',
      'Ignoring pertinent negatives that refute the leading localization.',
      'Practising only blocked, single-module cases, which inflates performance.',
    ],
    hours: 5,
    masteryCriteria:
      'On a 20-case mixed set at difficulty 3, localize ≥85% correctly (level, side, site) within 3 minutes per case, with calibration within ±10 points and no high-confidence errors on can’t-miss diagnoses.',
  },
];

// ---------------------------------------------------------------- study plan

/**
 * 12 weeks × ~5 h. Sequence: motor unit → roots → cord → brainstem → cranial nerves → visual/ocular motor →
 * cerebellum and deep nuclei → cortex → vascular synthesis → coma → integration. Each level reuses the tracts
 * and rules learned at the level below (the cord teaches the long tracts the brainstem needs; vascular syndromes
 * only make sense once cortex, deep nuclei and brainstem are known). Review runs daily throughout; interleaved
 * mixed cases start in week 4 and grow each week.
 */
export const studyPlan: StudyPlanWeek[] = [
  {
    week: 1,
    focus: 'Foundations and the motor unit — UMN vs LMN, the four questions and the end of the motor pathway, before any CNS anatomy',
    modules: ['m0-principles', 'm1-muscle-nmj'],
    tasks: [
      'Read the roadmap intro and the m0 key concepts; then Merritt Ch 3 (localization and tempo) — 45 min.',
      'Pathways: run corticospinal, dcml and spinothalamic in the 3D Atlas; say aloud where each crosses before the animation shows it — 30 min.',
      'Lesion Lab (predict-then-reveal): myasthenia-gravis, lambert-eaton, myopathy-proximal, als, gbs-aidp — commit to every deficit before revealing — 40 min.',
      'Cases: 6 difficulty-1 worked examples from m0–m1; self-explain each step before reading its feedback — 60 min.',
      'Review: start daily flashcards, 10–15 min/day on 5 days (new m0–m1 cards) — 60 min total.',
      'Rate confidence on every answer and start a “sure but wrong” list — 5 min/day.',
      'Read UpToDate “Clinical manifestations of myasthenia gravis” — 30 min.',
    ],
  },
  {
    week: 2,
    focus: 'Peripheral nerves and plexuses — bracketing the site by spared muscles',
    modules: ['m2-nerve-plexus'],
    tasks: [
      'Read UpToDate upper- and lower-extremity nerve syndromes (skim; keep as reference) — 60 min.',
      '3D Atlas: follow the median, ulnar, radial and fibular nerves and note where each branch leaves — 30 min.',
      'Lesion Lab: all arm-nerve and plexus presets (median-carpal-tunnel-l, ulnar-elbow-l, radial-spiral-groove-l, upper-trunk-l, lower-trunk-l, posterior-cord-plexus-l) — predict, then reveal — 45 min.',
      'Cases: 4 difficulty-1 and 4 difficulty-2 peripheral cases — 60 min.',
      'Spaced review: re-predict the week-1 presets in Lesion Lab without notes (1-week interval) — 15 min.',
      'Review: daily flashcards (new m2 + due m0–m1) — 60 min total.',
      'On the wards: test APB, FDI and EIP on one patient with hand symptoms — 10 min.',
    ],
  },
  {
    week: 3,
    focus: 'Roots and the cauda equina — closing the peripheral loop',
    modules: ['m3-roots', 'm2-nerve-plexus'],
    tasks: [
      'Read UpToDate cervical and lumbosacral radiculopathy topics — 60 min.',
      'Lesion Lab: root-c5-l to root-s1-l, then compare look-alikes side by side (root-l5-l vs peroneal-fibular-head-l vs sciatic-l; root-c8-l vs ulnar-elbow-l vs lower-trunk-l) — 50 min.',
      'Lesion Lab: conus-medullaris vs cauda-equina; list three discriminating features before revealing — 15 min.',
      'Cases: 6 difficulty-2 cases mixing nerve, plexus and root — 60 min.',
      'Review: daily flashcards; build the root map (myotome, reflex, dermatome) as cards if not already present — 60 min total.',
      'Calibration check: open the calibration chart and note where you are over-confident — 10 min.',
    ],
  },
  {
    week: 4,
    focus: 'Spinal cord — tracts, levels and sphincters; interleaved mixed cases begin',
    modules: ['m4-spinal-cord'],
    tasks: [
      'Read UpToDate “Anatomy and localization of spinal cord disorders” and Harrison Ch 442 (intramedullary vs extramedullary) — 70 min.',
      'Pathways: animate corticospinal, dcml, spinothalamic and sympathetic-oculo on a cord cross-section; draw the section from memory afterwards — 30 min.',
      'Lesion Lab: every cord preset; for each, predict motor, both sensory modalities, reflexes and bladder before revealing — 50 min.',
      'Cases (Mixed mode): 6 interleaved cases drawn from m1–m4 — 50 min.',
      'Spaced review: re-predict week-1 and week-2 presets (3- and 2-week intervals) — 20 min.',
      'Review: daily flashcards — 60 min total.',
    ],
  },
  {
    week: 5,
    focus: 'Brainstem — rule of 4, crossed syndromes and gaze',
    modules: ['m5-brainstem'],
    tasks: [
      'Read the Gates rule-of-4 paper, then UpToDate “Posterior circulation cerebrovascular syndromes” — 75 min.',
      '3D Atlas: slice the brainstem at midbrain, pons and medulla; label the four M and four S structures at each level — 30 min.',
      'Lesion Lab: weber, benedikt, claude, millard-gubler, foville, locked-in, wallenberg-l, medial-medullary-l, lateral-pons-aica — predict each full syndrome — 50 min.',
      'Eye movements: ino-l, one-and-a-half-l and vi-nucleus-l — predict gaze in each direction before playing — 20 min.',
      'Cases (Mixed mode): 4 brainstem + 3 earlier-module cases — 50 min.',
      'Review: daily flashcards — 60 min total.',
    ],
  },
  {
    week: 6,
    focus: 'Cranial nerves along their course; cumulative review of weeks 1–5',
    modules: ['m6-cranial-nerves', 'm5-brainstem'],
    tasks: [
      'Read UpToDate third, fourth and sixth nerve palsy topics and Harrison Ch 441 Table 441-2 — 75 min.',
      'Pathways: trace cn3, cn4, cn6, facial-motor and cn9-10 from nucleus to target; name the neighbors in the cavernous sinus and jugular foramen — 30 min.',
      'Lesion Lab: cn3-compressive-l vs cn3-microvascular-l vs cn3-nucleus; cavernous-sinus-l vs orbital-apex-l; cpa-tumor-l; jugular-foramen-l — 40 min.',
      'Library: read the syndrome notes for every brainstem and cranial nerve preset you missed in Lesion Lab — 30 min.',
      'Cases (Mixed mode): 8 cases from m1–m6 at difficulty 2–3 — 60 min.',
      'Review: daily flashcards; work through high-confidence errors first — 60 min total.',
    ],
  },
  {
    week: 7,
    focus: 'Neuro-ophthalmology — fields, pupils, Horner and gaze',
    modules: ['m7-neuro-ophth'],
    tasks: [
      'Read Merritt Ch 10 and UpToDate “Approach to the patient with anisocoria” — 60 min.',
      'Visual fields: localize 20 random field defects; for each, state pre-chiasmal, chiasmal or retrochiasmal and congruity first — 40 min.',
      'Pathways: visual, pupillary-light and sympathetic-oculo; then Lesion Lab horner-central-l vs horner-preganglionic-l vs horner-postganglionic-l — 30 min.',
      'Eye movements: horizontal-gaze and vertical-gaze circuits; predict gaze deviation for fef-l-destructive, parinaud and pontine presets — 30 min.',
      'Cases (Mixed mode): 4 neuro-ophthalmology + 4 earlier-module cases — 60 min.',
      'Spaced review: re-predict the cord presets from week 4 (3-week interval) — 15 min.',
      'Review: daily flashcards — 60 min total.',
    ],
  },
  {
    week: 8,
    focus: 'Cerebellum, basal ganglia and thalamus — coordination, movement and the deep relay',
    modules: ['m8-cerebellum', 'm9-basal-ganglia-thalamus'],
    tasks: [
      'Read UpToDate “Overview of cerebellar ataxia in adults” and “Evaluation of the patient with vertigo” (HINTS) — 50 min.',
      'Pathways: spinocerebellar, cerebellar-output and basal-ganglia-loop; explain why cerebellar signs are ipsilateral — 25 min.',
      'Lesion Lab: cerebellar-hemisphere-l vs cerebellar-vermis; sca-l vs pica-cerebellar-l vs lateral-pons-aica; thalamic-hemorrhage vs putaminal-hemorrhage; paramedian-thalamic-bilateral; hemiballismus-stn — 50 min.',
      'Cases (Mixed mode): 8 cases including acute vertigo and movement disorders — 60 min.',
      'Spaced review: re-predict week-1 presets (7-week interval) and week-5 brainstem presets (3-week interval) — 20 min.',
      'Review: daily flashcards — 60 min total.',
    ],
  },
  {
    week: 9,
    focus: 'Cortex — language, attention, praxis and perception',
    modules: ['m10-cortex'],
    tasks: [
      'Read Harrison Ch 30 and UpToDate “Approach to the patient with aphasia”; watch Harrison video chapter V2 — 75 min.',
      'Pathways: language-network; locate Broca, Wernicke, arcuate fasciculus and angular gyrus in the 3D Atlas — 20 min.',
      'Lesion Lab: all aphasia presets — predict fluency, comprehension and repetition before revealing; then gerstmann, neglect-r-parietal, alexia-without-agraphia, balint, prosopagnosia — 45 min.',
      'Cases (Mixed mode): 4 cortical + 4 earlier-module cases — 60 min.',
      'On the wards: perform a full aphasia screen (fluency, comprehension, repetition, naming, reading, writing) on one patient — 15 min.',
      'Review: daily flashcards — 60 min total.',
    ],
  },
  {
    week: 10,
    focus: 'Vascular territories — synthesizing cortex, deep structures and brainstem by artery',
    modules: ['m11-vascular'],
    tasks: [
      'Read Harrison Ch 427 (stroke syndromes by territory) and UpToDate “Lacunar infarcts” — 75 min.',
      '3D Atlas: overlay arterial territories on the brain and identify what each MCA division, ACA, PCA and the anterior choroidal artery supply — 25 min.',
      'Lesion Lab: left vs right versions of mca-stem, mca-sup, mca-inf, aca and pca; then the five lacunes — say the side-specific cortical sign before revealing — 50 min.',
      'Cases (Mixed mode): 8 cases, half vascular, half from earlier modules — 60 min.',
      'Spaced review: re-predict week-6 cranial nerve and week-7 field presets — 20 min.',
      'Review: daily flashcards — 60 min total.',
    ],
  },
  {
    week: 11,
    focus: 'Coma and herniation; begin full integration',
    modules: ['m12-coma-herniation', 'm13-integration'],
    tasks: [
      'Read Merritt Ch 19 and watch Harrison video chapter V4 (coma exam) — 60 min.',
      'Pathways: pupillary-light, cn3 and vestibular; predict pupils and oculocephalic responses at each herniation stage — 25 min.',
      'Lesion Lab: cn3-compressive-l, locked-in, top-of-basilar, paramedian-thalamic-bilateral — predict the coma exam — 30 min.',
      'Cases (Mixed mode): 10 difficulty-3 cases across all modules, timed at 3 minutes each — 75 min.',
      'Review: daily flashcards; clear the high-confidence-error queue — 60 min total.',
      'Calibration: compare this week’s chart with week 3; list your two least-calibrated modules — 10 min.',
    ],
  },
  {
    week: 12,
    focus: 'Integration and maintenance — mixed assessment, weak-area repair, long-term plan',
    modules: ['m13-integration'],
    tasks: [
      'Final mixed assessment: 20 difficulty-3 Cases across all modules, timed, with confidence ratings — 75 min.',
      'Targeted repair: 30 min each on your two weakest modules (Lesion Lab predictions plus Library notes) — 60 min.',
      'Spaced review: re-predict a random set of 20 presets from all modules without notes (cumulative retrieval) — 30 min.',
      'Read UpToDate “Evaluation of the adult with acute weakness in the emergency department” as a synthesis — 35 min.',
      'Review: daily flashcards — 60 min total.',
      'Maintenance plan: keep Review at 10 min/day and do 5 mixed Cases weekly; re-check the calibration chart monthly — 10 min.',
    ],
  },
];

// ---------------------------------------------------------------- intro

export const roadmapIntro =
  'Localization answers four questions in order. Is it neurological? Where — at which level of the neuraxis: muscle, NMJ, nerve, plexus, root, cord, brainstem, cerebellum, deep nuclei or cortex? Which side? What — the etiology, inferred mainly from the temporal profile (sudden: vascular; hours to days: inflammatory, infectious, toxic; months: neoplastic; years: degenerative) and the context. The roadmap climbs the neuraxis from the motor unit to the cortex, because each level reuses the tracts and rules of the one below; it then ties everything together through vascular territories, coma and mixed cases. In each module, read the key concepts, explore the pathways in 3D, predict deficits in Lesion Lab before revealing them, work Cases from worked examples to independent, and let Review schedule your flashcards. Rate your confidence on every answer, and move on only when you meet the mastery criterion.';
