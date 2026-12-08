/**
 * NeuroLoc - clinical localization cases.
 *
 * 45 cases covering modules m1-m13. Each case walks the learner through the classic
 * localization order: (1) system / UMN vs LMN / pattern, (2) level of the neuraxis,
 * (3) side, (4) precise site, (5) vessel or etiology. Option feedback explains the
 * anatomy -> deficit mechanism; findingMap is the core finding -> structure -> why table.
 *
 * Facts paraphrased from the locally available licensed texts (Merritt's Neurology 14e,
 * Harrison's 21e, UpToDate topics); never copied verbatim.
 */
import type { ClinicalCase, SourceRef } from './types';

// ------------------------------------------------------------------ source helpers
const mer = (ch: number, title: string, detail?: string): SourceRef =>
  detail ? { book: 'Merritt14', where: `Ch ${ch} - ${title}`, detail } : { book: 'Merritt14', where: `Ch ${ch} - ${title}` };
const har = (ch: number, title: string, detail?: string): SourceRef =>
  detail ? { book: 'Harrison21', where: `Ch ${ch} - ${title}`, detail } : { book: 'Harrison21', where: `Ch ${ch} - ${title}` };
const utd = (topic: string, detail?: string): SourceRef =>
  detail ? { book: 'UpToDate', where: topic, detail } : { book: 'UpToDate', where: topic };

const M_LOC = mer(3, 'Neurologic History Taking, Localization, and Differential Diagnosis');
const M_EXAM = mer(4, 'The Neurologic Examination');
const M_VIS = mer(10, 'Visual Disturbances');
const M_CORD = mer(17, 'Acute Spinal Cord Syndromes');
const M_COMA = mer(19, 'Stupor and Coma');
const M_STROKE = mer(36, 'Acute Ischemic Stroke');
const M_TBI = mer(47, 'Traumatic Brain Injury');
const M_SCI = mer(48, 'Traumatic Spinal Cord Injury');
const M_MS = mer(71, 'Multiple Sclerosis and Related CNS Neuroimmune Diseases');
const M_CHOREA = mer(84, 'Choreas');
const M_ALS = mer(88, 'Amyotrophic Lateral Sclerosis and Motor Neuron Diseases');
const M_CN = mer(89, "Bell's Palsy and Cranial Neuropathies");
const M_MONO = mer(90, 'Mononeuropathies and Compression Neuropathies');
const M_NMJ = mer(93, 'Myasthenia Gravis and Other Disorders of the Neuromuscular Junction');
const M_MYO = mer(94, 'Inflammatory and Autoimmune Myopathies');
const M_PIT = mer(104, 'Tumors of the Pituitary Gland');
const M_PINEAL = mer(105, 'Pineal Region Tumors');
const M_SKULLBASE = mer(106, 'Acoustic Neuroma and Other Skull Base Tumors');
const M_DISK = mer(113, 'Intervertebral Disk Disease and Radiculopathy');
const M_MYELO = mer(115, 'Acquired and Hereditary Myelopathies');
const M_VIT = mer(128, 'Malnutrition, Malabsorption, and Vitamin Deficiencies');
const M_SOMATIC = mer(156, 'Somatic Symptom Disorders');

const H_WEAK = har(24, 'Neurologic Causes of Weakness and Paralysis');
const H_COMA = har(28, 'Coma');
const H_APHASIA = har(30, 'Aphasia, Memory Loss, and Other Cognitive Disorders');
const H_EYE = har(32, 'Disorders of the Eye');
const H_CVD = har(426, 'Introduction to Cerebrovascular Diseases');
const H_ALS = har(437, 'Amyotrophic Lateral Sclerosis and Other Motor Neuron Diseases');
const H_CN = har(441, "Trigeminal Neuralgia, Bell's Palsy, and Other Cranial Nerve Disorders");
const H_CORD = har(442, 'Diseases of the Spinal Cord');
const H_GBS = har(447, 'Guillain-Barre Syndrome and Other Immune-Mediated Neuropathies');
const H_MG = har(448, 'Myasthenia Gravis and Other Diseases of the Neuromuscular Junction');
const H_MUSCLE = har(449, 'Muscular Dystrophies and Other Muscle Diseases');

const U_POST = utd('Posterior circulation cerebrovascular syndromes');
const U_LACUNE = utd('Lacunar infarcts');
const U_CORD_ANAT = utd('Anatomy and localization of spinal cord disorders');
const U_CORD_DIS = utd('Disorders affecting the spinal cord');
const U_CORD_INF = utd('Spinal cord infarction: Clinical presentation and diagnosis');
const U_PLEXUS = utd('Brachial plexus syndromes');
const U_UE = utd('Overview of upper extremity peripheral nerve syndromes');
const U_LE = utd('Overview of lower extremity peripheral nerve syndromes');
const U_CRAD = utd('Clinical features and diagnosis of cervical radiculopathy');
const U_LRAD = utd('Acute lumbosacral radiculopathy: Etiology, clinical features, and diagnosis');
const U_POLYRAD = utd('Polyradiculopathy: Spinal stenosis, infectious, carcinomatous, and inflammatory nerve root syndromes');
const U_GAZE = utd('Ocular gaze disorders');
const U_INO = utd('Internuclear ophthalmoparesis');
const U_CN3 = utd('Third cranial nerve (oculomotor nerve) palsy in adults');
const U_CN4 = utd('Fourth cranial nerve (trochlear nerve) palsy');
const U_CN6 = utd('Sixth cranial nerve (abducens nerve) palsy');
const U_HORNER = utd('Horner syndrome');
const U_HH = utd('Homonymous hemianopia');
const U_APHASIA = utd('Approach to the patient with aphasia');
const U_COMA = utd('Stupor and coma in adults');
const U_MG = utd('Clinical manifestations of myasthenia gravis');
const U_ALS = utd('Clinical features of amyotrophic lateral sclerosis and other forms of motor neuron disease');
const U_BELL = utd("Bell's palsy: Pathogenesis, clinical features, and diagnosis in adults");
const U_VERTIGO = utd('Evaluation of the patient with vertigo');
const U_CHOREA = utd('Overview of chorea');
const U_ATAXIA = utd('Overview of cerebellar ataxia in adults');
const U_PAPILL = utd('Approach to the patient with papilledema');
const U_ANISO = utd('Approach to the patient with anisocoria (unequal pupil size)');
const U_ONEURITIS = utd('Optic neuritis: Pathophysiology, clinical features, and diagnosis');
const U_WEAK_ED = utd('Evaluation of the adult with acute weakness in the emergency department');
const U_STROKE_SUB = utd('Clinical diagnosis of stroke subtypes');

export const cases: ClinicalCase[] = [
  // =====================================================================================
  // m1 - MUSCLE & NEUROMUSCULAR JUNCTION
  // =====================================================================================
  {
    id: 'case-mg-fatigable-ptosis',
    title: 'Droopy eyelids that are worse in the evening',
    module: 'm1-muscle-nmj',
    difficulty: 1,
    vignette:
      'A 34-year-old woman reports 2 months of drooping eyelids that alternate between sides and are worst by evening. She sees double when driving home at night, and toward the end of meals her jaw tires and she occasionally chokes on solid food. Symptoms are mild on waking. No pain, numbness, or bladder change.',
    exam: [
      'Asymmetric bilateral ptosis (right > left) that worsens after 60 seconds of sustained upgaze',
      'Manually lifting the right lid makes the left lid droop further (enhanced ptosis)',
      'Variable horizontal and vertical diplopia that does not fit any single cranial nerve',
      'Pupils equal, round, and briskly reactive to light and near',
      'Weak eye closure: cannot bury the eyelashes (orbicularis oculi 4/5)',
      'Neck flexion 4/5; shoulder abduction 5/5 initially, 4/5 after 20 repetitions',
      'Reflexes 2+ and symmetric; plantar responses flexor',
      'Sensation intact to pinprick, vibration, and joint position',
      'Ice pack held on the right lid for 2 minutes improves ptosis by 3 mm',
    ],
    steps: [
      {
        prompt: 'Step 1 - Which part of the motor unit (or neuraxis) best explains this pattern?',
        options: [
          { text: 'Upper motor neuron (brainstem)', correct: false, feedback: 'A brainstem lesion produces fixed deficits that follow nuclear/fascicular anatomy and usually long-tract signs. Here reflexes are normal, there are no long-tract signs, and the deficits fluctuate with use - not a structural CNS pattern.' },
          { text: 'Peripheral nerve (multiple cranial neuropathies)', correct: false, feedback: 'Cranial neuropathies give weakness confined to each nerve\'s muscles and do not fatigue within minutes. The diplopia here does not fit any single nerve and fluctuates, and the pupils (which ride with CN III) are spared.' },
          { text: 'Neuromuscular junction', correct: true, feedback: 'Correct. Fatigable, fluctuating weakness of ocular, bulbar, neck and proximal muscles with normal reflexes, normal sensation and spared pupils is the signature of NMJ failure: each repetitive discharge releases less acetylcholine, and when too few receptors remain, more endplates fail to reach threshold.' },
          { text: 'Muscle (myopathy)', correct: false, feedback: 'Myopathies cause fixed proximal weakness; ptosis/ophthalmoparesis occurs in some (e.g. mitochondrial, oculopharyngeal) but is slowly progressive and does not worsen within a minute of upgaze or improve with ice.' },
        ],
      },
      {
        prompt: 'Step 2 - Which NMJ disorder fits best?',
        options: [
          { text: 'Postsynaptic: autoimmune myasthenia gravis', correct: true, feedback: 'Correct. Antibodies against the nicotinic acetylcholine receptor (or MuSK/LRP4) reduce the number of functional receptors. Safety factor falls, so repeated use causes progressive failure: fatigable ptosis, diplopia and bulbar weakness. Ocular muscles are involved first in most patients.' },
          { text: 'Presynaptic: Lambert-Eaton myasthenic syndrome', correct: false, feedback: 'LEMS is presynaptic (P/Q calcium-channel antibodies): proximal leg weakness, depressed reflexes that improve after brief exercise, and autonomic symptoms (dry mouth). Prominent early ocular fatigable weakness is atypical.' },
          { text: 'Presynaptic: botulism', correct: false, feedback: 'Botulism is acute and descending, with dilated poorly reactive pupils and autonomic failure - the pupils here are normal and the course is 2 months.' },
          { text: 'Oculopharyngeal muscular dystrophy', correct: false, feedback: 'OPMD gives slowly progressive, fixed ptosis and dysphagia in later life, without diurnal fluctuation or ice-pack improvement.' },
        ],
      },
      {
        prompt: 'Step 3 - Why are the pupils spared even though the levator and extraocular muscles are weak?',
        options: [
          { text: 'The pupillary sphincter is smooth muscle driven by muscarinic receptors, which MG antibodies do not target', correct: true, feedback: 'Correct. MG attacks the nicotinic receptor of the skeletal-muscle endplate. The iris sphincter is smooth muscle activated by postganglionic parasympathetic fibers via muscarinic receptors, so pupils stay normal. A dilated pupil with ptosis should send you to CN III, not MG.' },
          { text: 'The oculomotor nerve is not involved', correct: false, feedback: 'True but incomplete - the nerve is fine in MG, but the reason pupils are spared while levator (also CN III) is weak is the receptor type at each end organ.' },
          { text: 'Pupils are always spared until late in MG', correct: false, feedback: 'Pupils are never clinically involved in MG at any stage; pupil involvement argues against the diagnosis.' },
        ],
      },
      {
        prompt: 'Step 4 - Which work-up follows directly from this localization?',
        options: [
          { text: 'AChR antibodies (then MuSK if negative), repetitive nerve stimulation/single-fiber EMG, and chest CT for thymoma', correct: true, feedback: 'Correct. Serology confirms the postsynaptic autoimmune mechanism; decremental response to 3-Hz stimulation or increased jitter confirms NMJ failure; thymic abnormalities (hyperplasia or thymoma) are common in AChR-positive MG and change management. Also check bulbar/respiratory function (vital capacity, NIF).' },
          { text: 'Urgent MRI brain with diffusion for brainstem stroke', correct: false, feedback: 'The tempo (weeks, fluctuating) and the non-anatomical, fatigable pattern do not suggest stroke. Imaging is not the first step here.' },
          { text: 'Serum CK and muscle biopsy', correct: false, feedback: 'CK is normal in MG; a biopsy evaluates myopathy, which does not fit fatigable ocular-bulbar weakness.' },
          { text: 'Lumbar puncture for albuminocytologic dissociation', correct: false, feedback: 'That supports Guillain-Barre syndrome (areflexic polyradiculoneuropathy), not a disorder with normal reflexes and fatigable ptosis.' },
        ],
      },
    ],
    answer: {
      level: 'nmj',
      side: 'bilateral',
      site: 'Postsynaptic nicotinic acetylcholine receptors at the neuromuscular junction (generalized myasthenia gravis with ocular-bulbar predominance)',
      preset: 'myasthenia-gravis',
      etiology: 'inflammatory',
    },
    explanation:
      'The defining feature is fatigability: weakness that worsens with sustained or repeated use and improves with rest or cooling. That behavior localizes to the neuromuscular junction, where each nerve impulse normally releases more acetylcholine than needed (the safety factor). In myasthenia gravis, antibodies reduce functional postsynaptic acetylcholine receptors; with repetitive firing, acetylcholine release normally declines a little, and endplates with too few receptors stop reaching threshold, so muscle fibers drop out. Ocular muscles are affected early, producing fluctuating ptosis and diplopia that obey no single cranial nerve. Reflexes and sensation are normal because the nerve itself is intact, and pupils are spared because the iris sphincter uses muscarinic, not nicotinic, transmission. Enhanced ptosis (Hering law: equal innervation to both levators) and the ice-pack test are bedside clues.',
    findingMap: [
      { finding: 'Ptosis worsening on sustained upgaze', structure: 'Levator palpebrae endplates (postsynaptic nicotinic AChR)', why: 'Repetitive firing lowers acetylcholine release per impulse; with too few receptors, endplate potentials fail to reach threshold and the muscle fatigues.' },
      { finding: 'Diplopia that fits no single nerve', structure: 'Multiple extraocular muscle endplates', why: 'The lesion is at each muscle, not along a nerve, so any combination of muscles can be weak and the pattern changes over time.' },
      { finding: 'Enhanced ptosis when the other lid is lifted', structure: 'Bilateral levator drive (Hering law)', why: 'Lifting the worse lid reduces the effort signal sent equally to both levators, unmasking weakness on the other side.' },
      { finding: 'Pupils normal', structure: 'Iris sphincter (smooth muscle, muscarinic receptors)', why: 'MG antibodies target the skeletal-muscle nicotinic receptor; autonomic smooth muscle is unaffected.' },
      { finding: 'Jaw fatigue and choking late in meals', structure: 'Masticatory and pharyngeal muscle endplates', why: 'Bulbar muscles fatigue with repeated chewing and swallowing; a warning sign of possible respiratory involvement.' },
      { finding: 'Normal reflexes and sensation', structure: 'Peripheral nerve and spinal cord intact', why: 'Excludes neuropathy and CNS lesions; reflexes are preserved because a single tap does not fatigue the junction.' },
    ],
    differential: ['Lambert-Eaton myasthenic syndrome', 'Botulism', 'Oculopharyngeal muscular dystrophy', 'Chronic progressive external ophthalmoplegia (mitochondrial)', 'Brainstem lesion', 'Thyroid eye disease'],
    pearls: [
      'Ptosis + normal pupil + fatigability = think NMJ; ptosis + dilated pupil = think CN III.',
      'MG can mimic any pupil-sparing ophthalmoparesis, including an INO pattern (pseudo-INO).',
      'An ice-pack improvement of ptosis of 2 mm or more strongly supports MG.',
    ],
    source: [M_NMJ, U_MG, H_MG, U_CN3],
  },
  {
    id: 'case-lems-proximal-weakness',
    title: 'A smoker who cannot climb stairs and has a dry mouth',
    module: 'm1-muscle-nmj',
    difficulty: 2,
    vignette:
      'A 62-year-old man with a 45 pack-year smoking history describes 4 months of gradually progressive difficulty climbing stairs and rising from low chairs. His legs feel heavy when he starts walking but loosen up after a few steps. He has a persistently dry mouth, constipation, and erectile dysfunction, and has lost 6 kg. Occasionally his eyelids feel heavy at the end of the day.',
    exam: [
      'Hip flexion 4-/5 and shoulder abduction 4/5 bilaterally; distal strength 5/5',
      'Grip strength increases over a few seconds of sustained maximal effort',
      'Knee and ankle reflexes absent at rest; knee reflexes appear after 10 seconds of maximal quadriceps contraction',
      'Mild bilateral ptosis; extraocular movements full without diplopia',
      'Dry oral mucosa',
      'Pupils equal and reactive',
      'Sensation intact to pinprick, vibration, and joint position',
      'No fasciculations or atrophy; plantar responses flexor',
    ],
    steps: [
      {
        prompt: 'Step 1 - Proximal weakness with absent reflexes and normal sensation. Where in the motor unit is the problem?',
        options: [
          { text: 'Muscle (proximal myopathy)', correct: false, feedback: 'Myopathies weaken proximal muscles but reflexes are preserved until muscles are very weak, and there is no autonomic dysfunction or improvement with exercise.' },
          { text: 'Neuromuscular junction, presynaptic', correct: true, feedback: 'Correct. Low reflexes that reappear after brief maximal contraction (post-exercise facilitation), strength that improves with sustained effort, and cholinergic autonomic failure (dry mouth, impotence, constipation) point to inadequate presynaptic acetylcholine release.' },
          { text: 'Anterior horn cell', correct: false, feedback: 'Motor neuron disease produces asymmetric weakness with atrophy and fasciculations, and often UMN signs; it does not cause dry mouth or facilitation.' },
          { text: 'Sensorimotor polyneuropathy', correct: false, feedback: 'A length-dependent neuropathy is distal-predominant and has sensory loss; here weakness is proximal and sensation is normal.' },
        ],
      },
      {
        prompt: 'Step 2 - What is the molecular target, and why do strength and reflexes improve with exercise?',
        options: [
          { text: 'Antibodies to P/Q-type voltage-gated calcium channels on the motor nerve terminal', correct: true, feedback: 'Correct. Fewer functional calcium channels means less calcium entry per impulse and too few acetylcholine quanta released. Sustained high-frequency firing lets calcium accumulate in the terminal, transiently boosting release - hence facilitation of strength and reflexes.' },
          { text: 'Antibodies to the postsynaptic acetylcholine receptor', correct: false, feedback: 'That is MG: weakness worsens (not improves) with repeated effort, reflexes are normal, and there is no autonomic failure.' },
          { text: 'Inhibition of acetylcholinesterase', correct: false, feedback: 'Cholinesterase inhibition (e.g. organophosphates) causes excess acetylcholine with a cholinergic crisis (miosis, secretions, fasciculations), the opposite of a dry mouth.' },
          { text: 'Botulinum toxin cleavage of SNARE proteins', correct: false, feedback: 'Botulism is also presynaptic, but it is acute, descending, with prominent ophthalmoparesis and dilated pupils, not a 4-month proximal syndrome.' },
        ],
      },
      {
        prompt: 'Step 3 - Which electrodiagnostic result would confirm the localization?',
        options: [
          { text: 'Low resting CMAP amplitudes that increase markedly after 10 seconds of exercise or with high-frequency (20-50 Hz) stimulation', correct: true, feedback: 'Correct. The incremental response (typically doubling or more) is the electrophysiologic signature of a presynaptic release defect.' },
          { text: 'Decrement >10% with 3-Hz repetitive stimulation and normal CMAP amplitude', correct: false, feedback: 'A decrement at slow rates occurs in both MG and LEMS, but normal baseline amplitude without increment is the MG pattern.' },
          { text: 'Conduction block and temporal dispersion', correct: false, feedback: 'Those are demyelinating neuropathy findings (e.g. CIDP, GBS).' },
          { text: 'Short-duration, small polyphasic motor units with early recruitment', correct: false, feedback: 'That is the needle EMG pattern of myopathy.' },
        ],
      },
      {
        prompt: 'Step 4 - What must be searched for next?',
        options: [
          { text: 'Small cell lung cancer (CT chest, then PET if negative)', correct: true, feedback: 'Correct. Roughly 50% of Lambert-Eaton cases arise from a cancer, usually a small cell lung carcinoma, which expresses voltage-gated calcium channels. The neurologic syndrome often precedes tumor detection, so surveillance continues if the first scan is negative.' },
          { text: 'Thymoma', correct: false, feedback: 'Thymoma associates with AChR-positive MG, not LEMS.' },
          { text: 'Ovarian teratoma', correct: false, feedback: 'Teratoma associates with anti-NMDA receptor encephalitis.' },
          { text: 'No search needed; LEMS is usually idiopathic', correct: false, feedback: 'A heavy smoker with weight loss has high paraneoplastic risk; failing to look for SCLC is a serious omission.' },
        ],
      },
    ],
    answer: {
      level: 'nmj',
      side: 'bilateral',
      site: 'Presynaptic motor nerve terminals (P/Q-type voltage-gated calcium channels) and cholinergic autonomic terminals',
      preset: 'lambert-eaton',
      etiology: 'neoplastic',
    },
    explanation:
      'The triad of proximal (leg-predominant) weakness, depressed reflexes, and cholinergic autonomic dysfunction is Lambert-Eaton myasthenic syndrome. Antibodies against P/Q-type voltage-gated calcium channels reduce calcium influx into the motor nerve terminal, so too few acetylcholine quanta are released per impulse. Because the defect is in release rather than in receptors, brief maximal effort lets calcium build up in the terminal and transiently restores release: reflexes reappear and strength improves for a few seconds (facilitation). The same channels operate at autonomic cholinergic synapses, causing dry mouth, constipation and erectile dysfunction. Mild ptosis can occur, but prominent ocular-bulbar fatigability favors MG. Because roughly half of cases are paraneoplastic (mostly small cell lung cancer), localization to the presynaptic NMJ mandates a cancer search.',
    findingMap: [
      { finding: 'Proximal leg > arm weakness', structure: 'Presynaptic NMJ of limb-girdle muscles', why: 'Reduced quantal release causes endplate failure, most evident in large proximal muscles.' },
      { finding: 'Absent reflexes that return after brief contraction', structure: 'Presynaptic calcium-dependent acetylcholine release', why: 'A single tap releases too little acetylcholine; after exercise, residual calcium in the terminal temporarily increases release (post-exercise facilitation).' },
      { finding: 'Dry mouth, constipation, erectile dysfunction', structure: 'Cholinergic autonomic synapses', why: 'The same voltage-gated calcium channels mediate transmitter release at parasympathetic terminals.' },
      { finding: 'Normal sensation', structure: 'Sensory nerves intact', why: 'Excludes neuropathy as the cause of areflexia.' },
      { finding: 'Weight loss in a heavy smoker', structure: 'Paraneoplastic driver (small cell lung cancer)', why: 'Tumor cells express calcium channels that trigger the autoimmune response.' },
    ],
    differential: ['Myasthenia gravis', 'Inflammatory myopathy', 'Botulism', 'CIDP', 'Paraneoplastic neuropathy'],
    pearls: [
      'MG worsens with use; LEMS transiently improves with use.',
      'Low reflexes + proximal weakness + dry mouth = test for LEMS and look for small cell lung cancer.',
    ],
    source: [M_NMJ, H_MG, H_WEAK],
  },
  {
    id: 'case-proximal-myopathy-statin',
    title: 'Progressive difficulty rising from a chair',
    module: 'm1-muscle-nmj',
    difficulty: 2,
    vignette:
      'A 58-year-old man on atorvastatin for 3 years develops over 8 weeks progressive difficulty rising from a chair, climbing stairs, and lifting objects onto a shelf. His primary physician stopped the statin a month ago without improvement. He has no rash, no double vision, no swallowing trouble, no numbness, and no fluctuation through the day.',
    exam: [
      'Neck flexion 4/5; shoulder abduction 4-/5; hip flexion 4-/5 bilaterally',
      'Grip, wrist, and ankle strength 5/5',
      'Uses his arms to push up from the chair (Gowers-type maneuver)',
      'No fatigability with repeated testing; no ptosis; eye movements full',
      'Reflexes 2+ and symmetric; plantar responses flexor',
      'Sensation intact to pinprick, vibration, and joint position',
      'No fasciculations; mild muscle tenderness of thighs',
      'No heliotrope rash, Gottron papules, or mechanic\'s hands',
    ],
    steps: [
      {
        prompt: 'Step 1 - Symmetric proximal weakness, normal sensation, normal reflexes. What level?',
        options: [
          { text: 'Muscle', correct: true, feedback: 'Correct. Symmetric proximal (limb-girdle and neck flexor) weakness with preserved reflexes, no sensory loss, no fatigability, and no UMN signs is the myopathic pattern. Reflexes are retained because the reflex arc is intact until the muscle is too weak to contract visibly.' },
          { text: 'Neuromuscular junction', correct: false, feedback: 'NMJ disorders fluctuate and fatigue (MG) or have depressed reflexes with facilitation and autonomic signs (LEMS). Neither feature is present.' },
          { text: 'Polyradiculopathy', correct: false, feedback: 'Root disease causes areflexia, often pain and sensory loss in root distributions.' },
          { text: 'Bilateral corticospinal tracts (cervical cord)', correct: false, feedback: 'A myelopathy gives brisk reflexes, Babinski signs, a sensory level and sphincter problems; none are present.' },
        ],
      },
      {
        prompt: 'Step 2 - Which clinical feature most reliably separates this myopathy from LEMS?',
        options: [
          { text: 'Normal reflexes with no post-exercise facilitation or autonomic symptoms', correct: true, feedback: 'Correct. Both cause proximal weakness, but LEMS depresses reflexes (with facilitation) and causes cholinergic autonomic failure. Preserved reflexes point to the muscle itself.' },
          { text: 'Proximal-predominant weakness', correct: false, feedback: 'Shared by both; proximal weakness alone does not discriminate.' },
          { text: 'Neck flexor weakness', correct: false, feedback: 'Neck flexor weakness occurs in myopathy, MG, and LEMS; it is not discriminating.' },
          { text: 'Symmetry', correct: false, feedback: 'Both are typically symmetric.' },
        ],
      },
      {
        prompt: 'Step 3 - Weakness progressing despite stopping the statin. Which test best defines the etiology?',
        options: [
          { text: 'CK, EMG, and anti-HMGCR antibodies (then MRI-guided muscle biopsy)', correct: true, feedback: 'Correct. A markedly elevated CK, an irritable myopathic EMG, and anti-HMGCR antibodies support statin-associated immune-mediated necrotizing myopathy, which unlike simple statin myalgia continues after the drug is stopped and needs immunotherapy.' },
          { text: 'AChR antibodies', correct: false, feedback: 'This tests for MG, which the exam does not suggest.' },
          { text: 'P/Q-type VGCC antibodies', correct: false, feedback: 'This tests for LEMS; reflexes are normal and there is no autonomic dysfunction.' },
          { text: 'CSF protein', correct: false, feedback: 'CSF is useful for polyradiculopathy; a muscle disorder does not change CSF.' },
        ],
      },
    ],
    answer: {
      level: 'muscle',
      side: 'bilateral',
      site: 'Skeletal muscle of the limb girdles and neck flexors (immune-mediated necrotizing myopathy)',
      preset: 'myopathy-proximal',
      etiology: 'inflammatory',
    },
    explanation:
      'Weakness confined to proximal limb and neck flexor muscles, symmetric, with normal reflexes, normal sensation, no fatigability, and no autonomic or UMN signs localizes to muscle. Proximal muscles are large, force-generating, and in many myopathies preferentially involved, which is why patients struggle with chairs, stairs, and lifting overhead. Reflexes survive because the afferent and efferent arcs are intact. The persistence of weakness after statin withdrawal argues against a toxic or self-limited statin myopathy and toward an autoimmune necrotizing myopathy, in which statin exposure upregulates HMGCR in regenerating fibers and triggers antibodies that persist after the drug is stopped.',
    findingMap: [
      { finding: 'Symmetric hip and shoulder girdle weakness', structure: 'Proximal skeletal muscle fibers', why: 'Most acquired myopathies affect proximal muscles first; there is no nerve-territory or root pattern.' },
      { finding: 'Neck flexor weakness', structure: 'Axial muscle', why: 'Axial muscles are commonly involved in myopathy (and in NMJ disease), not in focal nerve lesions.' },
      { finding: 'Reflexes preserved', structure: 'Intact reflex arc (nerve, root, cord)', why: 'Weak muscle still contracts to a tap until weakness is severe; areflexia would favor nerve or presynaptic NMJ.' },
      { finding: 'Normal sensation', structure: 'Sensory system intact', why: 'Muscle disease never causes objective sensory loss.' },
      { finding: 'Progression after statin stopped', structure: 'Autoimmune process against muscle (anti-HMGCR)', why: 'Upregulated HMGCR in regenerating fibers sustains an immune response after drug withdrawal.' },
    ],
    differential: ['Statin toxic myopathy (self-limited)', 'Polymyositis/dermatomyositis', 'Hypothyroid myopathy', 'Lambert-Eaton syndrome', 'Late-onset Pompe disease', 'Inclusion body myositis (finger flexor/quadriceps pattern, older)'],
    pearls: [
      'Myopathy rule: proximal, symmetric, normal sensation, reflexes preserved.',
      'Statin weakness that keeps progressing after withdrawal suggests anti-HMGCR necrotizing myopathy.',
    ],
    source: [M_MYO, H_MUSCLE, H_WEAK],
  },
  // =====================================================================================
  // m2 - NERVE & PLEXUS
  // =====================================================================================
  {
    id: 'case-median-wrist-numb-fingers',
    title: 'Numb fingers that wake her at night',
    module: 'm2-nerve-plexus',
    difficulty: 1,
    vignette:
      'A 52-year-old woman with hypothyroidism has 6 months of tingling in the left thumb, index, and middle fingers that wakes her at night; she shakes her hand to relieve it. Recently she drops cups and struggles to open jars. She has no neck pain and the symptoms are not provoked by neck movement.',
    exam: [
      'Reduced pinprick over the palmar thumb, index, middle, and radial half of the ring finger (ulnar half of the ring finger normal)',
      'Sensation over the thenar eminence of the palm is normal',
      'Left abductor pollicis brevis 4/5 with mild thenar flattening',
      'Flexor pollicis longus, flexor digitorum profundus to the index, and pronator teres 5/5',
      'Biceps, deltoid, wrist extensors, and triceps 5/5',
      'Biceps, brachioradialis, and triceps reflexes 2+ and symmetric',
      'Tinel sign at the wrist and Phalen maneuver reproduce the tingling',
      'Spurling maneuver negative; dorsum of the hand sensation normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Is this a CNS lesion, a root, or a single peripheral nerve?',
        options: [
          { text: 'Single peripheral nerve (mononeuropathy)', correct: true, feedback: 'Correct. Sensory loss with a sharp border that splits the ring finger and weakness limited to one muscle group with normal reflexes match one nerve territory, not a dermatome or a cortical map.' },
          { text: 'C6 radiculopathy', correct: false, feedback: 'C6 also involves the thumb and index finger, but its dermatome extends to the radial forearm, it never splits the ring finger, and it weakens elbow flexion/wrist extension with a depressed biceps or brachioradialis reflex, usually with neck pain. All are normal here.' },
          { text: 'Cortical hand area (UMN)', correct: false, feedback: 'Cortical lesions give clumsiness with cortical sensory loss and preserved or brisk reflexes, not thenar wasting or a nerve-shaped sensory border.' },
          { text: 'Length-dependent polyneuropathy', correct: false, feedback: 'Polyneuropathy begins in the feet and is symmetric (stocking-glove); it does not single out three and a half fingers of one hand.' },
        ],
      },
      {
        prompt: 'Step 2 - Where along the median nerve is the lesion?',
        options: [
          { text: 'Carpal tunnel (wrist)', correct: true, feedback: 'Correct. Thenar palm sensation is spared because the palmar cutaneous branch leaves the median nerve proximal to the carpal tunnel and passes over the flexor retinaculum. Forearm median muscles (FPL, FDP index, pronator teres) are normal, so the lesion is distal to their branches; only APB (recurrent motor branch) is weak.' },
          { text: 'Pronator teres syndrome (proximal forearm)', correct: false, feedback: 'A proximal median lesion would involve the palmar cutaneous territory (thenar eminence numbness) and often forearm median muscles; neither is present.' },
          { text: 'Anterior interosseous nerve', correct: false, feedback: 'The AIN is purely motor (FPL, FDP to index/middle, pronator quadratus): no sensory loss, and a weak "OK" sign. This patient has the reverse pattern.' },
          { text: 'Lower trunk of the brachial plexus', correct: false, feedback: 'Lower trunk lesions weaken ulnar and median C8-T1 muscles and cause medial hand/forearm numbness, not lateral three-and-a-half-digit loss.' },
        ],
      },
      {
        prompt: 'Step 3 - Which test best confirms the localization?',
        options: [
          { text: 'Nerve conduction: prolonged median distal latencies/slowing across the wrist, with normal ulnar and radial studies', correct: true, feedback: 'Correct. Focal slowing across the carpal tunnel, compared with the same patient\'s normal ulnar and radial nerves, confirms a focal median neuropathy at the wrist and grades severity (axonal loss on EMG of APB indicates more advanced disease).' },
          { text: 'MRI of the cervical spine', correct: false, feedback: 'The exam points away from a root lesion; imaging the neck is not the confirmatory test.' },
          { text: 'MRI of the brain', correct: false, feedback: 'No CNS features are present.' },
        ],
      },
      {
        prompt: 'Step 4 - Which condition in her history is a recognized risk factor?',
        options: [
          { text: 'Hypothyroidism', correct: true, feedback: 'Correct. Hypothyroidism (soft-tissue deposition), pregnancy, diabetes, rheumatoid arthritis, amyloidosis, acromegaly and repetitive wrist use all narrow or sensitize the carpal tunnel.' },
          { text: 'None; carpal tunnel syndrome is never secondary', correct: false, feedback: 'Systemic conditions are common contributors and worth screening for, especially when bilateral.' },
          { text: 'Cervical spondylosis', correct: false, feedback: 'Coexisting cervical root compression ("double crush") is debated; it is not the established risk factor here.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'left',
      site: 'Left median nerve within the carpal tunnel at the wrist',
      preset: 'median-carpal-tunnel-l',
      etiology: 'compressive',
    },
    explanation:
      'Nocturnal paresthesias in the lateral three and a half fingers, splitting the ring finger, with weak abductor pollicis brevis and normal reflexes, define a median mononeuropathy. Localizing along the nerve uses branch points: the palmar cutaneous branch leaves before the carpal tunnel (so thenar skin is spared in carpal tunnel syndrome), and the forearm muscles (pronator teres, FPL, FDP to the index) are innervated proximally (so they are spared). Only the structures that pass through the tunnel - digital sensory fibers and the recurrent motor branch to the thenar muscles - are affected. A C6 root lesion is the key mimic, but it produces a dermatomal (thumb plus radial forearm) loss, biceps/brachioradialis weakness and reflex change, and neck pain.',
    findingMap: [
      { finding: 'Numbness of thumb, index, middle, radial half of ring finger', structure: 'Median digital sensory fibers in the carpal tunnel', why: 'These fibers travel through the tunnel; the split ring finger marks a nerve border, not a dermatome.' },
      { finding: 'Thenar palm sensation spared', structure: 'Palmar cutaneous branch of the median nerve', why: 'Branches proximal to the wrist and runs superficial to the flexor retinaculum, escaping compression.' },
      { finding: 'Weak APB with thenar flattening', structure: 'Recurrent (thenar) motor branch', why: 'Arises distal to the tunnel; compression causes denervation of APB.' },
      { finding: 'FPL, FDP index, pronator teres normal', structure: 'Median nerve in forearm (incl. AIN) intact', why: 'Their branches leave proximally, placing the lesion distal to the forearm.' },
      { finding: 'Normal reflexes and negative Spurling', structure: 'C6/C7 roots intact', why: 'Root lesions depress the corresponding reflex and are often provoked by neck extension/rotation.' },
    ],
    differential: ['C6 radiculopathy', 'Pronator teres syndrome', 'Brachial plexopathy', 'Cortical hand knob infarct'],
    pearls: [
      'Ring-finger splitting = nerve, not root.',
      'Thenar eminence numbness argues for a median lesion proximal to the wrist.',
    ],
    source: [M_MONO, U_UE, U_CRAD],
  },
  {
    id: 'case-ulnar-elbow-clawing',
    title: 'Weak grip and numb little finger after a desk job',
    module: 'm2-nerve-plexus',
    difficulty: 2,
    vignette:
      'A 61-year-old accountant who habitually leans on his elbows at his desk has 3 months of tingling in the left ring and little fingers, difficulty buttoning shirts, and a weaker pinch. He fractured the left elbow as a child. No neck pain, no arm pain, no droopy eyelid.',
    exam: [
      'Reduced pinprick over the little finger and ulnar half of the ring finger, on both palmar and dorsal surfaces, and on the dorsal ulnar hand',
      'Medial forearm sensation normal',
      'First dorsal interosseous 4-/5 with wasting; abductor digiti minimi 4/5; positive Froment sign',
      'Flexor digitorum profundus to ring and little fingers 4/5',
      'Abductor pollicis brevis 5/5; extensor indicis 5/5; triceps 5/5',
      'Reflexes 2+ and symmetric',
      'Tinel sign over the cubital tunnel; ulnar nerve feels thickened in the retrocondylar groove',
      'Pupils equal, no ptosis',
    ],
    steps: [
      {
        prompt: 'Step 1 - C8 root, lower trunk, or ulnar nerve? Which finding best separates them?',
        options: [
          { text: 'Normal APB and extensor indicis plus normal medial forearm sensation', correct: true, feedback: 'Correct. APB (median) and extensor indicis (radial) are C8-T1 muscles outside the ulnar nerve. A C8 root or lower trunk lesion would weaken them too, and would numb the medial forearm (C8/T1 via the medial antebrachial cutaneous nerve). Sparing of all three confines the lesion to the ulnar nerve.' },
          { text: 'Weakness of the first dorsal interosseous', correct: false, feedback: 'FDI is C8-T1 via the ulnar nerve; it is weak in ulnar, C8, and lower trunk lesions alike, so it does not discriminate.' },
          { text: 'Numbness of the little finger', correct: false, feedback: 'The little finger is in both the C8 dermatome and the ulnar territory; not discriminating.' },
          { text: 'Positive Froment sign', correct: false, feedback: 'Froment sign reflects adductor pollicis (ulnar, C8-T1) weakness; present in all three lesions.' },
        ],
      },
      {
        prompt: 'Step 2 - Where along the ulnar nerve?',
        options: [
          { text: 'At the elbow (retrocondylar groove / cubital tunnel)', correct: true, feedback: 'Correct. Dorsal ulnar hand numbness means the dorsal ulnar cutaneous branch (which leaves 5-8 cm above the wrist) is involved, and FDP to the ring/little fingers is weak, so the lesion is proximal to the forearm branches - i.e. at the elbow. FCU may be spared even with elbow lesions because of fascicular sparing.' },
          { text: 'Guyon canal (wrist)', correct: false, feedback: 'At Guyon canal the dorsal ulnar cutaneous branch and FDP branch have already left: the dorsal hand would be normal and FDP strong.' },
          { text: 'Axilla (crutch palsy)', correct: false, feedback: 'Axillary compression usually involves the radial nerve; isolated ulnar involvement there is unusual and the elbow history and Tinel point elsewhere.' },
          { text: 'Medial cord of the plexus', correct: false, feedback: 'A medial cord lesion would also affect median C8-T1 muscles (APB) and the medial forearm cutaneous nerve.' },
        ],
      },
      {
        prompt: 'Step 3 - What is the most likely mechanism?',
        options: [
          { text: 'Repetitive pressure and elbow flexion on a nerve in a groove deformed by an old fracture', correct: true, feedback: 'Correct. The ulnar nerve is superficial at the medial epicondyle; leaning and prolonged flexion compress and stretch it. Remote elbow deformity can produce a delayed ("tardy") ulnar palsy.' },
          { text: 'Disc herniation at C7-T1', correct: false, feedback: 'That would compress the C8 root and give root signs beyond the ulnar territory.' },
          { text: 'Apical lung tumor', correct: false, feedback: 'A Pancoast tumor involves the lower trunk (median and radial C8-T1 muscles, medial forearm) and often causes Horner syndrome.' },
        ],
      },
      {
        prompt: 'Step 4 - Which study confirms the site?',
        options: [
          { text: 'Ulnar nerve conduction showing focal slowing/conduction block across the elbow segment', correct: true, feedback: 'Correct. A focal drop in velocity or amplitude across the elbow compared with forearm segments localizes the lesion; ultrasound can show nerve enlargement at the groove.' },
          { text: 'Median sensory latency at the wrist', correct: false, feedback: 'That evaluates carpal tunnel syndrome.' },
          { text: 'MRI of the brachial plexus', correct: false, feedback: 'Only if the exam suggested a plexus lesion; it does not.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'left',
      site: 'Left ulnar nerve at the elbow (retrocondylar groove/cubital tunnel)',
      preset: 'ulnar-elbow-l',
      etiology: 'compressive',
    },
    explanation:
      'The key is to compare C8-T1 muscles inside and outside the ulnar nerve. Weak FDI, ADM, adductor pollicis and FDP to the ring/little fingers with normal APB (median) and extensor indicis (radial) means a single nerve rather than the C8 root or lower trunk. Normal medial forearm sensation also excludes the root and lower trunk, because the medial antebrachial cutaneous nerve carries C8-T1 fibers from the medial cord. Along the ulnar nerve, involvement of the dorsal ulnar cutaneous branch and of FDP places the lesion proximal to the mid-forearm, and the Tinel sign and history localize it to the elbow.',
    findingMap: [
      { finding: 'Little and half ring finger numb, palmar and dorsal', structure: 'Ulnar nerve proximal to the dorsal cutaneous branch', why: 'Dorsal hand involvement means the lesion is above the branch point in the distal forearm.' },
      { finding: 'Medial forearm sensation spared', structure: 'Medial antebrachial cutaneous nerve (C8-T1, medial cord) intact', why: 'This nerve does not travel with the ulnar nerve; its sparing excludes root, lower trunk and medial cord.' },
      { finding: 'Weak FDI, ADM, Froment sign', structure: 'Ulnar-innervated hand intrinsics', why: 'Deep motor branch denervation.' },
      { finding: 'Weak FDP to ring and little fingers', structure: 'Ulnar branch to FDP in the proximal forearm', why: 'Places the lesion at or above the elbow.' },
      { finding: 'APB and extensor indicis normal', structure: 'Median and radial C8-T1 fibers spared', why: 'Shows the lesion is not in the C8 root or lower trunk.' },
    ],
    differential: ['C8 radiculopathy', 'Lower trunk plexopathy (Pancoast, neurogenic TOS)', 'Ulnar neuropathy at Guyon canal', 'Motor neuron disease (split hand)'],
    pearls: [
      'To separate ulnar from C8: test APB and extensor indicis, and check medial forearm sensation.',
      'Dorsal ulnar hand numbness excludes a lesion at Guyon canal.',
    ],
    source: [M_MONO, U_UE, U_CRAD, U_PLEXUS],
  },
  {
    id: 'case-radial-wrist-drop-morning',
    title: 'Wrist drop after a night of heavy drinking',
    module: 'm2-nerve-plexus',
    difficulty: 1,
    vignette:
      'A 38-year-old man wakes after an evening of heavy drinking, during which he fell asleep in a chair with his left arm draped over the backrest. He cannot lift his left wrist or straighten his fingers. There is no neck pain and no other weakness.',
    exam: [
      'Left wrist extensors 1/5, finger extensors at the MCP joints 0/5, thumb extension 0/5',
      'Brachioradialis 2/5 (weak elbow flexion with forearm mid-pronated)',
      'Triceps 5/5; triceps reflex 2+ and symmetric; brachioradialis reflex depressed on the left',
      'Deltoid, biceps, pronator teres, and flexor carpi radialis 5/5',
      'Finger abduction appears weak with wrist drooping but is 5/5 when the hand is supported flat on a table',
      'Reduced sensation over the dorsum of the first web space',
      'Normal neck range of motion; no Babinski sign',
    ],
    steps: [
      {
        prompt: 'Step 1 - Radial nerve or C7 root? Which findings decide?',
        options: [
          { text: 'Radial nerve - triceps strong and triceps reflex normal, pronator teres and FCR normal, brachioradialis weak', correct: true, feedback: 'Correct. C7 would weaken triceps (and depress its reflex) and also non-radial C7 muscles such as pronator teres and flexor carpi radialis (median), while brachioradialis (C5-6) would be relatively spared. Here the opposite holds: a radial nerve pattern.' },
          { text: 'C7 radiculopathy - wrist and finger extensors are C7 muscles', correct: false, feedback: 'Wrist/finger extensors are partly C7, but C7 also supplies triceps and median-innervated pronator teres and FCR, which are strong here. A C7 lesion rarely produces complete wrist drop.' },
          { text: 'Posterior cord of the brachial plexus', correct: false, feedback: 'The posterior cord also gives the axillary nerve (deltoid) and thoracodorsal nerve (latissimus); deltoid is normal.' },
          { text: 'Cortical hand knob (precentral gyrus)', correct: false, feedback: 'A small cortical infarct can cause a "pseudo-radial" wrist drop, but it would not depress the brachioradialis reflex or produce dorsal web-space sensory loss; it would typically also weaken finger flexors/intrinsics.' },
        ],
      },
      {
        prompt: 'Step 2 - Where along the radial nerve?',
        options: [
          { text: 'Spiral groove of the humerus', correct: true, feedback: 'Correct. Branches to triceps leave in the axilla/upper arm before the spiral groove, so triceps is spared. Brachioradialis and ECRL branches, the posterior interosseous nerve, and the superficial radial sensory branch all arise distal to the groove, so they are all affected.' },
          { text: 'Axilla (crutch palsy)', correct: false, feedback: 'An axillary lesion would also weaken triceps and depress the triceps reflex.' },
          { text: 'Posterior interosseous nerve at the supinator', correct: false, feedback: 'PIN palsy causes finger drop without sensory loss, and spares brachioradialis and ECRL, so the wrist extends with radial deviation rather than dropping.' },
          { text: 'Superficial radial nerve at the wrist', correct: false, feedback: 'That is a pure sensory syndrome (cheiralgia paresthetica) without weakness.' },
        ],
      },
      {
        prompt: 'Step 3 - Why did finger abduction appear weak?',
        options: [
          { text: 'With the wrist flexed, the interossei work at a mechanical disadvantage; testing with the hand supported shows they are normal', correct: true, feedback: 'Correct. This pseudo-ulnar weakness is a classic pitfall. Always test the interossei with the hand flat on a surface in radial palsy; otherwise you may wrongly add an ulnar or C8 lesion.' },
          { text: 'There is a concurrent ulnar neuropathy', correct: false, feedback: 'Strength normalizes when the hand is supported, so there is no true ulnar weakness.' },
          { text: 'The lesion includes the lower trunk', correct: false, feedback: 'Lower trunk lesions cause true intrinsic weakness and medial hand/forearm sensory loss; neither is present.' },
        ],
      },
      {
        prompt: 'Step 4 - Most likely mechanism and prognosis?',
        options: [
          { text: 'Compression neurapraxia from external pressure while intoxicated; usually recovers over weeks to a few months', correct: true, feedback: 'Correct. "Saturday night palsy" is mainly focal demyelination with conduction block; remyelination allows recovery. A wrist splint prevents contracture meanwhile.' },
          { text: 'Humeral shaft fracture', correct: false, feedback: 'Fractures also injure the nerve at the spiral groove, but there is no trauma or deformity in this history.' },
          { text: 'Ischemic stroke', correct: false, feedback: 'Reflex depression and a nerve-shaped sensory loss make a peripheral lesion clear.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'left',
      site: 'Left radial nerve at the spiral groove of the humerus',
      preset: 'radial-spiral-groove-l',
      etiology: 'compressive',
    },
    explanation:
      'Wrist and finger drop with weak brachioradialis, spared triceps, depressed brachioradialis reflex and sensory loss over the dorsal first web space is a radial neuropathy at the spiral groove. The radial nerve gives triceps branches high in the arm, then winds around the humerus in the spiral groove where it is vulnerable to pressure; below it supplies brachioradialis and ECRL, then divides into the superficial (sensory) branch and the posterior interosseous nerve. Lesions are localized by which branches are spared. The C7 root is the main mimic: it weakens triceps and median C7 muscles (pronator teres, FCR) and depresses the triceps reflex.',
    findingMap: [
      { finding: 'Wrist and finger drop', structure: 'Radial nerve proximal to the posterior interosseous branch', why: 'Denervates wrist (ECRL/ECRB/ECU) and finger extensors.' },
      { finding: 'Weak brachioradialis, depressed BR reflex', structure: 'Radial nerve proximal to the elbow branches', why: 'Brachioradialis is supplied above the elbow, so the lesion is in the arm.' },
      { finding: 'Triceps and triceps reflex normal', structure: 'Radial branches to triceps (axilla/upper arm)', why: 'These leave above the spiral groove, placing the lesion distal to them.' },
      { finding: 'Dorsal first web space numbness', structure: 'Superficial radial nerve', why: 'Its fibers travel through the spiral groove; PIN lesions would spare sensation.' },
      { finding: 'Pronator teres and FCR normal', structure: 'Median-innervated C7 muscles', why: 'Excludes a C7 root lesion.' },
    ],
    differential: ['C7 radiculopathy', 'Posterior interosseous neuropathy', 'Posterior cord plexopathy', 'Cortical hand knob infarct'],
    pearls: [
      'Radial palsy: test interossei with the hand supported to avoid false ulnar weakness.',
      'Triceps spared = spiral groove; triceps weak = axilla or higher (or C7).',
    ],
    source: [M_MONO, U_UE, U_CRAD],
  },
  {
    id: 'case-shoulder-pain-then-weakness',
    title: 'Severe shoulder pain, then a weak arm',
    module: 'm2-nerve-plexus',
    difficulty: 3,
    vignette:
      'A 44-year-old man, 5 days after an uncomplicated laparoscopic cholecystectomy, develops intense, sharp left shoulder and lateral arm pain that wakes him at night and is unaffected by neck movement. Opioids barely help. After about 10 days the pain eases, and he notices he cannot lift his arm and his shoulder blade sticks out.',
    exam: [
      'Left supraspinatus 3/5 and infraspinatus 2/5 with visible atrophy of the infraspinous fossa',
      'Left deltoid 4/5; biceps 4/5',
      'Medial scapular winging when pushing against a wall',
      'Rhomboids 5/5 (scapular retraction against resistance normal)',
      'Triceps, wrist extensors, finger flexors, and hand intrinsics 5/5',
      'Left biceps reflex reduced; brachioradialis and triceps reflexes normal',
      'Small patch of reduced sensation over the lateral shoulder',
      'Neck range of motion full and painless; Spurling maneuver negative',
    ],
    steps: [
      {
        prompt: 'Step 1 - UMN or LMN?',
        options: [
          { text: 'LMN - atrophy, reduced reflex, patchy sensory loss', correct: true, feedback: 'Correct. Atrophy and hyporeflexia in specific muscles mean lower motor neuron involvement (roots, plexus or nerves).' },
          { text: 'UMN - acute onset after surgery suggests stroke', correct: false, feedback: 'Stroke produces UMN signs (no early atrophy, brisk reflexes later) and is not preceded by days of severe shoulder pain.' },
          { text: 'Muscle - rotator cuff tear', correct: false, feedback: 'A cuff tear limits active elevation from pain/mechanics but does not cause winging, biceps weakness, sensory loss or reflex change.' },
        ],
      },
      {
        prompt: 'Step 2 - C5-C6 radiculopathy could explain most of these muscles. Which features argue against a root lesion?',
        options: [
          { text: 'Pain independent of neck movement, weakness appearing as pain resolves, rhomboids spared while serratus anterior is weak', correct: true, feedback: 'Correct. The dorsal scapular nerve to rhomboids arises from the C5 root itself, so a C5 radiculopathy weakens them. Spared rhomboids with a weak serratus (long thoracic) and suprascapular-innervated muscles means a patchy, multifocal pattern of individual nerves, and the pain-then-weakness sequence is the classic course of neuralgic amyotrophy.' },
          { text: 'Reduced biceps reflex', correct: false, feedback: 'Reduced biceps reflex occurs with C5-C6 root lesions as well; it does not argue against them.' },
          { text: 'Lateral shoulder sensory loss', correct: false, feedback: 'The lateral shoulder lies in the C5 dermatome and the axillary nerve territory; it is not discriminating.' },
        ],
      },
      {
        prompt: 'Step 3 - Best anatomical description of the lesion?',
        options: [
          { text: 'Multifocal involvement of brachial plexus branches (suprascapular, long thoracic, axillary, musculocutaneous)', correct: true, feedback: 'Correct. Neuralgic amyotrophy is a patchy inflammatory process that favors certain nerves (long thoracic, suprascapular, anterior interosseous) rather than a single trunk or root.' },
          { text: 'Isolated upper trunk (Erb point) lesion', correct: false, feedback: 'A traction injury to the upper trunk (Erb palsy) weakens deltoid, supra/infraspinatus, biceps and brachioradialis, but spares serratus anterior because the long thoracic nerve arises from the roots before the trunk. The winging here shows the process is not confined to the upper trunk.' },
          { text: 'C5 root compressed by a foraminal disc', correct: false, feedback: 'Would weaken rhomboids and produce mechanical neck-arm pain.' },
          { text: 'Posterior cord', correct: false, feedback: 'The posterior cord supplies deltoid (axillary) and radial muscles; triceps and wrist extensors are normal here.' },
        ],
      },
      {
        prompt: 'Step 4 - Most likely etiology?',
        options: [
          { text: 'Neuralgic amyotrophy (Parsonage-Turner syndrome), triggered by surgery', correct: true, feedback: 'Correct. About half of patients report an antecedent event such as surgery, infection, vaccination, exercise or pregnancy. The mechanism is presumed immune-mediated. Recovery takes months to years.' },
          { text: 'Positioning traction injury during surgery', correct: false, feedback: 'Intraoperative traction gives weakness immediately on waking, not after a delay of days preceded by severe pain.' },
          { text: 'Herpes zoster radiculitis', correct: false, feedback: 'Zoster can cause segmental motor weakness, but expect a dermatomal rash and a single-root pattern.' },
        ],
      },
    ],
    answer: {
      level: 'plexus',
      side: 'left',
      site: 'Multifocal left brachial plexus branches (suprascapular, long thoracic, axillary, musculocutaneous) - upper plexus predominant',
      preset: 'upper-trunk-l',
      etiology: 'inflammatory',
    },
    explanation:
      'The history is the diagnosis: abrupt, severe, non-mechanical shoulder pain followed, as the pain subsides, by weakness and wasting. The exam shows LMN weakness in muscles of several nerves (suprascapular, long thoracic, axillary, musculocutaneous) while sparing the rhomboids. Because the dorsal scapular nerve leaves the C5 root before the plexus, a C5 radiculopathy would weaken the rhomboids; and because the long thoracic nerve arises from roots C5-C7 before the upper trunk, a pure upper-trunk (Erb) lesion would spare serratus anterior. A pattern that obeys neither a root nor a single trunk, with this pain profile, indicates neuralgic amyotrophy (Parsonage-Turner syndrome), a multifocal immune-mediated plexopathy.',
    findingMap: [
      { finding: 'Weak, wasted supraspinatus and infraspinatus', structure: 'Suprascapular nerve', why: 'A favored target in neuralgic amyotrophy; atrophy appears within weeks of axonal loss.' },
      { finding: 'Medial scapular winging', structure: 'Long thoracic nerve (serratus anterior)', why: 'Serratus holds the scapula to the chest wall; its nerve arises from C5-C7 roots, so its involvement means the process is not confined to the upper trunk.' },
      { finding: 'Rhomboids normal', structure: 'Dorsal scapular nerve (C5 root)', why: 'Sparing argues against a C5 root lesion.' },
      { finding: 'Deltoid weakness, lateral shoulder numbness', structure: 'Axillary nerve', why: 'Supplies deltoid and the upper lateral arm skin.' },
      { finding: 'Biceps weakness, reduced biceps reflex', structure: 'Musculocutaneous nerve', why: 'Supplies biceps; the reflex arc runs through it.' },
      { finding: 'Painless full neck movement', structure: 'Cervical roots not mechanically compressed', why: 'Radicular pain is usually provoked by neck extension/rotation (Spurling).' },
    ],
    differential: ['C5-C6 radiculopathy', 'Traumatic upper trunk (Erb) palsy', 'Rotator cuff tear', 'Neoplastic or radiation plexopathy', 'Hereditary neuralgic amyotrophy (SEPT9)'],
    pearls: [
      'Pain first, weakness as pain fades = neuralgic amyotrophy.',
      'Rhomboids (dorsal scapular) and serratus (long thoracic) are root-level branches: use them to separate root from trunk lesions.',
    ],
    source: [U_PLEXUS, U_CRAD, M_MONO],
  },
  {
    id: 'case-ascending-weakness-areflexia',
    title: 'Tingling toes, then legs that will not hold her up',
    module: 'm2-nerve-plexus',
    difficulty: 2,
    vignette:
      'A 29-year-old woman had an upper respiratory infection 2 weeks ago. Four days ago her toes and fingertips began tingling, followed by progressive leg weakness; today she cannot climb stairs and has deep low-back and thigh aching. She has no bladder or bowel problems.',
    exam: [
      'Hip flexion 3/5, ankle dorsiflexion 3/5, shoulder abduction 4/5, grip 4/5, symmetric',
      'Reflexes absent throughout (biceps, triceps, knee, ankle)',
      'Mild bilateral lower-motor-neuron facial weakness (cannot bury eyelashes, weak smile on both sides)',
      'Vibration mildly reduced at the toes; pinprick normal; no sensory level on the trunk',
      'Plantar responses flexor; normal anal tone',
      'Pupils equal and reactive; eye movements full; no ptosis',
      'Forced vital capacity 1.8 L (predicted 3.4 L); heart rate fluctuates between 60 and 125',
    ],
    steps: [
      {
        prompt: 'Step 1 - UMN or LMN?',
        options: [
          { text: 'LMN - generalized flaccid weakness with areflexia and facial diplegia', correct: true, feedback: 'Correct. Areflexia with flaccid weakness in all limbs and both faces is lower motor neuron. Bilateral facial weakness cannot be produced by a spinal cord lesion.' },
          { text: 'UMN - acute spinal cord lesion in spinal shock', correct: false, feedback: 'Spinal shock can cause areflexia, but a cord lesion would give a sensory level, sphincter dysfunction, and could not weaken the face.' },
          { text: 'Muscle - acute myositis', correct: false, feedback: 'Myositis preserves reflexes and causes no paresthesias.' },
        ],
      },
      {
        prompt: 'Step 2 - Which level of the LMN?',
        options: [
          { text: 'Polyradiculoneuropathy (roots and peripheral nerves)', correct: true, feedback: 'Correct. Proximal plus distal weakness, early areflexia, back/radicular pain, distal paresthesias and cranial nerve involvement indicate demyelination at the roots (proximal) and nerves (distal) - the pattern of Guillain-Barre syndrome.' },
          { text: 'Anterior horn cell (acute flaccid myelitis/poliovirus)', correct: false, feedback: 'Anterior horn disease is asymmetric and purely motor, often with CSF pleocytosis; it does not cause paresthesias or vibratory loss.' },
          { text: 'Neuromuscular junction (botulism or MG crisis)', correct: false, feedback: 'NMJ disorders preserve reflexes early, cause ptosis/ophthalmoparesis, and lack sensory symptoms. Botulism also dilates pupils and descends from the cranial nerves.' },
          { text: 'Length-dependent axonal polyneuropathy', correct: false, feedback: 'That is chronic, distal-first and does not weaken proximal muscles or the face within days.' },
        ],
      },
      {
        prompt: 'Step 3 - Which result supports the localization, and which finding is the immediate danger?',
        options: [
          { text: 'CSF: high protein with normal cell count; the danger is respiratory failure (FVC falling toward 20 mL/kg) and dysautonomia', correct: true, feedback: 'Correct. Inflamed roots leak protein into CSF without pleocytosis (albuminocytologic dissociation, may be normal in week 1). Nerve conduction shows demyelinating features. Monitor FVC/NIF serially and watch for arrhythmias and blood pressure swings; start IVIG or plasma exchange.' },
          { text: 'CSF: 150 white cells; the danger is seizures', correct: false, feedback: 'Marked pleocytosis argues against typical GBS and suggests infection (HIV, CMV, Lyme, West Nile) or lymphomatous infiltration.' },
          { text: 'MRI brain; the danger is herniation', correct: false, feedback: 'This is a peripheral disorder; the brain is not involved.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'bilateral',
      site: 'Spinal roots and peripheral nerves diffusely, including facial nerves (acute inflammatory demyelinating polyradiculoneuropathy)',
      preset: 'gbs-aidp',
      etiology: 'inflammatory',
    },
    explanation:
      'Symmetric, rapidly progressive (days) flaccid weakness with global areflexia after an infection indicates an acute polyradiculoneuropathy. The involvement of proximal muscles and early loss of reflexes reflect demyelination at the roots, where the blood-nerve barrier is weakest; distal paresthesias reflect nerve involvement; bilateral facial weakness shows cranial nerve roots are also affected. The absence of a sensory level and sphincter sparing exclude a cord lesion; sensory symptoms exclude anterior horn and NMJ disease. The emergency is the phrenic nerves and autonomic fibers: falling vital capacity and labile heart rate demand ICU-level monitoring.',
    findingMap: [
      { finding: 'Proximal and distal symmetric weakness', structure: 'Ventral roots and motor nerves', why: 'Multifocal demyelination causes conduction block in many fibers at once.' },
      { finding: 'Global areflexia', structure: 'Afferent and efferent reflex arcs (roots)', why: 'Conduction block and temporal dispersion abolish the synchronous volley needed for a reflex.' },
      { finding: 'Bilateral facial weakness', structure: 'Facial nerves (cranial roots)', why: 'Cranial nerves share the inflammatory process; a cord lesion cannot do this.' },
      { finding: 'Distal paresthesias, reduced toe vibration', structure: 'Large sensory fibers', why: 'Demyelination of long sensory axons.' },
      { finding: 'Low FVC', structure: 'Phrenic nerves (C3-C5) and intercostal nerves', why: 'Diaphragmatic weakness leads to respiratory failure.' },
      { finding: 'Heart rate swings', structure: 'Autonomic fibers', why: 'Dysautonomia is a major cause of death in GBS.' },
    ],
    differential: ['Acute transverse myelitis', 'Botulism', 'Myasthenic crisis', 'Tick paralysis', 'Acute flaccid myelitis', 'Critical illness neuropathy'],
    pearls: [
      'Areflexia + facial diplegia + no sensory level = think GBS, not cord.',
      'More than ~50 cells/mm3 in CSF should make you question GBS.',
    ],
    source: [H_GBS, U_WEAK_ED, U_POLYRAD, H_WEAK],
  },
  {
    id: 'case-smoker-hand-wasting-droopy-lid',
    title: 'Arm pain, a weak hand, and a droopy eyelid',
    module: 'm2-nerve-plexus',
    difficulty: 3,
    vignette:
      'A 64-year-old man with a 50 pack-year smoking history has 3 months of deep, aching left shoulder pain radiating down the inner arm and forearm to the little finger, worst at night. Over the last month he drops objects from his left hand. His wife says his left eyelid droops. He has lost 7 kg.',
    exam: [
      'Mild left ptosis (2 mm) and a smaller left pupil; anisocoria greater in dim light with dilation lag of the left pupil',
      'Reduced sweating over the left face and forehead',
      'Wasting of left hand intrinsics: first dorsal interosseous 3/5, abductor digiti minimi 3/5, abductor pollicis brevis 3/5',
      'Flexor pollicis longus 4/5, extensor indicis 4/5, FDP ring/little 4/5',
      'Reduced pinprick on the medial forearm and medial hand including the little finger',
      'Triceps, biceps, deltoid 5/5; biceps, brachioradialis, triceps reflexes 2+ and symmetric',
      'Legs normal; plantar responses flexor; no sensory level',
      'Supraclavicular fullness on the left',
    ],
    steps: [
      {
        prompt: 'Step 1 - Which peripheral element explains the hand findings?',
        options: [
          { text: 'C8-T1 fibers proximally (lower trunk or C8-T1 roots), not a single nerve', correct: true, feedback: 'Correct. Weakness spans ulnar (FDI, ADM), median (APB, FPL) and radial (extensor indicis) C8-T1 muscles, and sensory loss includes the medial forearm (medial antebrachial cutaneous nerve, T1). Only a lesion of the lower trunk or C8-T1 roots gathers all of these fibers.' },
          { text: 'Ulnar neuropathy at the elbow', correct: false, feedback: 'The ulnar nerve does not supply APB, FPL or extensor indicis, nor the medial forearm skin.' },
          { text: 'Combined median and ulnar neuropathies', correct: false, feedback: 'Two lesions would be needed and still would not explain extensor indicis weakness or medial forearm numbness - violating parsimony.' },
          { text: 'Motor neuron disease', correct: false, feedback: 'MND has no sensory loss and no pain.' },
        ],
      },
      {
        prompt: 'Step 2 - Classify the Horner syndrome.',
        options: [
          { text: 'Preganglionic (second-order) - with facial anhidrosis', correct: true, feedback: 'Correct. Sudomotor fibers to the face leave the sympathetic chain with the external carotid branches after the superior cervical ganglion. A lesion before that ganglion (chain at the lung apex, stellate ganglion, T1 ventral root) removes facial sweating; a postganglionic lesion along the internal carotid largely spares it.' },
          { text: 'Central (first-order)', correct: false, feedback: 'First-order Horner comes from hypothalamus, brainstem or cervical cord lesions and is accompanied by CNS signs (e.g. Wallenberg). None here.' },
          { text: 'Postganglionic (third-order), as in carotid dissection', correct: false, feedback: 'Carotid dissection causes a painful postganglionic Horner with spared facial sweating, sometimes lower cranial nerve palsies - not a C8-T1 plexopathy.' },
        ],
      },
      {
        prompt: 'Step 3 - Which single lesion explains both the plexopathy and the Horner syndrome?',
        options: [
          { text: 'Apical lung (superior sulcus) tumor invading the lower trunk and the paravertebral sympathetic chain/stellate ganglion', correct: true, feedback: 'Correct. The lower trunk lies just above the pleural apex beside the cervicothoracic sympathetic chain; a Pancoast tumor involves both. Severe pain from chest wall and plexus invasion is typical.' },
          { text: 'C8 disc herniation', correct: false, feedback: 'Disc disease gives mechanical neck pain and a single root pattern, rarely Horner syndrome, and does not explain weight loss.' },
          { text: 'Cervical syringomyelia', correct: false, feedback: 'A syrinx can cause hand wasting and a (central) Horner, but with dissociated cape-like pain/temperature loss and UMN signs in the legs, usually without severe pain.' },
          { text: 'Neurogenic thoracic outlet syndrome', correct: false, feedback: 'True neurogenic TOS involves the lower trunk (often T1 > C8, thenar wasting) but is slowly progressive in young women, painless or mildly painful, without Horner or weight loss.' },
        ],
      },
      {
        prompt: 'Step 4 - Next test?',
        options: [
          { text: 'CT chest and MRI of the brachial plexus/lung apex', correct: true, feedback: 'Correct. Apical tumors are easily missed on a chest radiograph; MRI defines plexus, vertebral and foraminal invasion (epidural extension can threaten the cord).' },
          { text: 'MRI brain with diffusion', correct: false, feedback: 'No CNS signs are present.' },
          { text: 'Ulnar nerve conduction study only', correct: false, feedback: 'An EMG/NCS can confirm a lower trunk pattern (low ulnar and medial antebrachial cutaneous sensory responses) but imaging of the apex is the critical next step.' },
        ],
      },
    ],
    answer: {
      level: 'plexus',
      side: 'left',
      site: 'Left lower trunk of the brachial plexus (C8-T1) and the adjacent cervicothoracic sympathetic chain at the lung apex',
      preset: 'lower-trunk-l',
      etiology: 'neoplastic',
    },
    explanation:
      'The hand weakness crosses three nerve territories (ulnar, median, radial) but stays within C8-T1, and sensory loss includes the medial forearm supplied by T1 via the medial antebrachial cutaneous nerve: this localizes to the lower trunk (or the C8-T1 roots). A Horner syndrome with facial anhidrosis is preganglionic, meaning the sympathetic chain is affected before the superior cervical ganglion. Both structures meet at the lung apex, so one lesion - a superior sulcus (Pancoast) tumor - explains everything. A postganglionic Horner (e.g. carotid dissection) would spare facial sweating and would not come with a plexopathy.',
    findingMap: [
      { finding: 'Weak FDI, ADM, APB, FPL, extensor indicis', structure: 'Lower trunk (C8-T1)', why: 'Only the lower trunk/C8-T1 roots carry fibers to ulnar, median and radial C8-T1 muscles together.' },
      { finding: 'Medial forearm and little finger numbness', structure: 'Lower trunk / medial cord sensory fibers (medial antebrachial cutaneous, ulnar)', why: 'Medial forearm skin is T1; its loss excludes an ulnar nerve lesion.' },
      { finding: 'Ptosis and miosis with dilation lag', structure: 'Oculosympathetic pathway', why: 'Loss of sympathetic tone to Muller muscle (ptosis) and iris dilator (miosis, slow dilation in dark).' },
      { finding: 'Facial anhidrosis', structure: 'Preganglionic sympathetic chain/stellate ganglion', why: 'Facial sudomotor fibers are lost when the lesion is before the superior cervical ganglion.' },
      { finding: 'Night pain, weight loss, smoker', structure: 'Apical lung tumor infiltrating chest wall and plexus', why: 'Neoplastic plexopathy is typically painful and progressive.' },
    ],
    differential: ['C8 radiculopathy', 'Ulnar neuropathy', 'Radiation plexopathy (painless, upper plexus, myokymia)', 'Neurogenic thoracic outlet syndrome', 'Syringomyelia'],
    pearls: [
      'Painful lower plexopathy + Horner in a smoker = Pancoast until proven otherwise.',
      'Neoplastic plexopathy tends to be painful and lower trunk; radiation plexopathy tends to be painless and upper trunk.',
    ],
    source: [U_PLEXUS, U_HORNER, U_ANISO, U_UE],
  },
  // =====================================================================================
  // m3 - ROOTS
  // =====================================================================================
  {
    id: 'case-foot-drop-after-lifting',
    title: 'Back pain followed by a slapping foot',
    module: 'm3-roots',
    difficulty: 2,
    vignette:
      'A 47-year-old warehouse worker felt a pop in his low back while lifting a box. Pain shot down the left buttock, lateral thigh and lateral calf to the top of the foot, and is worse with coughing. Three days later his left foot began to slap when he walks. No bladder or bowel change, no saddle numbness.',
    exam: [
      'Left ankle dorsiflexion 3/5, extensor hallucis longus 2/5, ankle eversion 3/5',
      'Left ankle inversion (tibialis posterior) 3/5',
      'Left hip abduction (gluteus medius) 4/5',
      'Plantar flexion, knee extension, and hip flexion 5/5',
      'Reduced pinprick over the dorsum of the foot including the first web space and the lateral calf',
      'Knee and ankle reflexes 2+ and symmetric; left medial hamstring reflex reduced',
      'Straight-leg raise positive on the left at 40 degrees',
      'No Tinel sign at the fibular head; perianal sensation and anal tone normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Is the foot drop UMN or LMN?',
        options: [
          { text: 'LMN - flaccid, with a radicular pain pattern and a reduced segmental reflex', correct: true, feedback: 'Correct. Weakness in a root/nerve pattern with a reduced medial hamstring reflex and no hyperreflexia or Babinski sign points to the lower motor neuron.' },
          { text: 'UMN - parasagittal (leg) motor cortex', correct: false, feedback: 'A parasagittal lesion can cause a painless foot drop, but with brisk reflexes, a Babinski sign and no dermatomal pain or sensory loss.' },
          { text: 'Muscle', correct: false, feedback: 'Myopathy does not cause radicular pain or dermatomal sensory loss.' },
        ],
      },
      {
        prompt: 'Step 2 - Common fibular (peroneal) nerve or L5 root? Which muscle decides?',
        options: [
          { text: 'Weak ankle inversion (tibialis posterior) and hip abduction (gluteus medius)', correct: true, feedback: 'Correct. Tibialis posterior is L5 via the tibial nerve and gluteus medius is L5 via the superior gluteal nerve; neither is supplied by the fibular nerve. Their weakness places the lesion proximal to both - at the L5 root. In a fibular palsy at the fibular head, inversion is normal (test it with the foot passively dorsiflexed).' },
          { text: 'Weak ankle dorsiflexion', correct: false, feedback: 'Tibialis anterior is weak in both a fibular neuropathy and an L5 radiculopathy; it does not discriminate.' },
          { text: 'Weak eversion', correct: false, feedback: 'Peroneus longus/brevis (superficial fibular, L5-S1) are weak in both.' },
          { text: 'First web space numbness', correct: false, feedback: 'The deep fibular nerve and the L5 dermatome both include the first web space.' },
        ],
      },
      {
        prompt: 'Step 3 - Which disc most likely compresses the left L5 root?',
        options: [
          { text: 'Left paracentral (posterolateral) L4-L5 disc herniation', correct: true, feedback: 'Correct. In the lumbar spine a paracentral herniation compresses the traversing root - the one that exits one level below. At L4-L5 that is L5. A far-lateral (foraminal) L4-L5 herniation would instead hit the exiting L4 root.' },
          { text: 'L5-S1 paracentral disc herniation', correct: false, feedback: 'This compresses the traversing S1 root: weak plantar flexion, lateral foot numbness, and a reduced ankle reflex.' },
          { text: 'L3-L4 paracentral disc herniation', correct: false, feedback: 'This compresses L4: weak knee extension/ankle dorsiflexion with a reduced knee reflex and medial leg numbness.' },
          { text: 'Conus medullaris compression at L1', correct: false, feedback: 'Conus lesions produce early bilateral sacral/sphincter signs, not a unilateral L5 picture.' },
        ],
      },
      {
        prompt: 'Step 4 - Which new finding would make this a surgical emergency?',
        options: [
          { text: 'Saddle anesthesia, urinary retention, or bilateral leg symptoms', correct: true, feedback: 'Correct. These suggest a cauda equina syndrome from a large central herniation and require emergent MRI and decompression.' },
          { text: 'Pain worse with coughing', correct: false, feedback: 'Typical for disc-related radicular pain; not by itself a red flag.' },
          { text: 'Positive straight-leg raise', correct: false, feedback: 'Indicates root tension (L5/S1) but is expected here.' },
        ],
      },
    ],
    answer: {
      level: 'root',
      side: 'left',
      site: 'Left L5 nerve root, compressed by a left paracentral L4-L5 disc herniation',
      preset: 'root-l5-l',
      etiology: 'compressive',
    },
    explanation:
      'Foot drop has three main LMN localizations: the common fibular nerve at the fibular head, the sciatic nerve (fibular division), and the L5 root. They are separated by muscles that share the L5 root but not the fibular nerve: tibialis posterior (inversion, tibial nerve) and gluteus medius (hip abduction, superior gluteal nerve). When these are weak, the lesion is at the root. Radicular pain provoked by coughing, a positive straight-leg raise, and a dermatomal sensory loss down the lateral leg to the dorsum of the foot support L5 radiculopathy. Because there is no reliable L5 reflex, the medial hamstring reflex is a useful adjunct.',
    findingMap: [
      { finding: 'Weak dorsiflexion and EHL', structure: 'L5 myotome (deep fibular nerve muscles)', why: 'EHL is the most L5-dependent muscle; dorsiflexion weakness causes the slapping gait.' },
      { finding: 'Weak inversion', structure: 'Tibialis posterior (L5, tibial nerve)', why: 'Not fibular-innervated; its weakness excludes a fibular neuropathy.' },
      { finding: 'Weak hip abduction', structure: 'Gluteus medius (L5, superior gluteal nerve)', why: 'Branch arises from the sacral plexus proximal to the sciatic nerve; weakness points to the root.' },
      { finding: 'Pain down lateral leg worse with cough', structure: 'Inflamed, compressed L5 root', why: 'Raised intraspinal pressure with cough increases root compression.' },
      { finding: 'Reduced medial hamstring reflex', structure: 'L5 reflex arc', why: 'The medial hamstring reflex is mediated mainly by L5.' },
    ],
    differential: ['Common fibular neuropathy at the fibular head', 'Sciatic neuropathy', 'Lumbosacral plexopathy', 'Parasagittal cortical lesion', 'Motor neuron disease'],
    pearls: [
      'Foot drop: always test inversion and hip abduction. Both normal = fibular nerve; both weak = L5 root.',
      'Lumbar paracentral discs hit the root numbered for the lower vertebra (L4-L5 -> L5).',
    ],
    source: [U_LRAD, U_LE, M_DISK],
  },
  {
    id: 'case-saddle-numbness-retention',
    title: 'Sciatica in both legs and a full bladder',
    module: 'm3-roots',
    difficulty: 3,
    vignette:
      'A 41-year-old man has had 5 days of severe low back pain radiating down both legs, left worse than right, after moving furniture. Yesterday he noticed numbness "around his bottom" when wiping; today he has not passed urine for 12 hours.',
    exam: [
      'Left ankle plantar flexion 3/5 and EHL 3/5; right ankle plantar flexion 4/5; hip flexion and knee extension 5/5 bilaterally',
      'Knee reflexes 2+ and symmetric; ankle reflexes absent bilaterally',
      'Reduced pinprick in the perianal/saddle area (S3-S5), left more than right, extending down the posterior left thigh and lateral left foot',
      'Reduced anal sphincter tone; absent anal wink',
      'Bladder scan: 900 mL',
      'Plantar responses flexor; no clonus; no sensory level on the trunk',
      'Upper limbs normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Are the leg signs UMN or LMN?',
        options: [
          { text: 'LMN - flaccid weakness, absent ankle reflexes, flexor plantars', correct: true, feedback: 'Correct. Areflexia and flexor plantar responses without spasticity indicate lower motor neuron (root) involvement.' },
          { text: 'UMN - thoracic cord compression', correct: false, feedback: 'Thoracic cord compression gives a truncal sensory level, brisk reflexes and Babinski signs (after the acute phase), not saddle-confined LMN signs.' },
          { text: 'Cannot be determined', correct: false, feedback: 'Reflexes and plantars clearly indicate LMN.' },
        ],
      },
      {
        prompt: 'Step 2 - Conus medullaris or cauda equina?',
        options: [
          { text: 'Cauda equina - severe radicular pain, asymmetric deficits, purely LMN', correct: true, feedback: 'Correct. The cauda equina is a bundle of roots, so lesions produce asymmetric multi-root deficits with prominent radicular pain. A conus lesion (cord tissue) gives early, symmetric saddle and sphincter loss, less radicular pain, and may combine UMN and LMN signs.' },
          { text: 'Conus medullaris - sphincter involvement is present', correct: false, feedback: 'Sphincter failure occurs in both; it is the early, symmetric, relatively painless sphincter/saddle onset that suggests conus. Here pain and asymmetry dominate.' },
          { text: 'Bilateral sciatic neuropathies', correct: false, feedback: 'Sciatic nerves do not carry S2-S5 fibers to the perineum and sphincters; saddle anesthesia implies the sacral roots.' },
          { text: 'Lumbosacral plexopathy', correct: false, feedback: 'A plexopathy is usually unilateral and spares sphincters and the paraspinal region.' },
        ],
      },
      {
        prompt: 'Step 3 - At what vertebral level is the compression?',
        options: [
          { text: 'Large central disc herniation at L4-L5 compressing the L5 and sacral roots', correct: true, feedback: 'Correct. Knee reflexes (L3-L4) and hip/knee strength are spared, while L5 (EHL) and S1-S5 functions are lost. A central L4-L5 disc catches the L5 and all sacral roots descending in the thecal sac.' },
          { text: 'T12-L1 (conus level)', correct: false, feedback: 'The conus ends around L1-L2 in adults; a lesion there would be expected to produce conus features, not asymmetric root pain.' },
          { text: 'L2-L3', correct: false, feedback: 'Compression here would also involve L3/L4 roots, weakening knee extension and abolishing knee reflexes.' },
          { text: 'C5-C6', correct: false, feedback: 'Cervical lesions give UMN signs in the legs.' },
        ],
      },
      {
        prompt: 'Step 4 - Management?',
        options: [
          { text: 'Emergency MRI of the lumbosacral spine and urgent surgical decompression', correct: true, feedback: 'Correct. Early decompression of cauda equina syndrome (especially before established painless retention) gives the best chance of sphincter recovery.' },
          { text: 'Outpatient physiotherapy and analgesia', correct: false, feedback: 'Delay risks permanent bladder, bowel and sexual dysfunction.' },
          { text: 'Nerve conduction studies first', correct: false, feedback: 'Electrodiagnosis does not change urgent management.' },
        ],
      },
    ],
    answer: {
      level: 'root',
      side: 'bilateral',
      site: 'Cauda equina (L5-S5 roots) compressed by a large central L4-L5 disc herniation, left > right',
      preset: 'cauda-equina',
      etiology: 'compressive',
    },
    explanation:
      'Saddle anesthesia and urinary retention localize to the sacral segments or their roots. Distinguishing conus from cauda equina relies on what each contains: the conus is spinal cord (sacral segments, a tight cluster), so lesions cause early symmetric sacral sensory loss and sphincter failure with relatively little pain and sometimes UMN signs; the cauda equina is a long bundle of roots, so lesions produce severe radicular pain, asymmetric multi-root weakness and areflexia, with sphincter loss often later. Here, sparing of L3-L4 functions with involvement of L5 through S5 identifies the level of compression below the L4 roots.',
    findingMap: [
      { finding: 'Saddle (S3-S5) numbness', structure: 'Sacral roots in the cauda equina', why: 'Perineal skin is supplied by S3-S5 roots traveling centrally in the thecal sac.' },
      { finding: 'Urinary retention, lax anal tone', structure: 'S2-S4 parasympathetic and somatic roots', why: 'Detrusor (pelvic splanchnic) and external sphincter (pudendal) innervation are lost.' },
      { finding: 'Asymmetric weak plantar flexion and EHL', structure: 'S1 and L5 roots', why: 'Root bundle compressed unevenly by the disc.' },
      { finding: 'Absent ankle reflexes, normal knee reflexes', structure: 'S1 roots involved, L3-L4 spared', why: 'Defines the upper limit of the compression.' },
      { finding: 'Severe bilateral radicular pain', structure: 'Nerve roots (not cord)', why: 'Compressed roots generate radicular pain; conus lesions are often less painful.' },
    ],
    differential: ['Conus medullaris syndrome', 'Epidural metastasis or abscess', 'Epidural hematoma', 'Polyradiculopathy (CMV, carcinomatous)'],
    pearls: [
      'Conus: early symmetric sphincter/saddle, little pain, possible UMN signs. Cauda: pain, asymmetry, LMN only.',
      'Always ask about saddle sensation and voiding in a patient with sciatica.',
    ],
    source: [M_SCI, U_POLYRAD, U_LRAD, M_DISK],
  },
  // =====================================================================================
  // m4 - SPINAL CORD
  // =====================================================================================
  {
    id: 'case-stab-wound-back',
    title: 'A stab wound to the back',
    module: 'm4-spinal-cord',
    difficulty: 1,
    vignette:
      'A 24-year-old man was stabbed in the left mid-back 3 days ago. He could not move his left leg immediately afterward. He now says his right leg feels "numb to the shower temperature" although he can move it normally.',
    exam: [
      'Left leg 1/5 with brisk knee and ankle reflexes and a left Babinski sign',
      'Right leg 5/5; right reflexes normal; right plantar flexor',
      'Loss of vibration and joint position in the left foot and leg',
      'Loss of pinprick and temperature in the right leg and trunk up to about the T10 dermatome (umbilicus)',
      'Narrow band of loss of all sensation on the left at the T8 dermatome',
      'Arms: strength, reflexes, and sensation normal',
      'Cranial nerves normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - What level of the neuraxis?',
        options: [
          { text: 'Spinal cord (thoracic)', correct: true, feedback: 'Correct. A truncal sensory level with dissociated sensory loss (pain/temperature on one side, proprioception on the other) and normal arms localizes to the thoracic cord.' },
          { text: 'Contralateral (right) medial frontal cortex', correct: false, feedback: 'An ACA-territory lesion causes leg weakness but no truncal sensory level and no crossed pain/temperature loss.' },
          { text: 'Brainstem', correct: false, feedback: 'Brainstem lesions involve cranial nerves and the arm; both are normal.' },
          { text: 'Cauda equina', correct: false, feedback: 'Root lesions are LMN (areflexic); this leg is hyperreflexic with a Babinski sign.' },
        ],
      },
      {
        prompt: 'Step 2 - Which side of the cord is damaged?',
        options: [
          { text: 'Left hemicord', correct: true, feedback: 'Correct. Corticospinal tract and dorsal columns run ipsilaterally in the cord, so motor and proprioceptive loss are on the side of the lesion (left). Spinothalamic fibers have already crossed, so pain/temperature loss is contralateral (right).' },
          { text: 'Right hemicord', correct: false, feedback: 'Right-sided pain/temperature loss reflects the crossed spinothalamic tract on the left.' },
          { text: 'Both sides equally', correct: false, feedback: 'The deficits are clearly asymmetric and complementary.' },
        ],
      },
      {
        prompt: 'Step 3 - At which segment is the lesion?',
        options: [
          { text: 'T8', correct: true, feedback: 'Correct. The band of total sensory loss on the left at T8 marks the damaged dorsal horn and entering root fibers. The contralateral spinothalamic level is lower (about T10) because fibers ascend one or two segments before crossing in the anterior white commissure.' },
          { text: 'T10', correct: false, feedback: 'The contralateral pinprick level underestimates the lesion level by 1-2 segments because of oblique crossing.' },
          { text: 'T4', correct: false, feedback: 'A T4 lesion would produce a sensory level near the nipple line.' },
          { text: 'L1', correct: false, feedback: 'An L1 lesion could not produce a sensory level at the umbilicus or above.' },
        ],
      },
    ],
    answer: {
      level: 'spinal-cord',
      side: 'left',
      site: 'Left hemisection of the thoracic cord at T8 (Brown-Sequard syndrome)',
      preset: 'brown-sequard-t8-l',
      etiology: 'traumatic',
    },
    explanation:
      'Brown-Sequard syndrome is the clearest demonstration of where tracts cross. Corticospinal fibers decussate in the medulla and dorsal-column fibers ascend ipsilaterally to cross in the medulla, so a left cord lesion causes left UMN weakness and left loss of vibration/position below the lesion. Spinothalamic fibers cross within one or two segments of entry, so pain and temperature are lost on the opposite side, with a level a little below the lesion. At the lesion segment, destruction of the entering root and dorsal horn produces a band of total ipsilateral sensory loss (sometimes with segmental LMN signs).',
    findingMap: [
      { finding: 'Left leg weakness, brisk reflexes, Babinski', structure: 'Left lateral corticospinal tract', why: 'The tract has already crossed in the medulla and descends ipsilaterally in the cord.' },
      { finding: 'Left loss of vibration and position', structure: 'Left dorsal columns (fasciculus gracilis)', why: 'Dorsal columns ascend ipsilaterally until the medulla.' },
      { finding: 'Right pain/temperature loss up to T10', structure: 'Left lateral spinothalamic tract', why: 'Carries already-crossed fibers from the right; level lies 1-2 segments below the lesion.' },
      { finding: 'Left band of total sensory loss at T8', structure: 'Left T8 dorsal root entry zone and dorsal horn', why: 'Marks the actual segment of injury.' },
    ],
    differential: ['Partial transection', 'Epidural hematoma', 'Demyelinating partial myelitis'],
    pearls: [
      'Motor and proprioception: same side; pain/temperature: opposite side.',
      'The crossed pinprick level sits 1-2 segments below the true lesion.',
    ],
    source: [M_SCI, M_CORD, U_CORD_ANAT],
  },
  {
    id: 'case-fall-forward-hands-weak',
    title: 'An older man falls and cannot use his hands',
    module: 'm4-spinal-cord',
    difficulty: 2,
    vignette:
      'A 74-year-old man with long-standing neck stiffness trips and falls forward, striking his forehead on the pavement. He did not lose consciousness. Immediately his hands feel weak and burning, and he cannot grip a cup. He can stand with help. CT of the cervical spine shows multilevel spondylosis without fracture.',
    exam: [
      'Forehead abrasion',
      'Grip 1/5 and finger extension 2/5 bilaterally; deltoids 3/5; biceps 4/5',
      'Legs: hip flexion 4/5, ankle dorsiflexion 4+/5',
      'Burning dysesthesia in both hands and forearms; patchy reduced pinprick in the arms',
      'Perianal pinprick and light touch preserved (sacral sparing)',
      'Urinary retention requiring catheterization',
      'Biceps reflexes depressed; knee and ankle reflexes brisk with bilateral Babinski signs',
      'Facial strength and sensation normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Level of the neuraxis?',
        options: [
          { text: 'Cervical spinal cord', correct: true, feedback: 'Correct. Four-limb weakness with UMN signs in the legs, bladder involvement and a normal face localizes to the cervical cord.' },
          { text: 'Bilateral cerebral hemispheres', correct: false, feedback: 'Bilateral hemispheric lesions would usually alter cognition or speech and involve the face.' },
          { text: 'Brainstem', correct: false, feedback: 'Cranial nerves are normal.' },
          { text: 'Bilateral brachial plexopathy', correct: false, feedback: 'Plexus lesions cannot explain leg UMN signs or urinary retention.' },
        ],
      },
      {
        prompt: 'Step 2 - Which cord syndrome?',
        options: [
          { text: 'Central cord syndrome', correct: true, feedback: 'Correct. Weakness much greater in the arms (especially hands) than legs, variable sensory loss, bladder dysfunction and sacral sparing in an older person with spondylosis after a hyperextension injury is the classic picture.' },
          { text: 'Anterior cord syndrome', correct: false, feedback: 'Anterior cord injury gives dense paralysis and pain/temperature loss below the level with preserved proprioception, without the arm-greater-than-leg gradient.' },
          { text: 'Brown-Sequard syndrome', correct: false, feedback: 'Deficits here are bilateral and roughly symmetric, not hemicord.' },
          { text: 'Complete transection', correct: false, feedback: 'Sacral sparing and partial leg strength indicate an incomplete injury.' },
        ],
      },
      {
        prompt: 'Step 3 - Why are the hands so much weaker than the legs?',
        options: [
          { text: 'Injury centered on the cervical cord damages the lateral corticospinal tract and segmental gray matter; hand dexterity depends heavily on corticospinal input', correct: true, feedback: 'Correct. Current pathologic/MRI evidence suggests central cord syndrome reflects damage to the lateral corticospinal tract, which matters most for distal (hand) function, plus local gray matter injury at C5-C8. The older idea of a strict somatotopic lamination (arm fibers medial) is no longer considered the main explanation.' },
          { text: 'Arm fibers are always medial in the corticospinal tract', correct: false, feedback: 'This classic teaching is not supported in humans; the deficit reflects distal limb dependence on corticospinal input and gray matter injury.' },
          { text: 'The brachial plexus was stretched in the fall', correct: false, feedback: 'Plexus injury would not cause leg UMN signs or bladder dysfunction.' },
        ],
      },
      {
        prompt: 'Step 4 - Mechanism?',
        options: [
          { text: 'Hyperextension pinches a narrowed canal between anterior osteophyte-disc bars and infolded ligamentum flavum', correct: true, feedback: 'Correct. In spondylotic canals, extension buckles the ligamentum flavum inward and compresses the cord without any fracture.' },
          { text: 'Anterior spinal artery embolism', correct: false, feedback: 'ASA infarction is sudden and not related to a fall; it spares proprioception and does not favor the hands.' },
          { text: 'Vertebral body fracture with retropulsion', correct: false, feedback: 'CT showed no fracture.' },
        ],
      },
    ],
    answer: {
      level: 'spinal-cord',
      side: 'bilateral',
      site: 'Central cervical cord (C5-C7 segments) with lateral corticospinal tract involvement',
      preset: 'central-cord-c5-c7',
      etiology: 'traumatic',
    },
    explanation:
      'Disproportionate arm (especially hand) weakness, bladder dysfunction and variable sensory loss below the level, with sacral sparing, define central cord syndrome. It typically occurs in older people with cervical spondylosis who hyperextend the neck in a fall: the cord is squeezed between anterior osteophyte-disc complexes and the infolded ligamentum flavum. Gray matter damage at the injured segments causes LMN signs and burning dysesthesias in the arms, while corticospinal injury produces UMN signs below. Prognosis is relatively favorable, with the legs and bladder typically recovering before the hands.',
    findingMap: [
      { finding: 'Hands much weaker than legs', structure: 'Lateral corticospinal tracts at cervical levels + segmental gray matter', why: 'Distal hand function depends most on corticospinal input; anterior horn injury at C6-C8 adds LMN weakness.' },
      { finding: 'Depressed biceps reflexes', structure: 'C5-C6 gray matter (reflex arc)', why: 'Segmental gray matter damage interrupts the reflex at the lesion level.' },
      { finding: 'Burning dysesthesia in arms', structure: 'Central gray / dorsal horns and crossing spinothalamic fibers', why: 'Central injury irritates pain pathways at the injured segments.' },
      { finding: 'Sacral sparing', structure: 'Outer (sacral) fibers of the spinothalamic tract', why: 'In the spinothalamic tract, sacral fibers lie most laterally, farthest from a central injury; sparing marks an incomplete lesion.' },
      { finding: 'Brisk leg reflexes, Babinski, retention', structure: 'Descending corticospinal and autonomic pathways', why: 'Interruption above the lumbosacral segments produces UMN signs and bladder dysfunction.' },
    ],
    differential: ['Anterior cord syndrome', 'Acute cervical disc herniation', 'Bilateral brachial plexus injury', 'Epidural hematoma'],
    pearls: [
      'Older patient + spondylosis + forehead abrasion + weak hands = central cord syndrome.',
      'No fracture does not mean no cord injury: get MRI.',
    ],
    source: [M_SCI, M_CORD, U_CORD_ANAT],
  },
  {
    id: 'case-paraplegia-after-aortic-repair',
    title: 'Legs that will not move after aortic surgery',
    module: 'm4-spinal-cord',
    difficulty: 2,
    vignette:
      'A 69-year-old man undergoes open repair of a thoracoabdominal aortic aneurysm with a period of intraoperative hypotension. On waking the next morning he cannot move his legs. He has no back pain.',
    exam: [
      'Legs 0/5, flaccid, areflexic; plantar responses mute',
      'Loss of pinprick and temperature below the T6 dermatome (xiphoid) bilaterally',
      'Vibration and joint position normal in the toes and ankles',
      'Light touch partly preserved',
      'Urinary retention',
      'Arms 5/5 with normal reflexes',
      'Cranial nerves and mental status normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Level of the neuraxis?',
        options: [
          { text: 'Thoracic spinal cord', correct: true, feedback: 'Correct. Paraplegia with a truncal sensory level and retention, with normal arms, is a thoracic cord lesion. Flaccidity and areflexia are spinal shock, not LMN disease.' },
          { text: 'Bilateral anterior cerebral artery territories', correct: false, feedback: 'Bilateral ACA infarcts can cause leg weakness and incontinence but no truncal sensory level and would alter behavior.' },
          { text: 'Critical illness polyneuropathy', correct: false, feedback: 'Neuropathy does not produce a sharp sensory level on the trunk and does not spare proprioception.' },
          { text: 'Cauda equina', correct: false, feedback: 'A sensory level at T6 is above the cauda equina.' },
        ],
      },
      {
        prompt: 'Step 2 - Which part of the cord is involved?',
        options: [
          { text: 'Anterior two-thirds, sparing the dorsal columns', correct: true, feedback: 'Correct. Loss of motor function and pain/temperature with preserved vibration and position is the anterior cord syndrome. The anterior spinal artery supplies the anterior horns, corticospinal and spinothalamic tracts; the dorsal columns are supplied by the paired posterior spinal arteries.' },
          { text: 'Dorsal columns only', correct: false, feedback: 'Dorsal columns are precisely what is spared here.' },
          { text: 'Central cord', correct: false, feedback: 'Central cord syndrome favors the arms and occurs in the cervical cord.' },
          { text: 'Complete transection', correct: false, feedback: 'Preserved proprioception means the posterior cord is intact.' },
        ],
      },
      {
        prompt: 'Step 3 - Which vessel is responsible?',
        options: [
          { text: 'Anterior spinal artery, deprived of flow from the artery of Adamkiewicz (great anterior radiculomedullary artery)', correct: true, feedback: 'Correct. The thoracolumbar ASA depends on a dominant radiculomedullary feeder, usually arising on the left between T9 and L2 from an intercostal or lumbar artery. Aortic repair can exclude it, and hypotension worsens ischemia in the poorly collateralized thoracic cord.' },
          { text: 'Posterior spinal arteries', correct: false, feedback: 'Posterior spinal artery ischemia would affect dorsal columns - the spared structures.' },
          { text: 'Vertebral artery', correct: false, feedback: 'Vertebral arteries feed the cervical ASA; a thoracic level with an aortic operation points lower.' },
        ],
      },
      {
        prompt: 'Step 4 - The legs are flaccid and areflexic. What will happen over the following weeks?',
        options: [
          { text: 'Spasticity, hyperreflexia and Babinski signs will emerge as spinal shock resolves', correct: true, feedback: 'Correct. Acute cord lesions initially depress segmental reflexes below the lesion (spinal shock); UMN signs appear over days to weeks. Do not misread acute areflexia as LMN disease. If the infarct extends to the lumbosacral gray matter, some LMN features can persist.' },
          { text: 'Permanent flaccidity because the anterior horns are destroyed at all levels', correct: false, feedback: 'A mid-thoracic infarct destroys anterior horns only at the infarcted segments; below it the reflex arcs are intact but disinhibited.' },
          { text: 'Areflexia proves a peripheral nerve process', correct: false, feedback: 'The sensory level and dissociated sensory loss prove a cord lesion.' },
        ],
      },
    ],
    answer: {
      level: 'spinal-cord',
      side: 'bilateral',
      site: 'Anterior two-thirds of the thoracic cord (anterior spinal artery territory), level about T6',
      preset: 'anterior-cord-asa-t6',
      etiology: 'ischemic',
      vessel: 'Anterior spinal artery via the artery of Adamkiewicz (great anterior radiculomedullary artery)',
    },
    explanation:
      'Sudden paraplegia with loss of pain and temperature below a thoracic level, retention, and preserved vibration and proprioception is anterior cord syndrome. The front two-thirds of the cord (anterior horns, lateral corticospinal and spinothalamic tracts) depends on the anterior spinal artery; the dorsal columns get blood from the posterior spinal arteries and survive. The thoracic cord relies on few radiculomedullary feeders, the largest being the artery of Adamkiewicz from the lower thoracic/upper lumbar aorta, which explains the vulnerability to aortic surgery, dissection and hypotension. The initial flaccid areflexia is spinal shock.',
    findingMap: [
      { finding: 'Flaccid paraplegia', structure: 'Bilateral lateral corticospinal tracts (+ anterior horns at the infarct level)', why: 'Both lie in ASA territory; flaccidity is spinal shock acutely.' },
      { finding: 'Pain/temperature loss below T6', structure: 'Bilateral spinothalamic tracts and anterior white commissure', why: 'In the anterolateral cord supplied by the ASA.' },
      { finding: 'Vibration/position preserved', structure: 'Dorsal columns', why: 'Supplied by the posterior spinal arteries.' },
      { finding: 'Urinary retention', structure: 'Descending autonomic pathways', why: 'Interrupted above the sacral micturition center.' },
    ],
    differential: ['Epidural hematoma', 'Aortic dissection', 'Transverse myelitis', 'Critical illness neuromyopathy'],
    pearls: [
      'Preserved vibration with dense paraplegia = anterior spinal artery.',
      'Spinal shock mimics LMN disease; the sensory level gives it away.',
    ],
    source: [U_CORD_INF, M_SCI, M_CORD, U_CORD_ANAT],
  },
  {
    id: 'case-tingling-feet-party-gas',
    title: 'Numb feet and falls in the shower',
    module: 'm4-spinal-cord',
    difficulty: 2,
    vignette:
      'A 23-year-old man has used recreational nitrous oxide canisters heavily for several months. Over 6 weeks he developed tingling in his feet, then his fingertips, and he has started to fall when he closes his eyes to wash his hair in the shower. He walks unsteadily in the dark.',
    exam: [
      'Vibration absent at the toes and ankles, reduced at the knees; joint position absent at the toes',
      'Romberg sign positive',
      'Hip flexion 4+/5 bilaterally; distal strength 5/5',
      'Knee reflexes 3+ with spread; ankle reflexes absent; bilateral Babinski signs',
      'Pinprick mildly reduced in the feet; no sensory level on the trunk',
      'Cognition normal; cranial nerves normal; no nystagmus',
      'Finger-nose and heel-shin accurate with eyes open',
    ],
    steps: [
      {
        prompt: 'Step 1 - Which pathways are involved?',
        options: [
          { text: 'Dorsal columns and lateral corticospinal tracts (plus peripheral nerves)', correct: true, feedback: 'Correct. Proprioceptive/vibratory loss with a positive Romberg (dorsal columns), brisk knees with Babinski signs (corticospinal) and absent ankle reflexes (superimposed neuropathy) is a combined pattern.' },
          { text: 'Cerebellum', correct: false, feedback: 'Cerebellar ataxia is present with eyes open and is not much worsened by eye closure; here coordination is accurate with eyes open and Romberg is positive - a sensory ataxia.' },
          { text: 'Length-dependent polyneuropathy alone', correct: false, feedback: 'A neuropathy explains the absent ankle jerks but not brisk knee reflexes and Babinski signs.' },
          { text: 'Dorsal root ganglia (sensory neuronopathy)', correct: false, feedback: 'Ganglionopathy causes non-length-dependent sensory ataxia with global areflexia and no UMN signs.' },
        ],
      },
      {
        prompt: 'Step 2 - Where do these pathways lie close together?',
        options: [
          { text: 'Posterior and lateral columns of the cervical and upper thoracic cord', correct: true, feedback: 'Correct. Subacute combined degeneration affects the dorsal columns first and then the lateral columns, maximal in the cervical and upper thoracic cord; MRI shows T2 hyperintensity in the dorsal columns (inverted-V sign on axial images).' },
          { text: 'Anterior two-thirds of the cord', correct: false, feedback: 'That is the ASA territory, which spares dorsal columns.' },
          { text: 'Central gray matter', correct: false, feedback: 'Central lesions cause segmental dissociated pain/temperature loss.' },
        ],
      },
      {
        prompt: 'Step 3 - Mechanism?',
        options: [
          { text: 'Functional vitamin B12 deficiency: nitrous oxide oxidizes the cobalt in cobalamin and inactivates methionine synthase', correct: true, feedback: 'Correct. Serum B12 can be normal; methylmalonic acid and homocysteine are elevated. Treat with B12 replacement and stop nitrous oxide.' },
          { text: 'Copper deficiency myelopathy', correct: false, feedback: 'A true phenocopy (from zinc excess or bariatric surgery), important to test for when B12 studies are normal, but the history here points to nitrous oxide.' },
          { text: 'Tabes dorsalis', correct: false, feedback: 'Neurosyphilis affects dorsal roots/columns with lightning pains and Argyll Robertson pupils, but no corticospinal signs.' },
          { text: 'Multiple sclerosis', correct: false, feedback: 'MS lesions are patchy and asymmetric; a symmetric dorsal-lateral column picture with a toxic exposure favors SCD.' },
        ],
      },
    ],
    answer: {
      level: 'spinal-cord',
      side: 'bilateral',
      site: 'Dorsal and lateral columns of the cervical/upper thoracic cord, with peripheral neuropathy (subacute combined degeneration)',
      preset: 'scd-b12',
      etiology: 'metabolic-toxic',
    },
    explanation:
      'Sensory ataxia with a positive Romberg localizes to large-fiber proprioceptive pathways; the coexistence of corticospinal signs (brisk knees, Babinski) shows the spinal cord is involved, and absent ankle jerks add a peripheral neuropathy. The combination of dorsal and lateral column disease is subacute combined degeneration. Vitamin B12 is required by methionine synthase and methylmalonyl-CoA mutase for myelin maintenance; nitrous oxide irreversibly oxidizes the cobalt of cobalamin, producing a functional deficiency even when serum B12 is normal.',
    findingMap: [
      { finding: 'Lost vibration/position, positive Romberg', structure: 'Dorsal columns (fasciculus gracilis > cuneatus)', why: 'Without proprioceptive input, balance depends on vision; closing the eyes unmasks the deficit.' },
      { finding: 'Brisk knee reflexes, Babinski signs', structure: 'Lateral corticospinal tracts', why: 'Demyelination of descending motor fibers.' },
      { finding: 'Absent ankle reflexes, distal pinprick loss', structure: 'Peripheral nerves', why: 'B12 deficiency also causes a length-dependent neuropathy, explaining the reflex paradox.' },
      { finding: 'Accurate finger-nose with eyes open', structure: 'Cerebellum intact', why: 'Ataxia is sensory, not cerebellar.' },
    ],
    differential: ['Copper deficiency myelopathy', 'Tabes dorsalis', 'Multiple sclerosis', 'HIV vacuolar myelopathy', 'Cervical spondylotic myelopathy'],
    pearls: [
      'Babinski signs with absent ankle jerks: think B12 (also copper, Friedreich ataxia, conus lesions).',
      'Measure methylmalonic acid and homocysteine; serum B12 can be falsely reassuring.',
    ],
    source: [M_VIT, U_CORD_DIS, M_MYELO, H_CORD],
  },
  {
    id: 'case-painless-burns-hands',
    title: 'Painless burns on both hands',
    module: 'm4-spinal-cord',
    difficulty: 3,
    vignette:
      'A 32-year-old woman notices that over 2 years she has repeatedly burned her fingers while cooking without feeling it. She has an aching neck and shoulders, increasing clumsiness of both hands, and recently stiff legs. Coughing provokes an occipital headache.',
    exam: [
      'Loss of pinprick and temperature over both shoulders, arms, and upper chest (C4-T4), with normal pinprick on the face and below T5',
      'Light touch, vibration and joint position normal in the arms and legs',
      'Wasting of the intrinsic hand muscles bilaterally (left > right); fasciculations absent',
      'Biceps, brachioradialis and triceps reflexes absent',
      'Leg tone mildly increased, knee reflexes 3+, bilateral Babinski signs',
      'Healed burn scars on the fingertips',
      'Downbeat nystagmus on lateral and downward gaze',
      'Facial sensation and strength normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Level of the neuraxis?',
        options: [
          { text: 'Cervical spinal cord', correct: true, feedback: 'Correct. Segmental LMN signs in the arms (wasting, areflexia) with UMN signs in the legs and a sensory deficit over cervical-upper thoracic dermatomes is a cervical cord lesion.' },
          { text: 'Bilateral brachial plexus', correct: false, feedback: 'Plexus lesions do not cause leg UMN signs or dissociated sensory loss.' },
          { text: 'Motor neuron disease', correct: false, feedback: 'MND does not cause sensory loss.' },
        ],
      },
      {
        prompt: 'Step 2 - Which part of the cord?',
        options: [
          { text: 'Central cord (anterior white commissure and anterior horns)', correct: true, feedback: 'Correct. Spinothalamic fibers cross in the anterior white commissure just in front of the central canal; a central lesion cuts them at the involved segments, producing a "suspended" cape-like loss of pain/temperature, while dorsal columns (light touch, vibration, position) are spared. Expansion into the anterior horns causes hand wasting and areflexia.' },
          { text: 'Dorsal columns', correct: false, feedback: 'Dorsal column lesions affect vibration and position, which are normal here.' },
          { text: 'Hemicord', correct: false, feedback: 'Findings are bilateral and segmental, not hemicord.' },
          { text: 'Lateral spinothalamic tracts bilaterally', correct: false, feedback: 'Lateral tract lesions cause pain/temperature loss everywhere below the level, not a suspended band with normal sensation below.' },
        ],
      },
      {
        prompt: 'Step 3 - Why is pinprick normal below T5?',
        options: [
          { text: 'Fibers from lower segments have already crossed and ascend in the lateral spinothalamic tracts outside the central lesion', correct: true, feedback: 'Correct. Only fibers crossing at the affected segments are cut. As a syrinx expands laterally it may later involve the lateral tracts (with sacral fibers outermost, last to be affected).' },
          { text: 'The lower body has a different pain pathway', correct: false, feedback: 'All pain/temperature uses the spinothalamic system; the difference is where fibers cross.' },
          { text: 'It reflects a second lesion', correct: false, feedback: 'One central lesion explains the suspended pattern.' },
        ],
      },
      {
        prompt: 'Step 4 - The downbeat nystagmus and cough headache suggest what associated abnormality?',
        options: [
          { text: 'Chiari I malformation with a cervical syrinx', correct: true, feedback: 'Correct. Tonsillar herniation at the foramen magnum disturbs CSF flow, a common cause of syringomyelia; cervicomedullary junction lesions produce downbeat nystagmus, and Valsalva-induced occipital headache is typical.' },
          { text: 'Cervical spondylotic myelopathy', correct: false, feedback: 'Spondylosis gives neck pain, root signs and myelopathy, but not a suspended dissociated sensory loss or downbeat nystagmus, and is uncommon at 32.' },
          { text: 'ALS', correct: false, feedback: 'No sensory loss occurs in ALS.' },
        ],
      },
    ],
    answer: {
      level: 'spinal-cord',
      side: 'bilateral',
      site: 'Central cervical cord C4-T4 (syrinx involving anterior white commissure and anterior horns) with Chiari I malformation',
      preset: 'syringomyelia',
    },
    explanation:
      'A cape-like, suspended loss of pain and temperature with preserved touch, vibration and position is the signature of a central cord lesion: spinothalamic fibers cross in the anterior white commissure next to the central canal and are interrupted only at the segments the cavity spans. Extension into the anterior horns produces wasting and areflexia in the arms (LMN at the level), and pressure on the lateral corticospinal tracts causes leg spasticity (UMN below). Painless burns are the classic history. Downbeat nystagmus and cough headache point to the cervicomedullary junction, identifying a Chiari I malformation as the likely cause of the syrinx.',
    findingMap: [
      { finding: 'Cape distribution pain/temperature loss (C4-T4)', structure: 'Anterior white commissure at C4-T4', why: 'Crossing spinothalamic fibers are cut only at involved segments.' },
      { finding: 'Preserved touch, vibration, position', structure: 'Dorsal columns', why: 'Lie posterior to the cavity and are spared early.' },
      { finding: 'Hand wasting, absent arm reflexes', structure: 'Anterior horns C5-T1', why: 'Expansion into ventral gray matter destroys motor neurons and reflex arcs.' },
      { finding: 'Leg spasticity, Babinski', structure: 'Lateral corticospinal tracts', why: 'Compression of descending tracts by the expanding syrinx.' },
      { finding: 'Downbeat nystagmus', structure: 'Cervicomedullary junction / flocculus', why: 'Classic localizing sign of a craniocervical junction lesion such as Chiari I.' },
    ],
    differential: ['Intramedullary tumor (ependymoma) with secondary syrinx', 'Cervical spondylotic myelopathy', 'ALS', 'Post-traumatic syrinx'],
    pearls: [
      'Dissociated, suspended sensory loss = central cord lesion.',
      'Painless burns of the hands are a classic presenting complaint of syringomyelia.',
    ],
    source: [M_CORD, U_CORD_ANAT, U_CORD_DIS, H_CORD],
  },
  // =====================================================================================
  // m5 - BRAINSTEM
  // =====================================================================================
  {
    id: 'case-droopy-eye-opposite-weakness',
    title: 'A drooping eyelid and weakness on the other side',
    module: 'm5-brainstem',
    difficulty: 1,
    vignette:
      'A 67-year-old man with hypertension, diabetes, and atrial fibrillation (not anticoagulated) suddenly develops double vision, a drooping right eyelid, and weakness of the left arm and leg while eating breakfast.',
    exam: [
      'Right complete ptosis; right pupil 6 mm and unreactive',
      'Right eye rests down and out; cannot adduct, elevate, or depress',
      'Left eye moves fully; vertical gaze of the left eye normal',
      'Left lower facial weakness with forehead spared',
      'Left arm and leg 2/5 with left Babinski sign',
      'Pinprick, vibration, and joint position intact on both sides',
      'No limb ataxia or tremor beyond that expected from weakness; alert and fluent',
    ],
    steps: [
      {
        prompt: 'Step 1 - One lesion or two?',
        options: [
          { text: 'One brainstem lesion causing crossed signs', correct: true, feedback: 'Correct. An ipsilateral cranial nerve palsy with contralateral hemiparesis is the hallmark of a brainstem lesion: the cranial nerve is damaged before it leaves, and the corticospinal tract is damaged above its decussation in the medulla.' },
          { text: 'Right orbital lesion plus a separate left hemispheric stroke', correct: false, feedback: 'A left hemispheric stroke would cause right-sided weakness. Even right hemisphere plus orbit means two lesions, violating parsimony when one brainstem lesion explains everything.' },
          { text: 'Right hemispheric stroke', correct: false, feedback: 'Hemispheric strokes do not cause a fascicular CN III palsy with a dilated pupil.' },
        ],
      },
      {
        prompt: 'Step 2 - Which level of the brainstem?',
        options: [
          { text: 'Midbrain', correct: true, feedback: 'Correct. The oculomotor nucleus and fascicles lie in the midbrain; CN III is the level-defining cranial nerve.' },
          { text: 'Pons', correct: false, feedback: 'Pontine crossed syndromes involve CN V, VI, or VII.' },
          { text: 'Medulla', correct: false, feedback: 'Medullary syndromes involve CN IX, X, XII and the nucleus ambiguus.' },
        ],
      },
      {
        prompt: 'Step 3 - Which side is the lesion on?',
        options: [
          { text: 'Right', correct: true, feedback: 'Correct. The cranial nerve deficit is ipsilateral to the lesion; the hemiparesis is contralateral because the corticospinal tract has not yet crossed.' },
          { text: 'Left', correct: false, feedback: 'The hemiparesis side is contralateral to a brainstem lesion; follow the cranial nerve.' },
          { text: 'Bilateral (midline) midbrain', correct: false, feedback: 'A bilateral lesion would produce bilateral signs (e.g. bilateral ptosis from the central caudal subnucleus, bilateral corticospinal signs). Here the CN III palsy is purely right-sided and the weakness purely left-sided.' },
        ],
      },
      {
        prompt: 'Step 4 - Precise site within the right midbrain?',
        options: [
          { text: 'Ventral midbrain: CN III fascicle passing through the cerebral peduncle (Weber syndrome)', correct: true, feedback: 'Correct. The CN III fascicles course ventrally through the medial cerebral peduncle, where corticospinal and corticobulbar fibers run; one ventral lesion hits both.' },
          { text: 'Red nucleus/superior cerebellar peduncle (Claude syndrome)', correct: false, feedback: 'A more dorsal tegmental lesion through the red nucleus gives CN III palsy with contralateral ataxia/tremor, not hemiparesis.' },
          { text: 'Red nucleus, substantia nigra and peduncle (Benedikt syndrome)', correct: false, feedback: 'Benedikt adds contralateral involuntary movements (tremor, chorea) to CN III palsy and hemiparesis; none are present.' },
          { text: 'Dorsal midbrain (Parinaud syndrome)', correct: false, feedback: 'Dorsal midbrain lesions cause upgaze palsy, light-near dissociation and convergence-retraction nystagmus, without hemiparesis.' },
        ],
      },
      {
        prompt: 'Step 5 - Which vessel?',
        options: [
          { text: 'Paramedian mesencephalic perforators from the proximal PCA/top of the basilar', correct: true, feedback: 'Correct. The ventromedial midbrain is supplied by perforators from the P1 segment and basilar bifurcation; small-vessel or embolic occlusion produces Weber syndrome.' },
          { text: 'Anterior choroidal artery', correct: false, feedback: 'AChA supplies the posterior limb of the internal capsule, optic tract and medial temporal lobe; it can cause hemiparesis but not CN III palsy.' },
          { text: 'PICA', correct: false, feedback: 'PICA supplies the lateral medulla and inferior cerebellum.' },
          { text: 'Middle cerebral artery', correct: false, feedback: 'MCA territory does not include the midbrain.' },
        ],
      },
    ],
    answer: {
      level: 'midbrain',
      side: 'right',
      site: 'Right ventral midbrain: CN III fascicle and cerebral peduncle (Weber syndrome)',
      preset: 'weber',
      etiology: 'ischemic',
      vessel: 'Paramedian mesencephalic perforators of the right P1 segment/basilar bifurcation',
    },
    explanation:
      'Crossed findings mean brainstem. The cranial nerve identifies both the level and side: a right CN III palsy places the lesion in the right midbrain. The oculomotor fascicles travel ventrally from the nucleus through the red nucleus and exit through the medial cerebral peduncle. A ventral lesion at that point damages the fascicle and the descending corticospinal/corticobulbar fibers, causing contralateral hemiparesis including lower face (Weber syndrome). More dorsal lesions involving the red nucleus and superior cerebellar peduncle fibers produce contralateral ataxia or tremor (Claude), and lesions spanning red nucleus, substantia nigra and peduncle combine involuntary movements and hemiparesis (Benedikt).',
    findingMap: [
      { finding: 'Right ptosis, dilated unreactive pupil', structure: 'Right CN III fascicle (levator and parasympathetic fibers)', why: 'All CN III functions are carried in the fascicle as it crosses the ventral midbrain.' },
      { finding: 'Right eye down and out', structure: 'Right CN III fascicle (MR, SR, IR, IO)', why: 'Unopposed lateral rectus (VI) and superior oblique (IV).' },
      { finding: 'Left hemiparesis with Babinski', structure: 'Right cerebral peduncle (corticospinal tract)', why: 'Fibers decussate in the caudal medulla, so a midbrain lesion weakens the opposite limbs.' },
      { finding: 'Left lower facial weakness', structure: 'Right corticobulbar fibers in the peduncle', why: 'The lower face receives mainly contralateral cortical input; the forehead is bilaterally innervated and spared.' },
      { finding: 'Intact sensation, no ataxia', structure: 'Medial lemniscus, spinothalamic tract and red nucleus spared', why: 'Lesion confined to the ventral midbrain.' },
    ],
    differential: ['Claude syndrome', 'Benedikt syndrome', 'Uncal herniation (CN III compression + peduncle)', 'Midbrain hemorrhage'],
    pearls: [
      'In crossed syndromes, the cranial nerve tells you the level and the side.',
      'Weber = peduncle; Claude = cerebellar (red nucleus/SCP); Benedikt = both plus involuntary movements.',
    ],
    source: [U_CN3, U_POST, M_STROKE, H_CVD],
  },
  {
    id: 'case-cannot-look-left-face-droop',
    title: 'Cannot look to one side, with facial droop and weakness',
    module: 'm5-brainstem',
    difficulty: 3,
    vignette:
      'A 58-year-old woman with poorly controlled hypertension develops, over 30 minutes, inability to look to the left, a left facial droop, and weakness of the right arm and leg.',
    exam: [
      'Neither eye moves past midline toward the left on command, pursuit, or oculocephalic (doll\'s eye) maneuver',
      'Rightward gaze full; convergence intact; vertical gaze full',
      'Left facial weakness involving the forehead: cannot wrinkle the left forehead or close the left eye tightly',
      'Right arm and leg 3/5 with right Babinski sign',
      'Facial and body sensation intact; hearing intact',
      'Pupils equal and reactive; no ptosis',
      'Alert, language normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Is the gaze palsy supranuclear (cortical) or nuclear/brainstem?',
        options: [
          { text: 'Brainstem - not overcome by oculocephalic maneuver, with ipsilateral LMN facial palsy', correct: true, feedback: 'Correct. A frontal eye field lesion causes a gaze preference that vestibular input (doll\'s eyes) can overcome, because the brainstem gaze center is intact. A gaze palsy resistant to all inputs means the final common pathway - the abducens nucleus - is damaged (a pure PPRF lesion abolishes saccades but largely spares the vestibulo-ocular reflex).' },
          { text: 'Right frontal eye field lesion', correct: false, feedback: 'A destructive frontal lesion impairs gaze toward the opposite side and is overcome by doll\'s eyes; it would not cause a forehead-involving (LMN) facial palsy.' },
          { text: 'Myasthenia gravis', correct: false, feedback: 'MG can mimic many ocular patterns, but not with an acute hemiparesis and Babinski sign.' },
        ],
      },
      {
        prompt: 'Step 2 - Which level and side?',
        options: [
          { text: 'Left caudal pons', correct: true, feedback: 'Correct. The abducens nucleus and the facial nerve fascicle (which loops around it as the facial colliculus) sit together in the caudal pontine tegmentum. Left-sided VI nucleus + left VII + right hemiparesis = left pons.' },
          { text: 'Right caudal pons', correct: false, feedback: 'Cranial nerve signs are ipsilateral to the lesion; the left face and left gaze are affected.' },
          { text: 'Left midbrain', correct: false, feedback: 'The midbrain contains vertical gaze centers and CN III/IV, not the horizontal gaze center or CN VII.' },
          { text: 'Left medulla', correct: false, feedback: 'The medulla contains IX, X, XII; facial and abducens nuclei are pontine.' },
        ],
      },
      {
        prompt: 'Step 3 - Which named syndrome, and why not Millard-Gubler?',
        options: [
          { text: 'Foville syndrome - the abducens NUCLEUS is involved, so both eyes fail to look left (gaze palsy)', correct: true, feedback: 'Correct. The abducens nucleus contains motor neurons to the ipsilateral lateral rectus and interneurons that cross into the opposite MLF to drive the contralateral medial rectus. Nuclear damage therefore produces a horizontal gaze palsy. Millard-Gubler involves the VI fascicle in the ventral pons, weakening only the ipsilateral lateral rectus (abduction deficit of one eye) with VII palsy and contralateral hemiparesis.' },
          { text: 'Millard-Gubler syndrome', correct: false, feedback: 'Millard-Gubler causes an abduction deficit of the left eye only (fascicular VI), with the right eye still able to adduct to the left. Here neither eye goes left - a gaze palsy.' },
          { text: 'One-and-a-half syndrome', correct: false, feedback: 'One-and-a-half adds a left INO (left eye cannot adduct on right gaze). Rightward gaze is full here.' },
          { text: 'Locked-in syndrome', correct: false, feedback: 'Locked-in requires bilateral ventral pontine damage with quadriplegia and anarthria.' },
        ],
      },
      {
        prompt: 'Step 4 - Most likely vascular mechanism?',
        options: [
          { text: 'Occlusion of paramedian/short circumferential perforators of the basilar artery (small vessel disease or basilar branch disease)', correct: true, feedback: 'Correct. Pontine perforators arise directly from the basilar artery; hypertension-related lipohyalinosis or branch atheroma blocks them, producing unilateral paramedian pontine infarcts.' },
          { text: 'Left PICA occlusion', correct: false, feedback: 'PICA supplies the lateral medulla and inferior cerebellum, not the pontine tegmentum.' },
          { text: 'Left MCA superior division', correct: false, feedback: 'Cortical lesions do not produce LMN facial palsy or nuclear gaze palsy.' },
        ],
      },
    ],
    answer: {
      level: 'pons',
      side: 'left',
      site: 'Left caudal pons: abducens nucleus/PPRF, facial fascicle (genu), and descending corticospinal fibers (Foville syndrome)',
      preset: 'foville',
      etiology: 'ischemic',
      vessel: 'Paramedian perforating branches of the basilar artery',
    },
    explanation:
      'A horizontal gaze palsy that is not overcome by vestibulo-ocular stimulation is nuclear, not supranuclear. The abducens nucleus is the horizontal gaze center: its motor neurons move the ipsilateral eye out, and its internuclear neurons cross and ascend in the contralateral MLF to the medial rectus subnucleus, moving the other eye in. The facial nerve fascicle loops dorsally around this nucleus (facial colliculus), so a lesion here also causes an ipsilateral peripheral facial palsy. Extension to the corticospinal fibers in the pontine base produces contralateral hemiparesis: Foville syndrome. If the lesion damages only the abducens fascicle as it travels ventrally, only the ipsilateral lateral rectus is weak (Millard-Gubler).',
    findingMap: [
      { finding: 'Conjugate left gaze palsy not overcome by doll\'s eyes', structure: 'Left abducens nucleus', why: 'Both lateral rectus motor neurons and MLF interneurons originate here, and vestibular inputs converge here, so doll’s eyes cannot overcome it (adjacent PPRF damage adds loss of saccades).' },
      { finding: 'Left facial weakness including forehead', structure: 'Left facial fascicle at the genu (facial colliculus)', why: 'LMN lesion affects all ipsilateral facial muscles.' },
      { finding: 'Right hemiparesis with Babinski', structure: 'Left corticospinal tract in the basis pontis', why: 'Uncrossed at this level; decussates in the medulla.' },
      { finding: 'Convergence intact', structure: 'Midbrain vergence pathways and CN III intact', why: 'Medial rectus can still be driven by vergence, confirming the defect is in horizontal gaze circuitry.' },
      { finding: 'Sensation intact', structure: 'Medial lemniscus/spinothalamic tracts spared', why: 'Lesion spares lateral tegmentum.' },
    ],
    differential: ['Millard-Gubler syndrome', 'One-and-a-half syndrome', 'Frontal eye field lesion', 'Pontine hemorrhage', 'Demyelinating plaque'],
    pearls: [
      'Abducens NUCLEUS lesion = gaze palsy; abducens NERVE lesion = abduction deficit of one eye.',
      'Supranuclear gaze palsies are overcome by doll\'s eyes; nuclear ones are not.',
    ],
    source: [U_CN6, H_EYE, U_GAZE, U_POST],
  },
  {
    id: 'case-awake-but-cannot-move',
    title: 'Eyes open but no movement or speech',
    module: 'm5-brainstem',
    difficulty: 2,
    vignette:
      'A 61-year-old smoker had 2 days of intermittent vertigo, slurred speech, and a transient right arm weakness that resolved. This morning his wife found him in bed unable to speak or move. He appears to look at her when she speaks.',
    exam: [
      'Eyes open spontaneously; blinks twice for "yes" and looks up once for "no" accurately when asked questions',
      'Vertical eye movements preserved; no horizontal eye movements in either direction',
      'Quadriplegia with bilateral Babinski signs; no facial movement; cannot open mouth or protrude tongue',
      'Pupils 2.5 mm, equal and reactive',
      'Anarthric; pools secretions',
      'Responds by blinking to pinprick on all four limbs',
      'Breathing regularly',
    ],
    steps: [
      {
        prompt: 'Step 1 - Is this patient in a coma?',
        options: [
          { text: 'No - he is conscious and communicating with vertical eye movements and blinks (locked-in state)', correct: true, feedback: 'Correct. Accurate yes/no signaling proves preserved awareness. Coma requires dysfunction of the ascending arousal system in the dorsal pontine/midbrain tegmentum or bilateral hemispheres, which are spared here.' },
          { text: 'Yes - he has no motor response to command', correct: false, feedback: 'Always test vertical eye movements and blinking before declaring unresponsiveness; this error is catastrophic in locked-in patients.' },
          { text: 'Vegetative state', correct: false, feedback: 'Vegetative patients have sleep-wake cycles but no consistent purposeful responses; this patient answers questions reliably.' },
          { text: 'Akinetic mutism', correct: false, feedback: 'Akinetic mutism (bilateral medial frontal or diencephalic lesions) reflects reduced drive; patients do not have bilateral Babinski signs with intact accurate signaling.' },
        ],
      },
      {
        prompt: 'Step 2 - Where is the lesion?',
        options: [
          { text: 'Bilateral ventral pons (basis pontis)', correct: true, feedback: 'Correct. The basis pontis carries all corticospinal and corticobulbar fibers; bilateral destruction causes quadriplegia and loss of facial, jaw, tongue, and pharyngeal movement. Bilateral horizontal gaze is lost when the lesion reaches the abducens nuclei/PPRF or their supranuclear inputs. The tegmentum (arousal) is spared.' },
          { text: 'Bilateral cerebral hemispheres', correct: false, feedback: 'Bilateral hemispheric lesions large enough to cause quadriplegia would impair consciousness and cognition.' },
          { text: 'Upper cervical cord', correct: false, feedback: 'A cervical lesion spares facial, jaw, tongue, and horizontal eye movements.' },
          { text: 'Midbrain tegmentum', correct: false, feedback: 'Midbrain tegmental lesions impair consciousness and vertical gaze - the functions that are preserved here.' },
        ],
      },
      {
        prompt: 'Step 3 - Why are vertical eye movements and blinking preserved?',
        options: [
          { text: 'Vertical gaze centers (riMLF) and CN III/IV nuclei in the midbrain, and lid control, lie above the pontine lesion', correct: true, feedback: 'Correct. Vertical gaze generation and eyelid control are mesencephalic; their circuits do not depend on the basis pontis.' },
          { text: 'Vertical gaze is generated in the pons', correct: false, feedback: 'Horizontal gaze is pontine; vertical gaze is mesencephalic.' },
          { text: 'Because the lesion is incomplete on one side', correct: false, feedback: 'Even complete bilateral ventral pontine lesions spare vertical eye movements.' },
        ],
      },
      {
        prompt: 'Step 4 - Most likely vessel and immediate action?',
        options: [
          { text: 'Basilar artery occlusion - emergent CT angiography and consideration of thrombectomy', correct: true, feedback: 'Correct. Prodromal fluctuating vertigo, dysarthria, and a "herald hemiparesis" are typical of basilar thrombosis. Reperfusion therapy is time-critical.' },
          { text: 'Bilateral MCA emboli', correct: false, feedback: 'Would produce cortical signs and impaired consciousness, not this pattern.' },
          { text: 'Central pontine myelinolysis', correct: false, feedback: 'Osmotic demyelination can cause locked-in state but follows rapid correction of hyponatremia; this is an abrupt vascular syndrome with prodrome.' },
        ],
      },
    ],
    answer: {
      level: 'pons',
      side: 'bilateral',
      site: 'Bilateral basis pontis (corticospinal and corticobulbar tracts), sparing the tegmentum',
      preset: 'locked-in',
      etiology: 'ischemic',
      vessel: 'Basilar artery (bilateral paramedian pontine perforators)',
    },
    explanation:
      'The locked-in state results from bilateral destruction of the ventral pons. Every descending motor pathway to the limbs (corticospinal) and to the lower cranial nerve nuclei (corticobulbar) passes through the basis pontis, so the patient is quadriplegic and anarthric. The pontine tegmentum, which carries the ascending reticular activating system, is spared, so the patient is fully conscious. Vertical gaze and lid elevation, generated in the midbrain, are preserved and are the only channel of communication. Basilar artery occlusion is the usual cause and often announces itself with fluctuating brainstem symptoms.',
    findingMap: [
      { finding: 'Quadriplegia with bilateral Babinski', structure: 'Bilateral corticospinal tracts in the basis pontis', why: 'All descending limb motor fibers pass through the ventral pons.' },
      { finding: 'Anarthria, no facial, jaw, or tongue movement', structure: 'Bilateral corticobulbar fibers', why: 'Supranuclear input to CN V, VII, IX-XII nuclei is lost.' },
      { finding: 'No horizontal eye movements', structure: 'Bilateral abducens nuclei/PPRF or their inputs', why: 'Horizontal gaze is generated in the pons.' },
      { finding: 'Vertical eye movements and blinking preserved', structure: 'Midbrain riMLF, CN III and IV nuclei', why: 'Located rostral to the lesion.' },
      { finding: 'Preserved awareness', structure: 'Dorsal pontine/midbrain tegmentum (reticular activating system)', why: 'Arousal pathways lie dorsal to the infarcted basis.' },
    ],
    differential: ['Coma from tegmental pontine lesion', 'Severe GBS (de-efferented state)', 'Osmotic demyelination', 'Brainstem hemorrhage'],
    pearls: [
      'Before calling a patient unresponsive, ask them to look up and blink.',
      'A "herald hemiparesis" with fluctuating brainstem symptoms suggests impending basilar occlusion.',
    ],
    source: [U_POST, U_COMA, M_COMA, M_STROKE],
  },
  {
    id: 'case-vertigo-hoarseness-crossed-numbness',
    title: 'Vertigo, hoarseness, and crossed numbness',
    module: 'm5-brainstem',
    difficulty: 1,
    vignette:
      'A 46-year-old man had several days of left-sided neck pain after a vigorous neck manipulation. He suddenly develops vertigo, vomiting, hoarseness and difficulty swallowing, and falls to the left when he tries to walk.',
    exam: [
      'Left ptosis (1-2 mm) and left miosis',
      'Spontaneous horizontal-torsional nystagmus',
      'Loss of pinprick and temperature on the left face',
      'Loss of pinprick and temperature on the right arm, trunk, and leg',
      'Left palate fails to elevate; uvula deviates to the right; hoarse voice; reduced left gag',
      'Left finger-nose and heel-shin dysmetria; lateropulsion to the left',
      'Strength 5/5 in all limbs; reflexes symmetric; plantars flexor',
      'Tongue midline; vibration and position intact; hearing intact',
    ],
    steps: [
      {
        prompt: 'Step 1 - What does pain/temperature loss on the left face and right body imply?',
        options: [
          { text: 'A brainstem lesion involving the uncrossed spinal trigeminal tract and the crossed spinothalamic tract', correct: true, feedback: 'Correct. The descending spinal trigeminal tract carries ipsilateral facial pain/temperature, while the spinothalamic tract in the lateral brainstem carries already-crossed fibers from the opposite body. Only in the lateral lower brainstem do they lie side by side.' },
          { text: 'Two lesions: left trigeminal nerve and right hemisphere', correct: false, feedback: 'Possible but not parsimonious; one lateral brainstem lesion explains the crossed pattern and all other signs.' },
          { text: 'A thalamic lesion', correct: false, feedback: 'Thalamic lesions cause hemisensory loss of face and body on the same side (contralateral to the lesion).' },
        ],
      },
      {
        prompt: 'Step 2 - Which level?',
        options: [
          { text: 'Medulla', correct: true, feedback: 'Correct. Hoarseness, dysphagia, and palatal weakness reflect the nucleus ambiguus (IX/X) in the lateral medulla.' },
          { text: 'Pons (lateral, AICA territory)', correct: false, feedback: 'Lateral pontine lesions cause ipsilateral facial palsy and hearing loss, not hoarseness or palatal weakness.' },
          { text: 'Midbrain', correct: false, feedback: 'No CN III/IV signs or vertical gaze problems.' },
          { text: 'Upper cervical cord', correct: false, feedback: 'The cord does not contain the nucleus ambiguus or vestibular nuclei.' },
        ],
      },
      {
        prompt: 'Step 3 - Medial or lateral, and which side?',
        options: [
          { text: 'Left lateral medulla', correct: true, feedback: 'Correct. Ipsilateral cranial findings (left face, left palate, left Horner, left ataxia) put the lesion on the left. Normal strength and a midline tongue spare the medial medulla (pyramid and XII).' },
          { text: 'Right lateral medulla', correct: false, feedback: 'The body sensory loss is contralateral; the face, palate and Horner signs mark the lesion side.' },
          { text: 'Left medial medulla', correct: false, feedback: 'Medial medullary lesions cause contralateral hemiparesis and ipsilateral tongue weakness, both absent.' },
        ],
      },
      {
        prompt: 'Step 4 - Which vessel is most commonly responsible?',
        options: [
          { text: 'Left intracranial vertebral artery (here likely from dissection)', correct: true, feedback: 'Correct. Lateral medullary infarction is more often caused by vertebral artery occlusion than by isolated PICA disease; neck pain after manipulation suggests vertebral dissection.' },
          { text: 'Left AICA', correct: false, feedback: 'AICA supplies the lateral pons and inner ear.' },
          { text: 'Anterior spinal artery', correct: false, feedback: 'The ASA supplies the medial medulla.' },
          { text: 'Left superior cerebellar artery', correct: false, feedback: 'SCA supplies the superior cerebellum and upper lateral pons/midbrain.' },
        ],
      },
    ],
    answer: {
      level: 'medulla',
      side: 'left',
      site: 'Left dorsolateral medulla (Wallenberg syndrome)',
      preset: 'wallenberg-l',
      etiology: 'ischemic',
      vessel: 'Left intracranial vertebral artery (dissection) / PICA',
    },
    explanation:
      'The crossed sensory pattern (ipsilateral face, contralateral body pain/temperature) localizes to the lateral lower brainstem, where the spinal trigeminal nucleus/tract sits next to the spinothalamic tract. Hoarseness and dysphagia from the nucleus ambiguus fix the level in the medulla. Ipsilateral Horner syndrome reflects the descending hypothalamospinal sympathetic fibers in the lateral tegmentum; vertigo and nystagmus come from the vestibular nuclei; ipsilateral ataxia from the inferior cerebellar peduncle. Normal strength and tongue confirm the medial medulla is spared. Vertebral artery disease (often dissection in younger patients) is the most common cause.',
    findingMap: [
      { finding: 'Left facial pain/temperature loss', structure: 'Left spinal trigeminal nucleus and tract', why: 'Carries uncrossed facial pain fibers descending into the medulla.' },
      { finding: 'Right body pain/temperature loss', structure: 'Left lateral spinothalamic tract', why: 'Fibers crossed in the spinal cord.' },
      { finding: 'Hoarseness, dysphagia, left palatal weakness', structure: 'Left nucleus ambiguus', why: 'Motor nucleus for pharynx and larynx (IX, X).' },
      { finding: 'Left ptosis and miosis', structure: 'Descending sympathetic fibers in lateral tegmentum', why: 'First-order (central) Horner syndrome.' },
      { finding: 'Vertigo, nystagmus, vomiting', structure: 'Vestibular nuclei', why: 'Lateral medullary vestibular nuclei involvement.' },
      { finding: 'Left limb ataxia, lateropulsion', structure: 'Left inferior cerebellar peduncle (+ cerebellum)', why: 'Spinocerebellar input is interrupted ipsilaterally.' },
    ],
    differential: ['Lateral pontine (AICA) infarct', 'Hemimedullary infarct', 'Cerebellar infarct', 'Demyelinating lesion'],
    pearls: [
      'Crossed pain/temperature loss (face vs body) = lateral brainstem.',
      'Hoarseness/dysphagia = medulla; hearing loss/facial palsy = pons.',
    ],
    source: [U_POST, M_STROKE, U_HORNER, H_CVD],
  },
  {
    id: 'case-tongue-deviates-away-from-weakness',
    title: 'The tongue deviates away from the weak side',
    module: 'm5-brainstem',
    difficulty: 3,
    vignette:
      'A 70-year-old man with diabetes and hypertension wakes with weakness of the right arm and leg and slightly slurred speech. He has no headache, vertigo or visual symptoms.',
    exam: [
      'Right arm and leg 2/5 with right Babinski sign',
      'Facial movements symmetric',
      'Tongue protrudes to the left',
      'Loss of vibration and joint position in the right arm and leg',
      'Pinprick and temperature intact on the face and body bilaterally',
      'No Horner syndrome; no nystagmus; palate elevates symmetrically; voice normal',
      'Language normal; visual fields full',
    ],
    steps: [
      {
        prompt: 'Step 1 - Tongue deviating to the left with right hemiparesis. Supranuclear or nuclear tongue weakness?',
        options: [
          { text: 'Left LMN (hypoglossal) weakness - crossed with the right hemiparesis', correct: true, feedback: 'Correct. A weak genioglossus cannot push its half of the tongue forward, so the tongue deviates toward the weak side. In a hemispheric stroke the tongue deviates toward the hemiparetic side (contralateral corticobulbar weakness). Here it deviates away from the hemiparesis, so the left CN XII itself is involved - a crossed brainstem syndrome.' },
          { text: 'Right hemispheric stroke', correct: false, feedback: 'A right hemispheric lesion would cause left hemiparesis.' },
          { text: 'Left hemispheric stroke', correct: false, feedback: 'A left hemispheric stroke would cause right hemiparesis with tongue deviation to the right, and often aphasia and facial weakness.' },
        ],
      },
      {
        prompt: 'Step 2 - Level?',
        options: [
          { text: 'Medulla', correct: true, feedback: 'Correct. The hypoglossal nucleus and fascicles are in the medulla, and the pyramids lie just ventral to them.' },
          { text: 'Pons', correct: false, feedback: 'Pontine crossed syndromes involve CN VI, VII or V.' },
          { text: 'Midbrain', correct: false, feedback: 'Midbrain crossed syndromes involve CN III.' },
        ],
      },
      {
        prompt: 'Step 3 - Which structures and which side?',
        options: [
          { text: 'Left medial medulla: pyramid, medial lemniscus, and XII fascicles', correct: true, feedback: 'Correct. Pyramid (right hemiparesis sparing the face, since corticobulbar fibers to the facial nucleus have already left in the pons), medial lemniscus (right loss of vibration/position, since the lemniscus has already crossed), and XII fascicles (left tongue weakness).' },
          { text: 'Left lateral medulla', correct: false, feedback: 'Lateral lesions cause crossed pain/temperature loss, Horner, ataxia and hoarseness - all absent.' },
          { text: 'Right medial medulla', correct: false, feedback: 'The cranial nerve (tongue) defines the side: left.' },
        ],
      },
      {
        prompt: 'Step 4 - Which vessel?',
        options: [
          { text: 'Paramedian branches of the left vertebral artery / anterior spinal artery', correct: true, feedback: 'Correct. The medial medulla is supplied by penetrating branches from the vertebral artery and the rostral anterior spinal artery; atherosclerosis of the intracranial vertebral artery is the usual cause.' },
          { text: 'PICA', correct: false, feedback: 'PICA supplies the lateral medulla.' },
          { text: 'AICA', correct: false, feedback: 'AICA supplies the lateral pons.' },
        ],
      },
    ],
    answer: {
      level: 'medulla',
      side: 'left',
      site: 'Left medial medulla: pyramid, medial lemniscus, hypoglossal fascicles (Dejerine medial medullary syndrome)',
      preset: 'medial-medullary-l',
      etiology: 'ischemic',
      vessel: 'Left vertebral artery paramedian branches / anterior spinal artery',
    },
    explanation:
      'The direction of tongue deviation is the key. An LMN hypoglossal lesion makes the tongue deviate toward the side of the lesion, while a hemispheric (UMN) lesion makes it deviate toward the hemiparetic side. A tongue that deviates away from the hemiparesis therefore indicates a crossed medullary syndrome. In the medial medulla three structures lie next to each other: the pyramid (contralateral hemiparesis with face spared), the medial lemniscus (contralateral loss of vibration and position, since the internal arcuate fibers have already crossed), and the exiting hypoglossal fascicles (ipsilateral tongue weakness). Ipsilateral tongue weakness is the least frequent but most localizing sign.',
    findingMap: [
      { finding: 'Right hemiparesis sparing the face', structure: 'Left medullary pyramid', why: 'Corticospinal fibers have not yet decussated; corticobulbar fibers to CN VII already left in the pons.' },
      { finding: 'Right loss of vibration and position', structure: 'Left medial lemniscus', why: 'Dorsal column fibers cross as internal arcuate fibers in the lower medulla and ascend in the contralateral lemniscus.' },
      { finding: 'Tongue deviates left', structure: 'Left hypoglossal fascicles/nucleus', why: 'The weak left genioglossus cannot protrude the left half; the strong right side pushes the tongue left.' },
      { finding: 'Pain/temperature intact', structure: 'Lateral medulla (spinothalamic, spinal V) spared', why: 'Confirms the lesion is medial.' },
    ],
    differential: ['Left hemispheric (capsular) stroke', 'Hemimedullary infarct', 'Lateral medullary syndrome'],
    pearls: [
      'Tongue deviates toward an LMN lesion, but toward the hemiparesis in a cortical/capsular lesion.',
      'Medial medullary syndrome spares the face and pain/temperature sensation.',
    ],
    source: [U_POST, M_STROKE, H_CVD],
  },
  {
    id: 'case-sudden-deafness-vertigo-facial-weakness',
    title: 'Sudden vertigo with a deaf ear and a weak face',
    module: 'm5-brainstem',
    difficulty: 3,
    vignette:
      'A 64-year-old woman with long-standing diabetes develops abrupt severe vertigo and vomiting, a roaring sound and loss of hearing in the left ear, and a left facial droop. The emergency physician suspects vestibular neuritis because the head impulse test is abnormal.',
    exam: [
      'Left lower-motor-neuron facial weakness involving the forehead',
      'Left sensorineural hearing loss (Weber lateralizes to the right; air > bone conduction bilaterally)',
      'Loss of pinprick and temperature on the left face; reduced left corneal reflex',
      'Loss of pinprick and temperature on the right arm, trunk, and leg',
      'Left ptosis and miosis',
      'Left finger-nose and heel-shin dysmetria',
      'Spontaneous nystagmus; abnormal head impulse test to the left',
      'Palate elevates symmetrically; voice and swallowing normal; strength 5/5',
    ],
    steps: [
      {
        prompt: 'Step 1 - Peripheral vestibular or central cause?',
        options: [
          { text: 'Central (brainstem) with inner ear involvement - facial palsy, crossed sensory loss, Horner and ataxia cannot be vestibular neuritis', correct: true, feedback: 'Correct. Vestibular neuritis spares hearing, facial strength and sensation. New hearing loss with acute vertigo should prompt consideration of stroke involving the internal auditory (labyrinthine) artery, which comes from AICA. A labyrinthine infarct makes the head impulse test abnormal, falsely suggesting a peripheral lesion.' },
          { text: 'Peripheral - the abnormal head impulse test proves it', correct: false, feedback: 'An abnormal head impulse test indicates a peripheral vestibular lesion, but the peripheral lesion here is a labyrinthine infarct from AICA disease; the other signs are central.' },
          { text: 'Meniere disease', correct: false, feedback: 'Meniere causes recurrent episodes of vertigo with fluctuating hearing loss, not facial palsy or crossed sensory loss.' },
        ],
      },
      {
        prompt: 'Step 2 - Level of the brainstem?',
        options: [
          { text: 'Caudal lateral pons', correct: true, feedback: 'Correct. The facial nucleus, cochlear/vestibular nuclei and nerve root entry, spinal trigeminal tract, spinothalamic tract, descending sympathetic fibers, and middle cerebellar peduncle meet here.' },
          { text: 'Lateral medulla', correct: false, feedback: 'Lateral medullary lesions cause hoarseness and dysphagia and do not cause facial palsy or hearing loss. Swallowing is normal here.' },
          { text: 'Cerebellopontine angle (tumor)', correct: false, feedback: 'A CPA tumor is gradual and does not produce crossed body sensory loss or a Horner syndrome.' },
          { text: 'Midbrain', correct: false, feedback: 'No CN III/IV findings.' },
        ],
      },
      {
        prompt: 'Step 3 - Which vessel?',
        options: [
          { text: 'Left anterior inferior cerebellar artery (including its internal auditory branch)', correct: true, feedback: 'Correct. AICA supplies the lateral caudal pons, the middle cerebellar peduncle, the anterior inferior cerebellum, and, through the internal auditory artery, the cochlea and labyrinth.' },
          { text: 'Left PICA', correct: false, feedback: 'PICA does not supply the inner ear or facial nucleus.' },
          { text: 'Left SCA', correct: false, feedback: 'SCA supplies the superior cerebellum and rostral pons; it does not cause deafness or facial palsy.' },
          { text: 'Basilar paramedian perforators', correct: false, feedback: 'Paramedian pontine infarcts cause hemiparesis and gaze palsies rather than lateral tegmental signs.' },
        ],
      },
    ],
    answer: {
      level: 'pons',
      side: 'left',
      site: 'Left lateral caudal pons and middle cerebellar peduncle, plus left labyrinth (AICA syndrome)',
      preset: 'lateral-pons-aica',
      etiology: 'ischemic',
      vessel: 'Left anterior inferior cerebellar artery (with internal auditory artery)',
    },
    explanation:
      'This is a lateral brainstem syndrome like Wallenberg (crossed pain/temperature loss, Horner, ataxia), but the cranial nerves involved are VII and VIII rather than IX and X, placing the lesion in the caudal lateral pons. Hearing loss is the clue to AICA: its internal auditory branch supplies the cochlea and labyrinth. Infarction of the labyrinth produces a peripheral-type vestibular loss with an abnormal head impulse test, which can mislead clinicians toward vestibular neuritis. Diabetes is a common risk factor for AICA occlusion.',
    findingMap: [
      { finding: 'Left hearing loss and tinnitus', structure: 'Left cochlea (internal auditory artery) and cochlear nuclei', why: 'AICA, via the internal auditory artery, supplies the inner ear.' },
      { finding: 'Left facial palsy including forehead', structure: 'Left facial nucleus/fascicle', why: 'Lateral caudal pontine tegmentum.' },
      { finding: 'Left facial pain/temperature loss, reduced corneal reflex', structure: 'Left spinal trigeminal nucleus and tract', why: 'Uncrossed facial pain fibers.' },
      { finding: 'Right body pain/temperature loss', structure: 'Left spinothalamic tract', why: 'Crossed fibers from the opposite body.' },
      { finding: 'Left Horner syndrome', structure: 'Descending sympathetic fibers', why: 'Run in the lateral brainstem tegmentum.' },
      { finding: 'Left limb ataxia', structure: 'Middle cerebellar peduncle and anterior inferior cerebellum', why: 'AICA territory.' },
      { finding: 'Abnormal head impulse test', structure: 'Left labyrinth', why: 'Peripheral vestibular loss from labyrinthine infarction.' },
    ],
    differential: ['Vestibular neuritis', 'Labyrinthitis', 'Lateral medullary syndrome', 'Cerebellopontine angle tumor'],
    pearls: [
      'Acute vertigo + new unilateral hearing loss: think AICA stroke even if the head impulse test is abnormal.',
      'Wallenberg = IX/X (hoarseness); AICA = VII/VIII (facial palsy, deafness).',
    ],
    source: [U_POST, U_VERTIGO, M_STROKE],
  },
  // =====================================================================================
  // m6 - CRANIAL NERVES
  // =====================================================================================
  {
    id: 'case-headache-then-droopy-lid-big-pupil',
    title: 'A severe headache followed by a drooping lid',
    module: 'm6-cranial-nerves',
    difficulty: 1,
    vignette:
      'A 52-year-old woman who smokes and has hypertension develops 2 days of severe left retro-orbital headache, then notices her left eyelid drooping and double vision when she lifts it.',
    exam: [
      'Left complete ptosis',
      'Left pupil 7 mm, poorly reactive to light and near; right pupil 3 mm and brisk',
      'Left eye rests down and out; impaired adduction, elevation, and depression',
      'Left eye intorts on attempted downgaze (superior oblique working); left abduction full',
      'Left corneal reflex and forehead sensation normal',
      'No meningismus; no hemiparesis or ataxia; visual acuity normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Which structure explains the eye findings?',
        options: [
          { text: 'Left oculomotor nerve (CN III)', correct: true, feedback: 'Correct. Ptosis (levator), mydriasis (parasympathetic sphincter fibers), and loss of adduction, elevation and depression (MR, SR, IR, IO) are all CN III functions. Intact abduction (VI) and intorsion (IV) leave the eye down and out.' },
          { text: 'Myasthenia gravis', correct: false, feedback: 'MG never involves the pupil.' },
          { text: 'Horner syndrome', correct: false, feedback: 'Horner causes mild ptosis with a SMALL pupil; here the pupil is large.' },
          { text: 'Left CN VI palsy', correct: false, feedback: 'Abduction is full.' },
        ],
      },
      {
        prompt: 'Step 2 - Where along CN III?',
        options: [
          { text: 'Subarachnoid segment between the midbrain and the cavernous sinus', correct: true, feedback: 'Correct. There are no long-tract signs (so not fascicular), no other cranial nerves (so not cavernous sinus or orbit), and the palsy is unilateral with ipsilateral ptosis (not nuclear).' },
          { text: 'Oculomotor nucleus', correct: false, feedback: 'A nuclear lesion causes bilateral ptosis (single central caudal subnucleus) and contralateral superior rectus weakness (SR subnucleus projects crossed fibers).' },
          { text: 'Fascicle in the midbrain', correct: false, feedback: 'Fascicular lesions usually come with contralateral hemiparesis (Weber) or ataxia (Claude).' },
          { text: 'Cavernous sinus', correct: false, feedback: 'Cavernous lesions usually involve VI, IV, V1/V2 and sympathetic fibers too.' },
        ],
      },
      {
        prompt: 'Step 3 - Why does pupil involvement matter?',
        options: [
          { text: 'Pupillomotor fibers run superficially (dorsomedially) on the nerve and are compressed early by an external mass', correct: true, feedback: 'Correct. Compression from outside affects the peripheral pupillary fibers first, whereas ischemic (microvascular) palsies damage the core of the nerve and typically spare the pupil.' },
          { text: 'Pupil involvement indicates a brainstem lesion', correct: false, feedback: 'Pupil involvement occurs at any site; its significance is the compressive mechanism.' },
          { text: 'It does not matter; imaging is the same', correct: false, feedback: 'A pupil-involving palsy is an emergency because it suggests an expanding aneurysm.' },
        ],
      },
      {
        prompt: 'Step 4 - Most likely cause and urgency?',
        options: [
          { text: 'Posterior communicating artery aneurysm - emergent CTA/MRA and, if negative with high suspicion, catheter angiography', correct: true, feedback: 'Correct. The PComm arises from the ICA right next to CN III as the nerve crosses toward the cavernous sinus. An expanding aneurysm may rupture within hours to days.' },
          { text: 'Microvascular (diabetic/hypertensive) ischemia - observe', correct: false, feedback: 'Microvascular palsies usually spare the pupil and occur in patients with vascular risk factors; a fully involved pupil must be treated as aneurysmal until proven otherwise.' },
          { text: 'Migraine - reassurance', correct: false, feedback: 'Ophthalmoplegic presentations attributed to migraine are rare and a diagnosis of exclusion.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'left',
      site: 'Left CN III in the subarachnoid space, compressed at the ICA-PComm junction',
      preset: 'cn3-compressive-l',
      etiology: 'compressive',
      vessel: 'Posterior communicating artery aneurysm (ICA-PComm junction)',
    },
    explanation:
      'A complete CN III palsy with a dilated poorly reactive pupil is a compressive lesion until proven otherwise. Pupillomotor parasympathetic fibers lie superficially on the nerve, so external compression - most often an aneurysm at the junction of the internal carotid and posterior communicating arteries - affects them early. Microvascular infarction affects the core of the nerve and usually spares the pupil. Isolated involvement without other cranial nerves or long-tract signs places the lesion in the subarachnoid segment of the nerve.',
    findingMap: [
      { finding: 'Left complete ptosis', structure: 'CN III superior division (levator palpebrae)', why: 'Loss of levator tone.' },
      { finding: 'Left dilated, poorly reactive pupil', structure: 'Superficial parasympathetic fibers of CN III', why: 'Compressed early by external mass.' },
      { finding: 'Eye down and out', structure: 'CN III to MR, SR, IR, IO', why: 'Unopposed LR (VI) and SO (IV).' },
      { finding: 'Intorsion on downgaze, full abduction', structure: 'CN IV and CN VI intact', why: 'Excludes cavernous sinus/orbital apex.' },
      { finding: 'Severe headache', structure: 'Aneurysm wall expansion', why: 'Sudden pain with CN III palsy suggests an enlarging or leaking aneurysm.' },
    ],
    differential: ['Microvascular CN III palsy', 'Uncal herniation', 'Pituitary apoplexy', 'Cavernous sinus lesion', 'Midbrain infarct'],
    pearls: [
      'Pupil-involving CN III palsy = aneurysm until proven otherwise.',
      'Pupil-sparing complete CN III palsy in an older vasculopath is usually microvascular, but partial palsies with pupil sparing still need imaging.',
    ],
    source: [U_CN3, M_CN, U_ANISO],
  },
  {
    id: 'case-vertical-diplopia-after-crash',
    title: 'Vertical double vision after a motorcycle crash',
    module: 'm6-cranial-nerves',
    difficulty: 2,
    vignette:
      'A 22-year-old man had a motorcycle crash with brief loss of consciousness a week ago. Since then he has vertical and slightly tilted double vision, worse when reading or walking downstairs. He has started tilting his head to the right.',
    exam: [
      'Left hypertropia in primary gaze',
      'Hypertropia increases on right gaze and on downgaze',
      'Hypertropia increases with head tilt to the left and decreases with head tilt to the right',
      'Excyclotorsion of the left eye on double Maddox rod testing',
      'No ptosis; pupils equal and reactive',
      'Abduction and adduction full in both eyes',
      'Facial sensation and strength normal; no limb signs',
    ],
    steps: [
      {
        prompt: 'Step 1 - Which muscle is weak (three-step test)?',
        options: [
          { text: 'Left superior oblique', correct: true, feedback: 'Correct. Left hypertropia (left eye higher) means a weak left depressor or right elevator. Worse on right gaze narrows it to the left superior oblique or right superior rectus. Worse on left head tilt identifies the left superior oblique (head tilt toward the side of the weak intorter recruits the superior rectus to intort, which also elevates the eye).' },
          { text: 'Left inferior rectus', correct: false, feedback: 'IR palsy causes hypertropia worse on gaze to the same side (left), and head tilt to the right.' },
          { text: 'Right superior rectus', correct: false, feedback: 'Would worsen on right head tilt.' },
          { text: 'Left lateral rectus', correct: false, feedback: 'Lateral rectus weakness causes horizontal, not vertical, diplopia.' },
        ],
      },
      {
        prompt: 'Step 2 - Where is the lesion?',
        options: [
          { text: 'Left trochlear nerve (after it has decussated)', correct: true, feedback: 'Correct. The trochlear nucleus supplies the contralateral superior oblique; the nerve crosses in the anterior medullary velum. A lesion of the nerve after crossing gives an ipsilateral SO palsy. Trauma injures the thin nerve along its long course around the midbrain, often against the tentorial edge.' },
          { text: 'Right trochlear nucleus', correct: false, feedback: 'A nuclear lesion would also cause a left SO palsy, but it would usually come with other midbrain signs (e.g. an INO or Horner syndrome).' },
          { text: 'Skew deviation (otolith pathway)', correct: false, feedback: 'Skew is a central vertical misalignment, often comitant and with other brainstem signs; it typically lessens when the patient lies supine. The excyclotorsion and positive head-tilt test favor SO palsy.' },
          { text: 'Left CN III inferior division', correct: false, feedback: 'Would weaken IR/MR/IO and affect the pupil.' },
        ],
      },
      {
        prompt: 'Step 3 - Why is CN IV so vulnerable to closed head injury?',
        options: [
          { text: 'It is the thinnest cranial nerve, has the longest intracranial course, and is the only one exiting the dorsal brainstem', correct: true, feedback: 'Correct. It wraps around the midbrain next to the free tentorial edge, where shear forces injure it. Because the two nerves decussate together in the anterior medullary velum, severe trauma can produce bilateral palsies.' },
          { text: 'It crosses the cavernous sinus inside the ICA wall', correct: false, feedback: 'CN IV runs in the lateral wall of the cavernous sinus, not inside the artery.' },
          { text: 'It has no myelin', correct: false, feedback: 'Incorrect.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'left',
      site: 'Left trochlear nerve (CN IV) in its subarachnoid course around the midbrain',
      preset: 'cn4-l',
      etiology: 'traumatic',
    },
    explanation:
      'The superior oblique depresses the eye mainly in adduction and intorts it. When it is weak, the eye drifts up and extorts, so vertical diplopia is worst when looking down and to the opposite side (reading, stairs). The Parks-Bielschowsky three-step test identifies the muscle: hypertropia side, the horizontal gaze that worsens it, and the head tilt that worsens it. Head tilt toward the weak side requires intorsion of that eye; with the SO weak, the superior rectus does the intorting and elevates the eye further. Patients tilt their head away from the weak side to avoid this. Trauma is the most common acquired cause.',
    findingMap: [
      { finding: 'Left hypertropia', structure: 'Weak left superior oblique (depressor)', why: 'Unopposed elevators raise the eye.' },
      { finding: 'Worse on right gaze and downgaze', structure: 'Left SO field of action', why: 'SO depresses most in adduction.' },
      { finding: 'Worse with left head tilt', structure: 'Left SO intorsion lost', why: 'The superior rectus substitutes for intorsion and elevates the eye.' },
      { finding: 'Left excyclotorsion', structure: 'Left SO (main intorter)', why: 'Unopposed extorters rotate the eye outward.' },
      { finding: 'Compensatory right head tilt', structure: 'Avoidance of left intorsion demand', why: 'Tilting away reduces the misalignment.' },
    ],
    differential: ['Skew deviation', 'Myasthenia gravis', 'Thyroid eye disease', 'Decompensated congenital SO palsy', 'Partial CN III palsy'],
    pearls: [
      'Patients with SO palsy tilt their head away from the weak eye.',
      'Check old photos: a long-standing head tilt suggests a decompensated congenital palsy.',
    ],
    source: [U_CN4, M_CN, H_EYE],
  },
  {
    id: 'case-woke-with-face-droop',
    title: 'Waking up with half of the face drooping',
    module: 'm6-cranial-nerves',
    difficulty: 1,
    vignette:
      'A 35-year-old woman wakes with drooping of the left side of her face and drooling from the left corner of her mouth. The day before she had pain behind her left ear. Sounds seem unusually loud in her left ear and food tastes odd.',
    exam: [
      'Left forehead does not wrinkle; left eye does not close fully (Bell phenomenon visible)',
      'Flattened left nasolabial fold; mouth droops on the left',
      'Reduced taste on the anterior left tongue; hyperacusis on the left',
      'Facial sensation to pinprick and light touch normal; corneal sensation normal (right eye blinks when the left cornea is touched)',
      'Hearing normal; no vesicles in the ear canal or on the palate',
      'No arm or leg weakness; no pronator drift; speech not aphasic',
      'Other cranial nerves normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - UMN or LMN facial weakness?',
        options: [
          { text: 'LMN - the forehead is involved', correct: true, feedback: 'Correct. The upper face (frontalis, upper orbicularis) receives corticobulbar input from both hemispheres, so a UMN (cortical/capsular) lesion spares the forehead. Weakness of the whole half-face, including the forehead, means the facial nucleus or nerve.' },
          { text: 'UMN - sudden onset suggests stroke', correct: false, feedback: 'Stroke causing facial weakness spares the forehead, unless the facial nucleus/fascicle in the pons is hit (then other pontine signs are present).' },
          { text: 'Neuromuscular junction', correct: false, feedback: 'MG causes bilateral, fatigable facial weakness, not hyperacusis or taste loss.' },
        ],
      },
      {
        prompt: 'Step 2 - Where along the facial nerve?',
        options: [
          { text: 'Within the facial canal, proximal to the stapedius and chorda tympani branches', correct: true, feedback: 'Correct. Hyperacusis (stapedius) and taste loss (chorda tympani) mean the lesion is proximal to these branches in the temporal bone. Normal hearing excludes the internal auditory canal/CPA; absence of other pontine signs excludes the nucleus.' },
          { text: 'At the stylomastoid foramen or in the parotid', correct: false, feedback: 'A lesion here would cause facial weakness only; taste and stapedius function would be spared.' },
          { text: 'Cerebellopontine angle', correct: false, feedback: 'CPA lesions affect CN VIII (hearing loss) and usually CN V before VII.' },
          { text: 'Facial nucleus in the pons', correct: false, feedback: 'Pontine lesions typically also cause an ipsilateral gaze palsy (abducens nucleus) or long-tract signs.' },
        ],
      },
      {
        prompt: 'Step 3 - Most likely etiology?',
        options: [
          { text: 'Idiopathic (Bell) palsy, probably HSV-related inflammation and swelling of the nerve in the narrow labyrinthine segment', correct: true, feedback: 'Correct. Acute onset over less than 72 hours, postauricular pain, and an isolated LMN palsy are typical. Early corticosteroids improve recovery; eye protection is essential.' },
          { text: 'Ramsay Hunt syndrome', correct: false, feedback: 'VZV reactivation in the geniculate ganglion causes vesicles in the ear or palate and often hearing loss/vertigo; none here.' },
          { text: 'Pontine stroke', correct: false, feedback: 'No other brainstem signs.' },
          { text: 'Parotid tumor', correct: false, feedback: 'Tumors progress gradually and spare taste and stapedius.' },
        ],
      },
      {
        prompt: 'Step 4 - Which pattern would have pointed to a central (UMN) facial palsy instead?',
        options: [
          { text: 'Lower-face weakness with forehead sparing, often with arm weakness or aphasia', correct: true, feedback: 'Correct. Central facial palsy affects mainly the lower face contralateral to the lesion and frequently accompanies hand/arm weakness (adjacent cortical or capsular fibers). Emotional smiling may be preserved because it uses separate (extrapyramidal) pathways.' },
          { text: 'Complete inability to close the eye', correct: false, feedback: 'That suggests an LMN lesion.' },
          { text: 'Hyperacusis', correct: false, feedback: 'Hyperacusis reflects stapedius denervation - a peripheral sign.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'left',
      site: 'Left facial nerve within the facial canal (labyrinthine/geniculate segment), proximal to the stapedius and chorda tympani branches',
      preset: 'cn7-bells-l',
      etiology: 'inflammatory',
    },
    explanation:
      'Forehead involvement indicates an LMN facial palsy, because the forehead receives bilateral cortical input while the lower face receives mainly contralateral input. Within the nerve, branch points localize the lesion: the greater petrosal nerve (lacrimation) leaves at the geniculate ganglion, the nerve to stapedius and the chorda tympani (taste anterior two-thirds of tongue) leave in the mastoid segment, and the motor branches emerge from the stylomastoid foramen. Hyperacusis and taste loss place this lesion proximal to these branches. Bell palsy, an acute, presumably viral inflammatory neuropathy, causes swelling within the narrow bony canal.',
    findingMap: [
      { finding: 'Left forehead and eye-closure weakness', structure: 'Left facial nerve (LMN)', why: 'UMN lesions spare the bilaterally innervated forehead.' },
      { finding: 'Hyperacusis', structure: 'Nerve to stapedius', why: 'Stapedius dampens ossicle movement; when paralyzed, sounds are louder.' },
      { finding: 'Altered taste on anterior left tongue', structure: 'Chorda tympani', why: 'Carries taste from the anterior two-thirds of the tongue.' },
      { finding: 'Normal facial sensation and corneal sensation', structure: 'Trigeminal nerve intact', why: 'Facial sensation is V; the afferent corneal reflex limb is intact (consensual blink present).' },
      { finding: 'Normal hearing', structure: 'CN VIII intact', why: 'Excludes CPA and internal auditory canal lesions.' },
    ],
    differential: ['Ramsay Hunt syndrome', 'Lyme disease (often bilateral)', 'Stroke (central facial palsy)', 'Parotid tumor', 'Sarcoidosis', 'GBS (bilateral)'],
    pearls: [
      'Forehead involved = peripheral; forehead spared = central.',
      'Bilateral facial palsy is rarely Bell: consider Lyme, sarcoidosis, GBS.',
    ],
    source: [U_BELL, M_CN, H_CN],
  },
  {
    id: 'case-painful-eye-many-nerves',
    title: 'A painful eye that will not move, with a numb forehead',
    module: 'm6-cranial-nerves',
    difficulty: 3,
    vignette:
      'A 71-year-old woman with hypertension has 3 weeks of progressive left retro-orbital pain and double vision, first horizontal and then in all directions. Her left forehead and cheek feel numb.',
    exam: [
      'Left partial ptosis',
      'Left pupil 4 mm and poorly reactive to light; it also fails to dilate in the dark, whereas the right pupil reacts and dilates normally',
      'Left eye: abduction absent; adduction, elevation, and depression reduced',
      'Reduced pinprick over the left forehead and cheek (V1 and V2); jaw and chin sensation normal; masseter strength normal',
      'Left corneal reflex reduced',
      'Visual acuity 20/20 in each eye; no relative afferent pupillary defect; fundi normal',
      'No proptosis or chemosis; no limb weakness',
    ],
    steps: [
      {
        prompt: 'Step 1 - Many cranial nerves on one side: where do they converge?',
        options: [
          { text: 'Left cavernous sinus', correct: true, feedback: 'Correct. CN III, IV, V1, V2 run in the lateral wall of the cavernous sinus and CN VI runs within the sinus beside the ICA with the sympathetic fibers. This is the only place where all of them, including V2, lie together.' },
          { text: 'Brainstem', correct: false, feedback: 'The nuclei of III, VI and V are at different levels and would come with long-tract signs.' },
          { text: 'Orbital apex', correct: false, feedback: 'Orbital apex lesions involve the optic nerve (reduced acuity, RAPD) and usually spare V2, which exits through the foramen rotundum before reaching the apex.' },
          { text: 'Multiple diabetic mononeuropathies', correct: false, feedback: 'Possible in theory, but not parsimonious and does not explain V2 sensory loss with a sympathetic deficit.' },
        ],
      },
      {
        prompt: 'Step 2 - Why is the pupil mid-sized and poorly reactive?',
        options: [
          { text: 'Both the parasympathetic (CN III) and sympathetic supplies are damaged in the sinus', correct: true, feedback: 'Correct. Sympathetic fibers travel with the ICA through the cavernous sinus and briefly join CN VI before V1. Loss of both the constrictor and dilator inputs leaves a mid-sized, poorly reactive pupil that neither constricts to light nor dilates in the dark - a classic cavernous sinus clue.' },
          { text: 'The optic nerve is involved', correct: false, feedback: 'Acuity is normal and there is no RAPD.' },
          { text: 'It is a normal variant', correct: false, feedback: 'A poorly reactive pupil with ophthalmoplegia is pathological.' },
        ],
      },
      {
        prompt: 'Step 3 - Why was horizontal diplopia the first symptom?',
        options: [
          { text: 'CN VI lies free in the sinus next to the ICA, while the others are protected in the lateral dural wall', correct: true, feedback: 'Correct. With intracavernous carotid aneurysms and other lesions arising medially, CN VI is often affected first.' },
          { text: 'CN VI is the largest cranial nerve', correct: false, feedback: 'It is not.' },
          { text: 'Horizontal diplopia always comes first', correct: false, feedback: 'Not true; the sequence reflects anatomy.' },
        ],
      },
      {
        prompt: 'Step 4 - Most likely cause in this patient?',
        options: [
          { text: 'Intracavernous internal carotid artery aneurysm', correct: true, feedback: 'Correct. A painful, progressive cavernous sinus syndrome in an older hypertensive woman, starting with CN VI, suggests an enlarging cavernous ICA aneurysm. Other causes include meningioma, pituitary adenoma extension, metastasis, carotid-cavernous fistula, thrombosis, and Tolosa-Hunt syndrome (granulomatous inflammation; a diagnosis of exclusion). MRI with contrast and vascular imaging are needed.' },
          { text: 'Septic cavernous sinus thrombosis', correct: false, feedback: 'This is acute, with fever, proptosis, chemosis, and often bilateral involvement.' },
          { text: 'Carotid-cavernous fistula', correct: false, feedback: 'Typically causes proptosis, chemosis, arterialized conjunctival vessels and a bruit; these are absent.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'left',
      site: 'Left cavernous sinus (CN III, IV, VI, V1, V2 and oculosympathetic fibers)',
      preset: 'cavernous-sinus-l',
      etiology: 'compressive',
      vessel: 'Intracavernous internal carotid artery (aneurysm)',
    },
    explanation:
      'When several cranial nerves on one side fail together without long-tract signs, find where they travel together. The cavernous sinus contains CN III, IV, V1 and V2 in its lateral wall and CN VI and the sympathetic plexus beside the internal carotid artery. Involvement of V2 and sparing of the optic nerve distinguish the cavernous sinus from the orbital apex/superior orbital fissure. Combined sympathetic and parasympathetic damage produces a mid-sized, poorly reactive pupil. CN VI, which lies freely within the sinus, is often affected first by medially arising lesions such as carotid aneurysms.',
    findingMap: [
      { finding: 'Ophthalmoplegia with ptosis', structure: 'CN III, IV, VI in the cavernous sinus', why: 'All ocular motor nerves pass through the sinus.' },
      { finding: 'Forehead and cheek numbness, reduced corneal reflex', structure: 'V1 and V2 in the lateral wall', why: 'V3 leaves through the foramen ovale before the sinus and is spared.' },
      { finding: 'Mid-sized, poorly reactive pupil', structure: 'CN III parasympathetics + pericarotid sympathetics', why: 'Both pupil inputs are damaged.' },
      { finding: 'Early CN VI involvement', structure: 'CN VI adjacent to the ICA', why: 'Lies unprotected within the sinus.' },
      { finding: 'Normal vision, no RAPD', structure: 'Optic nerve spared', why: 'Excludes the orbital apex.' },
    ],
    differential: ['Orbital apex syndrome', 'Superior orbital fissure syndrome', 'Tolosa-Hunt syndrome', 'Pituitary apoplexy', 'Carotid-cavernous fistula', 'Meningioma or metastasis'],
    pearls: [
      'V2 involved = cavernous sinus; optic nerve involved = orbital apex.',
      'A "small-ish" unreactive pupil with ophthalmoplegia suggests combined sympathetic and parasympathetic damage in the sinus.',
    ],
    source: [U_CN3, U_CN6, M_CN, M_SKULLBASE, H_EYE],
  },
  {
    id: 'case-slow-hearing-loss-numb-cheek',
    title: 'Slowly fading hearing in one ear',
    module: 'm6-cranial-nerves',
    difficulty: 2,
    vignette:
      'A 52-year-old woman has 2 years of gradually worsening hearing in her left ear (she switched the phone to the right ear), constant left tinnitus, and mild unsteadiness. Over the last few months her left cheek feels slightly numb.',
    exam: [
      'Left sensorineural hearing loss: Weber lateralizes to the right; Rinne air > bone conduction on both sides',
      'Left corneal reflex reduced; mild reduction of pinprick over the left cheek',
      'Facial strength symmetric',
      'Mild left finger-nose dysmetria; slightly wide-based gait',
      'No spontaneous nystagmus; extraocular movements full',
      'Body sensation and strength normal; reflexes symmetric',
      'Palate, voice, and tongue normal; no papilledema',
    ],
    steps: [
      {
        prompt: 'Step 1 - Localize the combination of CN VIII, CN V, and ipsilateral ataxia.',
        options: [
          { text: 'Left cerebellopontine angle', correct: true, feedback: 'Correct. In the CPA, CN VII and VIII enter the internal auditory canal, CN V lies just rostral, and the cerebellar hemisphere and middle cerebellar peduncle are adjacent. A slowly growing mass there compresses them in turn.' },
          { text: 'Left cochlea (Meniere disease)', correct: false, feedback: 'Meniere causes episodic vertigo and fluctuating hearing loss but not trigeminal or cerebellar signs.' },
          { text: 'Left lateral pons (AICA stroke)', correct: false, feedback: 'Stroke is abrupt and causes crossed body sensory loss; this course is gradual over 2 years.' },
          { text: 'Jugular foramen', correct: false, feedback: 'The jugular foramen contains IX, X and XI.' },
        ],
      },
      {
        prompt: 'Step 2 - Why is the face still strong despite a mass next to CN VII?',
        options: [
          { text: 'Motor fibers of CN VII tolerate slow stretching; facial weakness is usually a late sign of vestibular schwannoma', correct: true, feedback: 'Correct. A rapidly developing facial palsy with a CPA mass should raise suspicion for a more aggressive or alternative lesion. Reduced corneal reflex (CN V afferent) is often the first non-auditory sign.' },
          { text: 'CN VII does not pass through the CPA', correct: false, feedback: 'It does, entering the internal auditory canal with CN VIII.' },
          { text: 'The tumor must be on the right', correct: false, feedback: 'All signs are left-sided.' },
        ],
      },
      {
        prompt: 'Step 3 - Most likely cause and test?',
        options: [
          { text: 'Vestibular schwannoma; MRI with gadolinium of the internal auditory canals and an audiogram', correct: true, feedback: 'Correct. Arising from Schwann cells of the vestibular nerve, it presents with asymmetric sensorineural hearing loss and tinnitus. Bilateral tumors suggest NF2-related schwannomatosis. Meningioma is the main differential.' },
          { text: 'Glomus jugulare', correct: false, feedback: 'Paragangliomas cause pulsatile tinnitus and lower cranial nerve palsies (IX-XI).' },
          { text: 'Brainstem glioma', correct: false, feedback: 'Intrinsic tumors cause long-tract signs and multiple nuclear palsies.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'left',
      site: 'Left cerebellopontine angle (CN VIII with CN V, CN VII, and the middle cerebellar peduncle)',
      preset: 'cpa-tumor-l',
      etiology: 'neoplastic',
    },
    explanation:
      'Asymmetric sensorineural hearing loss with tinnitus localizes to the cochlea or CN VIII. The addition of an ipsilateral reduced corneal reflex and facial numbness (CN V) and ipsilateral ataxia (cerebellar peduncle/hemisphere), over a slowly progressive course, places the lesion in the cerebellopontine angle. Vestibular schwannoma is the most common CPA tumor. Facial nerve motor function is typically preserved until late, while trigeminal involvement, beginning with the corneal reflex, indicates a large tumor extending upward.',
    findingMap: [
      { finding: 'Left sensorineural hearing loss and tinnitus', structure: 'Left CN VIII (cochlear fibers)', why: 'Compression of cochlear fibers in the internal auditory canal/CPA.' },
      { finding: 'Reduced left corneal reflex, cheek numbness', structure: 'Left CN V root', why: 'Large CPA tumors extend upward to the trigeminal root.' },
      { finding: 'Left dysmetria, wide gait', structure: 'Left middle cerebellar peduncle/hemisphere', why: 'Compression of the cerebellum by the mass.' },
      { finding: 'Facial strength normal', structure: 'CN VII stretched but functioning', why: 'Motor fibers tolerate slow compression.' },
    ],
    differential: ['Meningioma', 'Epidermoid cyst', 'Meniere disease', 'AICA infarct', 'Metastasis'],
    pearls: [
      'Unilateral sensorineural hearing loss needs MRI of the internal auditory canals.',
      'Early facial palsy with a CPA mass is unusual for schwannoma.',
    ],
    source: [M_SKULLBASE, M_CN, H_CN],
  },
  {
    id: 'case-hoarse-choking-shoulder-droop',
    title: 'Hoarseness, choking, and a drooping shoulder',
    module: 'm6-cranial-nerves',
    difficulty: 3,
    vignette:
      'A 50-year-old woman has 8 months of a pulsing "whooshing" sound in her left ear, followed by hoarseness, choking on liquids, and difficulty lifting her left arm overhead. Her left shoulder looks lower in the mirror.',
    exam: [
      'Left palate droops; uvula deviates to the right on phonation',
      'Reduced gag when the left pharyngeal wall is touched',
      'Hoarse, breathy voice; laryngoscopy shows a paralyzed left vocal cord',
      'Weak head turning to the right; left trapezius weak with a drooping shoulder',
      'Tongue protrudes midline with normal bulk',
      'Reddish pulsatile mass behind the left tympanic membrane; mild left conductive hearing loss',
      'No Horner syndrome; no limb weakness, ataxia, or sensory loss; no nystagmus',
    ],
    steps: [
      {
        prompt: 'Step 1 - Intra-axial (medulla) or extra-axial?',
        options: [
          { text: 'Extra-axial - multiple ipsilateral lower cranial nerves with no long-tract, sensory, or cerebellar signs', correct: true, feedback: 'Correct. A medullary lesion damaging IX and X would also involve adjacent tracts (spinothalamic, sympathetic, cerebellar peduncle), and the spinal accessory nucleus lies in the upper cervical cord, far from the nucleus ambiguus.' },
          { text: 'Left lateral medulla', correct: false, feedback: 'Lateral medullary syndrome causes crossed pain/temperature loss, Horner syndrome and ataxia, and does not weaken SCM/trapezius.' },
          { text: 'Bulbar ALS', correct: false, feedback: 'ALS is bilateral, with tongue fasciculations and UMN signs, and does not cause ear masses.' },
          { text: 'Myasthenia gravis', correct: false, feedback: 'MG causes fatigable bilateral bulbar weakness, not a fixed unilateral IX-XI pattern.' },
        ],
      },
      {
        prompt: 'Step 2 - Where do IX, X, and XI travel together and XII does not?',
        options: [
          { text: 'Jugular foramen (Vernet syndrome)', correct: true, feedback: 'Correct. IX, X and XI exit the skull through the jugular foramen; XII leaves separately through the hypoglossal canal, so the tongue is spared.' },
          { text: 'Hypoglossal canal / occipital condyle (Collet-Sicard)', correct: false, feedback: 'Collet-Sicard involves IX-XII, including the tongue.' },
          { text: 'Retroparotid (retrostyloid) space (Villaret)', correct: false, feedback: 'Villaret involves IX-XII plus Horner syndrome, since the sympathetic chain lies there.' },
          { text: 'Cerebellopontine angle', correct: false, feedback: 'CPA lesions affect V, VII, VIII.' },
        ],
      },
      {
        prompt: 'Step 3 - Most likely cause?',
        options: [
          { text: 'Jugular paraganglioma (glomus jugulare)', correct: true, feedback: 'Correct. The most common jugular foramen tumor; highly vascular, causing pulsatile tinnitus, a red retrotympanic mass, conductive hearing loss, and progressive IX-XI palsies.' },
          { text: 'Vestibular schwannoma', correct: false, feedback: 'Causes sensorineural (not conductive) hearing loss and CPA signs.' },
          { text: 'Carotid dissection', correct: false, feedback: 'Can cause lower cranial nerve palsies with a painful Horner syndrome, acutely, not an 8-month course with an ear mass.' },
        ],
      },
    ],
    answer: {
      level: 'peripheral-nerve',
      side: 'left',
      site: 'Left jugular foramen (CN IX, X, XI) - Vernet syndrome',
      preset: 'jugular-foramen-l',
      etiology: 'neoplastic',
    },
    explanation:
      'Unilateral palatal weakness, a reduced gag, vocal cord paralysis, and weakness of the SCM and trapezius are deficits of CN IX, X and XI. They exit the skull together through the jugular foramen. Sparing of the tongue (CN XII, hypoglossal canal) and absence of Horner syndrome (sympathetic chain, retrostyloid space) further localize the lesion. No long tracts are affected, so the lesion is extra-axial. Pulsatile tinnitus and a vascular retrotympanic mass point to a jugular paraganglioma.',
    findingMap: [
      { finding: 'Palate droops left, uvula deviates right', structure: 'Left CN X (pharyngeal branches)', why: 'The intact right levator veli palatini pulls the uvula toward the right.' },
      { finding: 'Reduced left gag', structure: 'Left CN IX (afferent) and X (efferent)', why: 'Pharyngeal sensation is IX.' },
      { finding: 'Left vocal cord paralysis', structure: 'Left CN X (recurrent laryngeal fibers)', why: 'Hoarse, breathy voice.' },
      { finding: 'Weak head turn to the right, weak left shrug', structure: 'Left CN XI (SCM and trapezius)', why: 'The left SCM rotates the head to the right.' },
      { finding: 'Tongue midline', structure: 'CN XII spared (hypoglossal canal)', why: 'Excludes Collet-Sicard and Villaret patterns.' },
      { finding: 'Pulsatile tinnitus, red retrotympanic mass', structure: 'Vascular tumor at the jugular bulb', why: 'Paraganglioma extending into the middle ear.' },
    ],
    differential: ['Schwannoma of IX/X', 'Meningioma', 'Metastasis', 'Skull base osteomyelitis', 'Carotid dissection'],
    pearls: [
      'Jugular foramen = IX, X, XI; add XII = Collet-Sicard; add Horner = Villaret.',
      'Pulsatile tinnitus + lower CN palsies = glomus jugulare.',
    ],
    source: [M_CN, M_SKULLBASE, H_CN],
  },
  // =====================================================================================
  // m7 - NEURO-OPHTHALMOLOGY
  // =====================================================================================
  {
    id: 'case-young-woman-horizontal-diplopia',
    title: 'A young woman with double vision on looking to one side',
    module: 'm7-neuro-ophth',
    difficulty: 1,
    vignette:
      'A 27-year-old woman has 3 days of horizontal double vision when looking to the right. Two years ago she had an episode of painful blurred vision in the right eye that recovered over 6 weeks.',
    exam: [
      'On right gaze, the left eye does not adduct past midline; the right eye abducts fully with nystagmus',
      'Convergence: both eyes adduct normally',
      'Left gaze normal; vertical gaze normal',
      'No ptosis; pupils equal; mild right relative afferent pupillary defect',
      'Temporal pallor of the right optic disc',
      'Limb strength, sensation and coordination normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Is the left medial rectus or its nerve weak?',
        options: [
          { text: 'No - adduction works on convergence, so the left CN III and medial rectus are intact; the defect is in the pathway for conjugate gaze', correct: true, feedback: 'Correct. Convergence uses a different (midbrain vergence) input to the same medial rectus motor neurons. Preserved convergence means the muscle and its nerve are fine and the lesion is internuclear.' },
          { text: 'Yes - left CN III palsy', correct: false, feedback: 'CN III palsy would also cause ptosis, pupil changes, and vertical limitation, and would impair convergence.' },
          { text: 'Yes - left medial rectus myopathy', correct: false, feedback: 'Muscle weakness would impair adduction during convergence too.' },
        ],
      },
      {
        prompt: 'Step 2 - Which structure is damaged, and on which side?',
        options: [
          { text: 'Left medial longitudinal fasciculus', correct: true, feedback: 'Correct. For rightward gaze, the right abducens nucleus fires right lateral rectus motor neurons and interneurons whose axons cross and ascend in the LEFT MLF to the left medial rectus subnucleus. A left MLF lesion prevents left eye adduction on right gaze. INO is named for the side of the adduction deficit, which is the side of the MLF lesion.' },
          { text: 'Right medial longitudinal fasciculus', correct: false, feedback: 'A right MLF lesion would impair right eye adduction on left gaze.' },
          { text: 'Right PPRF', correct: false, feedback: 'A right PPRF lesion would cause a right gaze palsy affecting both eyes.' },
          { text: 'Left frontal eye field', correct: false, feedback: 'Cortical lesions cause conjugate gaze preferences, not dissociated adduction failure.' },
        ],
      },
      {
        prompt: 'Step 3 - What explains the abducting nystagmus of the right eye?',
        options: [
          { text: 'An adaptive increase in innervation to overcome the adduction weakness (Hering law), seen in the abducting eye', correct: true, feedback: 'Correct. The brain increases gaze drive to the weak adducting eye; via Hering law the abducting eye receives the same excess drive and overshoots, producing dissociated nystagmus.' },
          { text: 'A second lesion in the right vestibular nucleus', correct: false, feedback: 'Not necessary; it is part of the INO pattern.' },
          { text: 'Right CN VI irritation', correct: false, feedback: 'No evidence of a CN VI lesion.' },
        ],
      },
      {
        prompt: 'Step 4 - Most likely cause?',
        options: [
          { text: 'Multiple sclerosis (demyelinating plaque in the MLF)', correct: true, feedback: 'Correct. In young adults, INO (often bilateral) is most commonly due to MS. The prior painful monocular vision loss with residual RAPD and disc pallor suggests prior optic neuritis - dissemination in time and space.' },
          { text: 'Small-vessel ischemic stroke', correct: false, feedback: 'Ischemic INO is typical in older patients with vascular risk factors and is usually unilateral.' },
          { text: 'Myasthenia gravis (pseudo-INO)', correct: false, feedback: 'MG can mimic INO, but it fluctuates, and the history of optic neuritis supports MS.' },
        ],
      },
    ],
    answer: {
      level: 'pons',
      side: 'left',
      site: 'Left medial longitudinal fasciculus in the paramedian dorsal pontine/midbrain tegmentum',
      preset: 'ino-l',
      etiology: 'demyelinating',
    },
    explanation:
      'Horizontal conjugate gaze is coordinated by the abducens nucleus: its motor neurons drive the ipsilateral lateral rectus and its interneurons cross immediately and ascend in the contralateral MLF to the oculomotor medial rectus subnucleus. A lesion in the MLF disconnects this, so on gaze away from the lesion the ipsilateral eye fails to adduct, while the abducting eye shows nystagmus. Convergence is preserved because it uses separate midbrain pathways. In a young woman with prior optic neuritis, a demyelinating MLF lesion from MS is the most likely cause.',
    findingMap: [
      { finding: 'Left eye fails to adduct on right gaze', structure: 'Left MLF', why: 'Carries crossed interneuron signals from the right abducens nucleus to the left medial rectus subnucleus.' },
      { finding: 'Abducting nystagmus of the right eye', structure: 'Right abducens nucleus (intact) with increased drive', why: 'Adaptive increase in innervation per Hering law.' },
      { finding: 'Convergence intact', structure: 'Left CN III and medial rectus intact', why: 'Proves the defect is internuclear.' },
      { finding: 'Right RAPD and temporal disc pallor', structure: 'Right optic nerve (old optic neuritis)', why: 'Evidence of a second CNS demyelinating lesion separated in time and space.' },
    ],
    differential: ['Myasthenia gravis (pseudo-INO)', 'Ischemic INO', 'Partial CN III palsy', 'Wernicke encephalopathy'],
    pearls: [
      'INO is named for the eye that cannot adduct, which is the side of the MLF lesion.',
      'Bilateral INO in a young adult: think MS.',
    ],
    source: [U_INO, U_GAZE, M_MS, U_ONEURITIS],
  },
  {
    id: 'case-only-one-eye-moves-out',
    title: 'Only one eye can move horizontally, and only outward',
    module: 'm7-neuro-ophth',
    difficulty: 3,
    vignette:
      'A 68-year-old man with hypertension develops sudden dizziness and double vision. He says that when he looks around, "only one eye moves".',
    exam: [
      'Left gaze: neither eye moves past midline to the left',
      'Right gaze: the right eye abducts with nystagmus; the left eye does not adduct',
      'In primary position, the right eye is slightly exotropic',
      'Convergence preserved; vertical gaze full',
      'Pupils equal and reactive; no ptosis',
      'Facial strength symmetric; no limb weakness or sensory loss',
    ],
    steps: [
      {
        prompt: 'Step 1 - Break the eye movement deficit into its components.',
        options: [
          { text: 'Left horizontal gaze palsy plus left INO', correct: true, feedback: 'Correct. Neither eye can go left (left gaze palsy: abducens nucleus or PPRF), and on right gaze the left eye cannot adduct (left MLF). The only preserved horizontal movement is right eye abduction - "one and a half" of the movements are lost.' },
          { text: 'Bilateral INO', correct: false, feedback: 'Bilateral INO impairs adduction of both eyes; the right eye cannot reach the left here, but neither can the left eye abduct - this is a gaze palsy.' },
          { text: 'Left CN VI palsy plus left CN III palsy', correct: false, feedback: 'Convergence and vertical gaze are intact and there is no ptosis or pupil change, so CN III is fine.' },
        ],
      },
      {
        prompt: 'Step 2 - Where is the single lesion?',
        options: [
          { text: 'Left dorsal paramedian caudal pontine tegmentum: left abducens nucleus (or PPRF) and adjacent left MLF', correct: true, feedback: 'Correct. The left MLF runs just medial to the left abducens nucleus, so one small lesion can damage both the left gaze center and the crossing fibers destined for the left medial rectus.' },
          { text: 'Right pons', correct: false, feedback: 'A right-sided lesion would abolish right gaze and right eye adduction.' },
          { text: 'Left midbrain', correct: false, feedback: 'The horizontal gaze center is in the pons.' },
          { text: 'Left frontal eye field', correct: false, feedback: 'Cortical lesions cannot produce an INO.' },
        ],
      },
      {
        prompt: 'Step 3 - If the left face were also weak (LMN), what would that add?',
        options: [
          { text: 'Involvement of the left facial fascicle as it loops around the abducens nucleus ("eight-and-a-half" syndrome)', correct: true, feedback: 'Correct. The facial genu wraps over the abducens nucleus at the facial colliculus, so lesions here commonly include CN VII (7 + 1.5 = 8.5).' },
          { text: 'A second stroke in the cortex', correct: false, feedback: 'A forehead-involving facial palsy is LMN and fits the same pontine lesion.' },
          { text: 'Bell palsy', correct: false, feedback: 'Parsimony favors one pontine lesion.' },
        ],
      },
      {
        prompt: 'Step 4 - Likely etiologies by age?',
        options: [
          { text: 'Older vascular patient: paramedian pontine infarction; young adult: multiple sclerosis', correct: true, feedback: 'Correct. Pontine perforator infarction is common in older hypertensive patients; demyelination is common in younger patients. Tumor and hemorrhage are other causes.' },
          { text: 'Always myasthenia gravis', correct: false, feedback: 'MG can mimic, but an acute fixed deficit with nystagmus in a vascular patient suggests stroke.' },
          { text: 'Always compressive aneurysm', correct: false, feedback: 'Aneurysms cause cranial nerve compression, not intra-axial gaze palsies.' },
        ],
      },
    ],
    answer: {
      level: 'pons',
      side: 'left',
      site: 'Left dorsal paramedian caudal pontine tegmentum: abducens nucleus/PPRF and adjacent MLF',
      preset: 'one-and-a-half-l',
      etiology: 'ischemic',
      vessel: 'Paramedian perforating branches of the basilar artery',
    },
    explanation:
      'The one-and-a-half syndrome combines an ipsilateral horizontal gaze palsy (abducens nucleus or PPRF) with an ipsilateral INO (MLF carrying signals from the opposite abducens nucleus). The two structures lie next to each other in the dorsal paramedian pontine tegmentum near the floor of the fourth ventricle. The only remaining horizontal movement is abduction of the contralateral eye, which may drift out in primary position (paralytic pontine exotropia). Adjacent facial fascicle involvement produces the eight-and-a-half syndrome.',
    findingMap: [
      { finding: 'Neither eye moves left', structure: 'Left abducens nucleus/PPRF', why: 'The ipsilateral horizontal gaze center is destroyed.' },
      { finding: 'Left eye cannot adduct on right gaze', structure: 'Left MLF', why: 'Crossed fibers from the right abducens nucleus to the left medial rectus are interrupted.' },
      { finding: 'Right eye abducts with nystagmus', structure: 'Right abducens nucleus and nerve intact', why: 'The only intact horizontal output.' },
      { finding: 'Convergence intact', structure: 'Midbrain vergence and CN III intact', why: 'Confirms an internuclear/nuclear pontine lesion.' },
    ],
    differential: ['Bilateral INO', 'Myasthenia gravis', 'Foville syndrome', 'Wernicke encephalopathy'],
    pearls: [
      'One-and-a-half = gaze palsy + INO on the same side; one eye can only abduct.',
      'Look for an LMN facial palsy: eight-and-a-half syndrome.',
    ],
    source: [U_GAZE, U_INO, H_EYE],
  },
  {
    id: 'case-teenager-headache-cannot-look-up',
    title: 'A teenager with morning headaches who cannot look up',
    module: 'm7-neuro-ophth',
    difficulty: 2,
    vignette:
      'A 15-year-old boy has 3 months of progressive headaches, worse in the morning, with vomiting. Recently his parents noticed he tilts his head back to look at things above him, and he complains of blurred near vision.',
    exam: [
      'Limited voluntary upgaze in both eyes; downgaze and horizontal gaze full',
      'Attempted upward saccades produce convergence-retraction nystagmus',
      'Bilateral upper eyelid retraction (Collier sign)',
      'Pupils 6 mm, poorly reactive to light but constrict briskly to near (light-near dissociation)',
      'Bilateral papilledema',
      'Visual acuity normal; limbs normal; no ataxia',
    ],
    steps: [
      {
        prompt: 'Step 1 - Localize the combination of upgaze palsy, lid retraction, convergence-retraction nystagmus, and light-near dissociation.',
        options: [
          { text: 'Dorsal midbrain (pretectum and posterior commissure)', correct: true, feedback: 'Correct. This is Parinaud (dorsal midbrain) syndrome. The posterior commissure and adjacent riMLF/interstitial nucleus circuits for upgaze, and the pretectal nuclei for the light reflex, are compressed together.' },
          { text: 'Bilateral CN III palsies', correct: false, feedback: 'CN III palsies cause ptosis, not lid retraction, and impair adduction and downgaze too.' },
          { text: 'Progressive supranuclear palsy', correct: false, feedback: 'PSP affects older adults and typically impairs downgaze first with slowed vertical saccades, without papilledema.' },
          { text: 'Myasthenia gravis', correct: false, feedback: 'MG does not affect pupils or cause papilledema.' },
        ],
      },
      {
        prompt: 'Step 2 - Why do the pupils react to near but not to light?',
        options: [
          { text: 'Light reflex fibers synapse in the dorsal pretectal nuclei; the near response pathway approaches the Edinger-Westphal nuclei more ventrally', correct: true, feedback: 'Correct. A dorsal compressive lesion interrupts the light reflex pathway at the pretectum and posterior commissure but spares the more ventral near reflex input.' },
          { text: 'The optic nerves are damaged', correct: false, feedback: 'Optic nerve damage would impair acuity and cause an RAPD.' },
          { text: 'Both CN III nerves are compressed', correct: false, feedback: 'Would impair both light and near responses.' },
        ],
      },
      {
        prompt: 'Step 3 - What explains the papilledema and the most likely cause?',
        options: [
          { text: 'Pineal region tumor (e.g. germinoma) compressing the tectum and cerebral aqueduct, causing obstructive hydrocephalus', correct: true, feedback: 'Correct. Pineal masses sit directly over the tectal plate; aqueductal compression raises intracranial pressure. Germ cell tumors are typical in adolescent boys.' },
          { text: 'Idiopathic intracranial hypertension', correct: false, feedback: 'IIH does not cause upgaze palsy or light-near dissociation.' },
          { text: 'Midbrain infarction', correct: false, feedback: 'The progressive course over months points to a mass.' },
        ],
      },
    ],
    answer: {
      level: 'midbrain',
      side: 'midline',
      site: 'Dorsal midbrain: pretectum and posterior commissure, compressed by a pineal region mass, with aqueductal obstruction',
      preset: 'parinaud',
      etiology: 'neoplastic',
    },
    explanation:
      'Dorsal midbrain syndrome combines upgaze palsy (posterior commissure and connections of the vertical gaze centers), eyelid retraction (loss of supranuclear inhibition of the levator), convergence-retraction nystagmus on attempted upgaze (co-contraction of horizontal recti), and light-near dissociation (damage to pretectal light-reflex fibers with sparing of the more ventral near pathway). In a teenager with symptoms of raised intracranial pressure, a pineal region tumor compressing the tectum and aqueduct is the leading cause.',
    findingMap: [
      { finding: 'Upgaze palsy', structure: 'Posterior commissure', why: 'Carries signals essential for upward gaze.' },
      { finding: 'Lid retraction (Collier sign)', structure: 'Posterior commissure region (supranuclear lid control)', why: 'Loss of inhibition of the levator.' },
      { finding: 'Convergence-retraction nystagmus', structure: 'Dorsal midbrain vergence/vertical gaze circuits', why: 'Attempted upward saccades produce co-contraction of extraocular muscles.' },
      { finding: 'Light-near dissociation', structure: 'Pretectal nuclei', why: 'Light reflex interrupted dorsally; near reflex pathway spared.' },
      { finding: 'Papilledema, morning headache, vomiting', structure: 'Cerebral aqueduct', why: 'Obstructive hydrocephalus.' },
    ],
    differential: ['Tectal glioma', 'Aqueductal stenosis', 'Thalamic/midbrain hemorrhage', 'Progressive supranuclear palsy (older patients)'],
    pearls: [
      'Teenager + upgaze palsy + headache = pineal region tumor.',
      'Light-near dissociation: dorsal midbrain, Argyll Robertson pupils, Adie pupil, severe optic neuropathy.',
    ],
    source: [U_POST, M_PINEAL, U_GAZE, U_ANISO],
  },
  {
    id: 'case-bumping-into-doorframes',
    title: 'Bumping into door frames on both sides',
    module: 'm7-neuro-ophth',
    difficulty: 1,
    vignette:
      'A 45-year-old man has been bumping into door frames on both sides for a year and recently scraped both sides of his car. He has had dull headaches and reduced libido.',
    exam: [
      'Confrontation and automated perimetry: bitemporal hemianopia respecting the vertical meridian, denser in the upper temporal quadrants',
      'Visual acuity 20/25 in each eye',
      'Pupils equal and reactive; no relative afferent pupillary defect',
      'Optic discs normal; no papilledema',
      'Extraocular movements full; no ptosis',
      'Remainder of the neurologic exam normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Where in the visual pathway?',
        options: [
          { text: 'Optic chiasm', correct: true, feedback: 'Correct. A field defect affecting both temporal fields and respecting the vertical meridian is chiasmal.' },
          { text: 'Both optic nerves', correct: false, feedback: 'Bilateral optic neuropathy causes central scotomas, reduced acuity, and color loss, not hemianopic defects respecting the vertical meridian.' },
          { text: 'Optic tract', correct: false, feedback: 'Tract lesions cause contralateral homonymous hemianopia.' },
          { text: 'Occipital lobes', correct: false, feedback: 'Occipital lesions cause homonymous defects.' },
        ],
      },
      {
        prompt: 'Step 2 - Why are the temporal fields lost?',
        options: [
          { text: 'Nasal retinal fibers, which see the temporal fields, cross in the chiasm', correct: true, feedback: 'Correct. The crossing nasal fibers are compressed in the middle of the chiasm; temporal retinal fibers (nasal fields) remain uncrossed on the lateral sides.' },
          { text: 'Temporal retinal fibers cross in the chiasm', correct: false, feedback: 'Temporal retinal fibers stay ipsilateral.' },
          { text: 'The macula is compressed', correct: false, feedback: 'Macular fibers are not the reason for temporal hemianopia.' },
        ],
      },
      {
        prompt: 'Step 3 - The upper temporal quadrants are worse. What does that suggest?',
        options: [
          { text: 'Compression from below (inferior chiasm, inferonasal fibers) - typical of a pituitary mass', correct: true, feedback: 'Correct. Inferior nasal retinal fibers (serving the upper temporal field) cross in the lower chiasm, which a pituitary adenoma growing upward contacts first. Masses from above (craniopharyngioma, third ventricle) tend to affect the lower temporal fields first.' },
          { text: 'Compression from above', correct: false, feedback: 'Masses from above affect superior chiasmal fibers first, producing inferior temporal defects.' },
          { text: 'An occipital lesion', correct: false, feedback: 'Occipital lesions cause homonymous defects.' },
        ],
      },
      {
        prompt: 'Step 4 - Next test?',
        options: [
          { text: 'MRI of the sella with contrast and pituitary hormone panel', correct: true, feedback: 'Correct. Reduced libido suggests hypogonadism from compression of the normal gland or hyperprolactinemia (stalk effect or prolactinoma); prolactinomas can be treated medically.' },
          { text: 'Lumbar puncture', correct: false, feedback: 'Not indicated.' },
          { text: 'EEG', correct: false, feedback: 'Not indicated.' },
        ],
      },
    ],
    answer: {
      level: 'subcortical-white-matter',
      side: 'midline',
      site: 'Optic chiasm (crossing nasal fibers), compressed from below by a pituitary macroadenoma',
      preset: 'chiasm',
      etiology: 'neoplastic',
    },
    explanation:
      'At the chiasm, fibers from the nasal hemiretinas (which see the temporal visual fields) cross. A lesion at the chiasm therefore causes a bitemporal hemianopia that respects the vertical meridian. Pituitary macroadenomas grow upward from the sella and compress the inferior chiasm first, where inferonasal fibers (serving the upper temporal fields) cross, so the defect is typically worse superiorly. Bumping into objects on both sides and side-swiping cars are characteristic complaints. Endocrine dysfunction is common.',
    findingMap: [
      { finding: 'Bitemporal hemianopia', structure: 'Crossing nasal fibers in the optic chiasm', why: 'Nasal retina sees the temporal fields.' },
      { finding: 'Upper temporal predominance', structure: 'Inferior chiasm (inferonasal fibers)', why: 'Compressed first by masses arising from below.' },
      { finding: 'No RAPD', structure: 'Symmetric involvement of both eyes\' crossing fibers', why: 'Pupillary afferent input is reduced equally.' },
      { finding: 'Reduced libido', structure: 'Pituitary gland/stalk', why: 'Hypogonadism or hyperprolactinemia.' },
    ],
    differential: ['Craniopharyngioma', 'Suprasellar meningioma', 'ICA aneurysm', 'Tilted discs (pseudo-bitemporal defect)'],
    pearls: [
      'Bitemporal defect = chiasm; homonymous defect = behind the chiasm.',
      'Pituitary: upper temporal first; craniopharyngioma: lower temporal first.',
    ],
    source: [M_VIS, M_PIT, H_EYE],
  },
  // =====================================================================================
  // m8 - CEREBELLUM
  // =====================================================================================
  {
    id: 'case-clumsy-hand-slurred-speech',
    title: 'Sudden clumsiness of one arm and slurred speech',
    module: 'm8-cerebellum',
    difficulty: 1,
    vignette:
      'A 71-year-old man with atrial fibrillation suddenly develops slurred speech, clumsiness of the left hand (he spilled his coffee), and unsteadiness when walking. He felt mildly dizzy and vomited once. He has no headache.',
    exam: [
      'Alert and oriented; language normal',
      'Scanning dysarthria',
      'Left finger-nose-finger dysmetria with intention tremor; left heel-knee-shin ataxia',
      'Left dysdiadochokinesia; left arm rebound on release',
      'Gaze-evoked nystagmus, more prominent on left gaze',
      'Strength 5/5; reflexes symmetric; plantars flexor',
      'Pinprick, vibration and joint position intact; Romberg not worse with eyes closed than open',
      'Broad-based gait, veering to the left; no facial weakness, hearing loss, or Horner syndrome',
    ],
    steps: [
      {
        prompt: 'Step 1 - What kind of incoordination?',
        options: [
          { text: 'Cerebellar ataxia', correct: true, feedback: 'Correct. Dysmetria, intention tremor, dysdiadochokinesia, rebound, scanning dysarthria and nystagmus with normal strength and proprioception are cerebellar.' },
          { text: 'Sensory ataxia', correct: false, feedback: 'Proprioception is intact and eye closure does not worsen balance.' },
          { text: 'Weakness-related clumsiness', correct: false, feedback: 'Strength is normal.' },
          { text: 'Vestibular neuritis', correct: false, feedback: 'Vestibular neuritis causes vertigo and gait imbalance but not limb dysmetria or dysarthria.' },
        ],
      },
      {
        prompt: 'Step 2 - On which side is the lesion?',
        options: [
          { text: 'Left cerebellum (ipsilateral to the limb signs)', correct: true, feedback: 'Correct. Cerebellar output crosses twice: the dentatorubrothalamic tract crosses in the midbrain to the right thalamus/motor cortex, and the corticospinal tract crosses back in the medulla. Net result: each cerebellar hemisphere controls the ipsilateral limbs.' },
          { text: 'Right cerebellum', correct: false, feedback: 'Cerebellar signs are ipsilateral to the lesion.' },
          { text: 'Right frontal lobe', correct: false, feedback: 'Frontal lesions can cause contralateral ataxia but usually with weakness or other cortical signs.' },
        ],
      },
      {
        prompt: 'Step 3 - Hemisphere or vermis?',
        options: [
          { text: 'Hemisphere (lateral cerebellum)', correct: true, feedback: 'Correct. Limb ataxia reflects the lateral hemispheres and dentate nucleus. Midline (vermis) lesions mainly cause truncal and gait ataxia with little limb dysmetria, as in alcoholic anterior vermis degeneration.' },
          { text: 'Vermis', correct: false, feedback: 'Vermian lesions cause truncal ataxia and broad-based gait with relatively normal limb coordination.' },
          { text: 'Flocculonodular lobe only', correct: false, feedback: 'Flocculonodular lesions cause nystagmus and imbalance without limb ataxia.' },
        ],
      },
      {
        prompt: 'Step 4 - Which vessel best fits prominent limb ataxia and dysarthria with little vertigo?',
        options: [
          { text: 'Left superior cerebellar artery', correct: true, feedback: 'Correct. SCA infarcts involve the superior hemisphere and dentate output, causing limb dysmetria, intention tremor and dysarthria; vertigo is usually mild.' },
          { text: 'Left PICA', correct: false, feedback: 'PICA cerebellar infarcts typically present with prominent vertigo, vomiting, and gait/truncal ataxia, sometimes with lateral medullary signs.' },
          { text: 'Left AICA', correct: false, feedback: 'AICA infarcts add hearing loss and facial weakness.' },
          { text: 'Left ACA', correct: false, feedback: 'ACA does not supply the cerebellum.' },
        ],
      },
    ],
    answer: {
      level: 'cerebellum',
      side: 'left',
      site: 'Left superior cerebellar hemisphere (SCA territory)',
      preset: 'sca-l',
      etiology: 'ischemic',
      vessel: 'Left superior cerebellar artery (cardioembolic)',
    },
    explanation:
      'Ataxia with normal strength and proprioception is cerebellar. Because cerebellar output crosses in the midbrain (to the contralateral thalamus and motor cortex) and the corticospinal tract crosses back in the medulla, a cerebellar hemisphere lesion produces ipsilateral limb ataxia. Limb ataxia localizes to the hemisphere, whereas gait and truncal ataxia with relative limb sparing localizes to the vermis. Prominent limb dysmetria and dysarthria with mild vertigo is typical of SCA territory infarction. Cerebellar infarcts must be monitored for swelling, which can compress the fourth ventricle and brainstem.',
    findingMap: [
      { finding: 'Left dysmetria, intention tremor', structure: 'Left cerebellar hemisphere and dentate nucleus', why: 'Impaired timing and scaling of movement in ipsilateral limbs.' },
      { finding: 'Left dysdiadochokinesia, rebound', structure: 'Left cerebellar hemisphere', why: 'Impaired alternating movements and checking of motion.' },
      { finding: 'Scanning dysarthria', structure: 'Superior cerebellum (paravermal)', why: 'Speech motor coordination.' },
      { finding: 'Gaze-evoked nystagmus', structure: 'Cerebellar gaze-holding circuits', why: 'Failure of the neural integrator.' },
      { finding: 'Normal strength and proprioception', structure: 'Corticospinal tract and dorsal columns intact', why: 'Excludes weakness and sensory ataxia.' },
    ],
    differential: ['PICA infarct', 'Cerebellar hemorrhage', 'Lateral medullary syndrome', 'Ataxic hemiparesis (lacune)'],
    pearls: [
      'Cerebellar signs are ipsilateral (double crossing).',
      'Limb ataxia = hemisphere; gait/truncal ataxia = vermis.',
      'Watch cerebellar strokes for edema causing hydrocephalus or brainstem compression.',
    ],
    source: [U_ATAXIA, U_POST, M_STROKE],
  },
  // =====================================================================================
  // m9 - BASAL GANGLIA & THALAMUS
  // =====================================================================================
  {
    id: 'case-half-body-numbness-exact-midline',
    title: 'Numbness of half the body, splitting at the midline',
    module: 'm9-basal-ganglia-thalamus',
    difficulty: 2,
    vignette:
      'A 66-year-old woman with hypertension and diabetes suddenly develops numbness of the right side of her face, arm, trunk, and leg. She says it stops exactly at the midline, including the right half of her lips and tongue. She has no weakness, visual or speech problems.',
    exam: [
      'Reduced pinprick, temperature, light touch, vibration and joint position on the right face, arm, trunk and leg',
      'Sensory loss respects the midline on the face and trunk',
      'Strength 5/5; no pronator drift; reflexes symmetric; plantar responses flexor',
      'Visual fields full; language and attention normal; no neglect',
      'Finger-nose accurate with eyes open',
    ],
    steps: [
      {
        prompt: 'Step 1 - Pure hemisensory loss of face and body, all modalities, no weakness. Where?',
        options: [
          { text: 'Thalamus (ventral posterior nuclei)', correct: true, feedback: 'Correct. All sensory modalities from the contralateral face (VPM) and body (VPL) converge in the ventral posterior thalamus, so a small lesion there causes pure hemisensory loss with no motor deficit.' },
          { text: 'Brainstem', correct: false, feedback: 'Brainstem lesions often cause crossed patterns or dissociated loss and other cranial nerve signs.' },
          { text: 'Spinal cord', correct: false, feedback: 'The cord cannot cause facial sensory loss.' },
          { text: 'Parietal cortex', correct: false, feedback: 'Cortical lesions mostly cause cortical sensory loss (graphesthesia, stereognosis), usually incomplete, often face-arm predominant, and with other cortical signs.' },
        ],
      },
      {
        prompt: 'Step 2 - Which side?',
        options: [
          { text: 'Left thalamus', correct: true, feedback: 'Correct. Both dorsal column/medial lemniscus and spinothalamic pathways have crossed by the level of the thalamus; the lesion is contralateral to the symptoms.' },
          { text: 'Right thalamus', correct: false, feedback: 'Thalamic lesions cause contralateral sensory loss.' },
          { text: 'Both thalami (paramedian)', correct: false, feedback: 'Bilateral paramedian thalamic infarcts (artery of Percheron) cause somnolence, amnesia and vertical gaze problems, not a unilateral hemisensory syndrome.' },
        ],
      },
      {
        prompt: 'Step 3 - Which vessel?',
        options: [
          { text: 'Thalamogeniculate (inferolateral) branches of the left PCA', correct: true, feedback: 'Correct. The ventral posterior nuclei are supplied by thalamogeniculate perforators from the PCA; lipohyalinosis of these vessels causes a pure sensory lacunar stroke.' },
          { text: 'Lenticulostriate branches of the MCA', correct: false, feedback: 'These supply the internal capsule and basal ganglia; occlusion typically causes pure motor or sensorimotor stroke.' },
          { text: 'Anterior choroidal artery', correct: false, feedback: 'AChA infarcts involve the posterior limb of the internal capsule, causing hemiparesis, sometimes hemisensory loss and hemianopia.' },
          { text: 'Tuberothalamic (polar) artery', correct: false, feedback: 'Supplies the anterior thalamus; causes memory and behavioral changes rather than sensory loss.' },
        ],
      },
      {
        prompt: 'Step 4 - Weeks later she might develop severe burning pain in the numb side. What is this?',
        options: [
          { text: 'Central post-stroke pain (Dejerine-Roussy / thalamic pain syndrome)', correct: true, feedback: 'Correct. Damage to spinothalamic projections to the ventral posterior thalamus can lead to delayed neuropathic pain with allodynia in the affected area.' },
          { text: 'A new stroke', correct: false, feedback: 'Delayed pain in the area of prior sensory loss is typical of central post-stroke pain.' },
          { text: 'Peripheral neuropathy', correct: false, feedback: 'The distribution is hemibody, matching the thalamic lesion.' },
        ],
      },
    ],
    answer: {
      level: 'thalamus',
      side: 'left',
      site: 'Left ventral posterolateral and posteromedial (VPL/VPM) thalamic nuclei',
      preset: 'lacune-pure-sensory',
      etiology: 'ischemic',
      vessel: 'Thalamogeniculate (inferolateral) branches of the left PCA',
    },
    explanation:
      'All somatosensory modalities from the contralateral body (VPL, via the medial lemniscus and spinothalamic tract) and face (VPM, via the trigeminothalamic tracts) converge in the ventral posterior thalamus. A small lesion there produces a pure hemisensory syndrome that splits at the midline, including the lips and tongue, without weakness - the pure sensory lacunar syndrome. The thalamogeniculate branches of the PCA supply this region. Some patients later develop central post-stroke pain.',
    findingMap: [
      { finding: 'Right body sensory loss, all modalities', structure: 'Left VPL nucleus', why: 'Receives both lemniscal and spinothalamic input from the contralateral body.' },
      { finding: 'Right face and half-tongue sensory loss', structure: 'Left VPM nucleus', why: 'Receives trigeminothalamic input from the contralateral face and mouth.' },
      { finding: 'No weakness', structure: 'Internal capsule spared', why: 'Lesion confined to sensory relay nuclei.' },
      { finding: 'No cortical signs', structure: 'Cortex spared', why: 'Excludes larger cortical infarct.' },
    ],
    differential: ['Parietal cortical infarct', 'Lateral brainstem infarct', 'Thalamic hemorrhage', 'Functional sensory loss'],
    pearls: [
      'Pure hemisensory loss including face = thalamus.',
      'Splitting at the midline is a feature of thalamic lacunes as well as functional disorders; the rest of the exam decides.',
    ],
    source: [U_LACUNE, U_POST, M_STROKE],
  },
  {
    id: 'case-flinging-arm-and-leg',
    title: 'Sudden wild flinging of an arm and leg',
    module: 'm9-basal-ganglia-thalamus',
    difficulty: 2,
    vignette:
      'A 78-year-old woman with hypertension and diabetes develops over a few hours continuous, large-amplitude, flinging movements of her left arm and leg. They stop during sleep. Her glucose is 132 mg/dL and HbA1c 7.0%.',
    exam: [
      'Large-amplitude, irregular, proximal flinging movements of the left arm and leg',
      'Strength full on the left when movements allow testing',
      'Reflexes symmetric; plantars flexor',
      'Sensation intact; visual fields full; language normal',
      'No limb ataxia on the right; no rhythmic clonic activity; awake and conversant',
    ],
    steps: [
      {
        prompt: 'Step 1 - What kind of movement disorder, and which system?',
        options: [
          { text: 'Hemiballismus - a basal ganglia circuit disorder', correct: true, feedback: 'Correct. Irregular, large-amplitude proximal flinging movements are ballism (severe proximal chorea), produced by disinhibition of thalamocortical motor drive within the basal ganglia circuit.' },
          { text: 'Focal motor seizure', correct: false, feedback: 'Seizures produce rhythmic clonic jerking, often with march and impaired awareness; ballism is irregular and continuous.' },
          { text: 'Cerebellar intention tremor', correct: false, feedback: 'Intention tremor occurs on goal-directed movement, not at rest as continuous flinging.' },
          { text: 'Myoclonus', correct: false, feedback: 'Myoclonus is brief shock-like jerks.' },
        ],
      },
      {
        prompt: 'Step 2 - Which side is the lesion on?',
        options: [
          { text: 'Right', correct: true, feedback: 'Correct. Basal ganglia influence the motor cortex of the same hemisphere, which controls the contralateral body.' },
          { text: 'Left', correct: false, feedback: 'Basal ganglia lesions cause contralateral movement disorders.' },
          { text: 'Bilateral', correct: false, feedback: 'Bilateral basal ganglia lesions would produce bilateral movements (generalized chorea); this is strictly one-sided.' },
        ],
      },
      {
        prompt: 'Step 3 - Classic precise site?',
        options: [
          { text: 'Right subthalamic nucleus', correct: true, feedback: 'Correct. The STN excites the GPi. When the STN is damaged, GPi output falls, the motor thalamus is disinhibited, and excessive movement results. Lesions of the striatum and other parts of the circuit can also cause hemiballism-hemichorea.' },
          { text: 'Right dentate nucleus', correct: false, feedback: 'Dentate lesions cause ipsilateral ataxia/tremor.' },
          { text: 'Right precentral gyrus', correct: false, feedback: 'Motor cortex lesions cause weakness, and irritative lesions cause seizures.' },
          { text: 'Right substantia nigra pars compacta', correct: false, feedback: 'Loss of nigral dopamine causes parkinsonism (hypokinesia).' },
        ],
      },
      {
        prompt: 'Step 4 - Which metabolic mimic must always be checked?',
        options: [
          { text: 'Nonketotic hyperglycemia (hyperglycemic hemichorea)', correct: true, feedback: 'Correct. Marked hyperglycemia can cause hemichorea-hemiballism with T1 hyperintensity in the contralateral putamen. Glucose is only mildly elevated here, so a small vascular lesion is more likely.' },
          { text: 'Hyponatremia', correct: false, feedback: 'Not a classic cause of hemiballism.' },
          { text: 'Hypocalcemia', correct: false, feedback: 'Causes tetany, seizures; basal ganglia calcification can occur but acute hemiballism is not typical.' },
        ],
      },
    ],
    answer: {
      level: 'basal-ganglia',
      side: 'right',
      site: 'Right subthalamic nucleus',
      preset: 'hemiballismus-stn',
      etiology: 'ischemic',
      vessel: 'Small perforating branches (posterior circulation/PComm-PCA perforators)',
    },
    explanation:
      'Hemiballismus is the most dramatic hyperkinetic disorder of the basal ganglia. In the motor circuit, the subthalamic nucleus provides excitatory drive to the internal globus pallidus, which inhibits the motor thalamus. Loss of the STN reduces pallidal inhibition, so the thalamus excessively excites the motor cortex, producing large involuntary contralateral movements. Small vascular lesions in the STN or striatum are the usual cause in older patients; nonketotic hyperglycemia is an important reversible mimic. Ballism often lessens over weeks.',
    findingMap: [
      { finding: 'Left arm and leg flinging', structure: 'Right subthalamic nucleus', why: 'Loss of excitatory STN drive reduces GPi inhibition of the thalamus, disinhibiting cortical motor output.' },
      { finding: 'Movements cease in sleep', structure: 'Basal ganglia motor circuit', why: 'Typical of basal ganglia hyperkinesias.' },
      { finding: 'No weakness or sensory loss', structure: 'Internal capsule and thalamic sensory nuclei spared', why: 'Lesion is small and confined.' },
    ],
    differential: ['Nonketotic hyperglycemic hemichorea', 'Focal motor seizures', 'Drug-induced chorea', 'Striatal infarct'],
    pearls: [
      'Hemiballism = contralateral STN (classically), but any part of the circuit can be involved.',
      'Always check glucose in acute hemichorea.',
    ],
    source: [U_CHOREA, M_CHOREA, U_POST],
  },
  // =====================================================================================
  // m10 - CORTEX
  // =====================================================================================
  {
    id: 'case-can-write-but-not-read',
    title: 'He can write a letter but cannot read it back',
    module: 'm10-cortex',
    difficulty: 3,
    vignette:
      'A 68-year-old right-handed man with atrial fibrillation suddenly cannot read the newspaper. He wrote a note to his daughter without difficulty but could not read what he had written. He speaks normally.',
    exam: [
      'Right homonymous hemianopia',
      'Cannot read words or sentences; reads slowly letter by letter, sometimes misnaming letters',
      'Writes spontaneously and to dictation normally',
      'Recognizes words spelled aloud to him',
      'Fluent speech; normal comprehension, repetition and object naming',
      'Cannot name colors, although he can match them',
      'Calculation, finger naming and right-left orientation normal',
      'No weakness, sensory loss or neglect',
    ],
    steps: [
      {
        prompt: 'Step 1 - Is this an aphasia?',
        options: [
          { text: 'No - spoken language and writing are normal; this is an isolated reading disorder (pure alexia) from a disconnection', correct: true, feedback: 'Correct. An aphasia would affect spoken language and writing. Preserved writing and recognition of orally spelled words show that the language areas and word knowledge are intact; visual input cannot reach them.' },
          { text: 'Yes - Wernicke aphasia', correct: false, feedback: 'Wernicke aphasia impairs comprehension of speech and produces fluent paraphasic output.' },
          { text: 'Yes - conduction aphasia', correct: false, feedback: 'Conduction aphasia impairs repetition.' },
        ],
      },
      {
        prompt: 'Step 2 - Which lesion explains alexia without agraphia?',
        options: [
          { text: 'Left occipital cortex plus the splenium of the corpus callosum', correct: true, feedback: 'Correct. The left occipital lesion causes the right hemianopia, so words are seen only by the right occipital cortex. The splenial lesion blocks transfer of that information to the left-hemisphere language areas (angular gyrus and visual word form area). Writing, which does not require visual input to language areas, is preserved.' },
          { text: 'Left angular gyrus', correct: false, feedback: 'A dominant angular gyrus lesion causes alexia WITH agraphia, often with Gerstmann syndrome (acalculia, agraphia, finger agnosia, right-left confusion), all absent here.' },
          { text: 'Right occipital lobe', correct: false, feedback: 'Would cause left hemianopia and not interrupt left-hemisphere reading.' },
          { text: 'Left superior temporal gyrus', correct: false, feedback: 'Would cause Wernicke aphasia.' },
        ],
      },
      {
        prompt: 'Step 3 - Which vessel?',
        options: [
          { text: 'Left posterior cerebral artery (calcarine and splenial branches)', correct: true, feedback: 'Correct. The left PCA supplies the occipital lobe, the inferomedial temporal lobe, and the splenium. Color anomia is common with this lesion.' },
          { text: 'Left MCA inferior division', correct: false, feedback: 'MCA infarcts would cause aphasia and spare the splenium.' },
          { text: 'Left ACA', correct: false, feedback: 'ACA supplies the anterior callosum and medial frontal lobes, not the splenium or occipital lobe (except via pericallosal anastomoses).' },
        ],
      },
    ],
    answer: {
      level: 'cortex',
      side: 'left',
      site: 'Left medial occipital cortex and splenium of the corpus callosum',
      preset: 'alexia-without-agraphia',
      etiology: 'ischemic',
      vessel: 'Left posterior cerebral artery',
    },
    explanation:
      'Alexia without agraphia is the classic disconnection syndrome. A left PCA infarct destroys the left visual cortex (right hemianopia) and the splenium of the corpus callosum. Written words can still be seen by the intact right occipital lobe, but that visual information cannot cross the splenium to reach the left hemisphere language areas, so it cannot be read. The language areas themselves are intact, so speech, comprehension and writing are normal and words spelled aloud can be recognized. In contrast, a dominant angular gyrus lesion destroys the reading/writing center itself, causing alexia with agraphia and often Gerstmann syndrome.',
    findingMap: [
      { finding: 'Right homonymous hemianopia', structure: 'Left occipital (calcarine) cortex', why: 'Left visual cortex processes the right visual field.' },
      { finding: 'Cannot read; reads letter by letter', structure: 'Splenium of the corpus callosum', why: 'Disconnects right occipital visual input from left hemisphere language areas.' },
      { finding: 'Writing normal', structure: 'Left angular gyrus and language network intact', why: 'Writing does not depend on the disconnected visual input.' },
      { finding: 'Color anomia', structure: 'Left occipitotemporal disconnection', why: 'Color perception in the right hemisphere is disconnected from naming.' },
      { finding: 'No Gerstmann features', structure: 'Left angular gyrus spared', why: 'Distinguishes from alexia with agraphia.' },
    ],
    differential: ['Alexia with agraphia (angular gyrus, Gerstmann)', 'Wernicke aphasia', 'Hemianopic alexia (reading slowed by field loss only)'],
    pearls: [
      'Alexia without agraphia = left PCA (occipital + splenium).',
      'Alexia with agraphia + acalculia + finger agnosia + right-left confusion = dominant angular gyrus (Gerstmann).',
    ],
    source: [U_APHASIA, U_HH, H_APHASIA, M_STROKE, U_POST],
  },
  {
    id: 'case-sees-only-pieces-after-surgery',
    title: 'After heart surgery he sees only pieces of the world',
    module: 'm10-cortex',
    difficulty: 3,
    vignette:
      'A 64-year-old man underwent coronary bypass surgery complicated by prolonged hypotension. After extubation he says he can see, but "everything comes in pieces". He cannot find the cup on his tray and reaches past it. He cannot read a paragraph, although he can read single words.',
    exam: [
      'Visual acuity 20/30 in each eye; visual fields full to single targets',
      'Describes single objects in a busy picture but cannot describe the overall scene (simultanagnosia)',
      'Misreaches for objects under visual guidance, but touches his own nose and knee accurately (optic ataxia)',
      'Cannot voluntarily direct gaze to a target, although spontaneous eye movements are full (ocular motor apraxia)',
      'Language normal; strength and sensation normal',
      'Pupils equal and reactive; fundi normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Primary visual pathway or higher-order visual processing?',
        options: [
          { text: 'Higher-order (dorsal "where/how" stream)', correct: true, feedback: 'Correct. Acuity and fields are preserved; the problem is integrating spatial information, guiding reaching and directing gaze - functions of the dorsal parieto-occipital stream.' },
          { text: 'Optic nerves', correct: false, feedback: 'Acuity is good and pupils are normal.' },
          { text: 'Bilateral calcarine cortex', correct: false, feedback: 'Bilateral calcarine lesions cause cortical blindness with loss of fields.' },
        ],
      },
      {
        prompt: 'Step 2 - Where are the lesions?',
        options: [
          { text: 'Bilateral parieto-occipital cortex', correct: true, feedback: 'Correct. Balint syndrome (simultanagnosia, optic ataxia, ocular motor apraxia) requires bilateral dorsal parieto-occipital damage.' },
          { text: 'Bilateral occipitotemporal (ventral stream)', correct: false, feedback: 'Ventral stream lesions cause prosopagnosia, object agnosia and achromatopsia (the "what" stream).' },
          { text: 'Left angular gyrus', correct: false, feedback: 'Would cause alexia with agraphia and Gerstmann features.' },
          { text: 'Bilateral frontal eye fields', correct: false, feedback: 'Would not explain simultanagnosia or optic ataxia.' },
        ],
      },
      {
        prompt: 'Step 3 - Mechanism?',
        options: [
          { text: 'Bilateral watershed (MCA-PCA border zone) infarcts from global hypoperfusion', correct: true, feedback: 'Correct. The posterior border zones between MCA and PCA territories lie in the parieto-occipital region and are vulnerable to prolonged hypotension.' },
          { text: 'Single left MCA embolus', correct: false, feedback: 'A single unilateral lesion does not produce Balint syndrome.' },
          { text: 'Top of the basilar embolus', correct: false, feedback: 'Would produce occipital (calcarine) infarcts with field loss, plus midbrain/thalamic signs.' },
        ],
      },
    ],
    answer: {
      level: 'cortex',
      side: 'bilateral',
      site: 'Bilateral dorsal parieto-occipital cortex (posterior MCA-PCA border zones)',
      preset: 'balint',
      etiology: 'ischemic',
      vessel: 'Bilateral posterior MCA-PCA watershed (border zone) territories',
    },
    explanation:
      'Visual information leaves the occipital cortex along two streams: a ventral stream into the temporal lobe for recognizing objects ("what") and a dorsal stream into the parietal lobe for spatial localization and visually guided action ("where/how"). Bilateral damage to the dorsal stream produces Balint syndrome: simultanagnosia (seeing only one thing at a time), optic ataxia (misreaching under visual guidance), and ocular motor apraxia (difficulty directing gaze voluntarily). These regions lie in the posterior border zone between MCA and PCA territories and are typically injured by global hypoperfusion, such as hypotension during cardiac surgery.',
    findingMap: [
      { finding: 'Simultanagnosia', structure: 'Bilateral parieto-occipital (dorsal stream)', why: 'Inability to integrate multiple elements of a scene.' },
      { finding: 'Optic ataxia', structure: 'Bilateral superior parietal lobule/intraparietal sulcus', why: 'Visuomotor transformation for reaching is lost; proprioceptively guided movement is intact.' },
      { finding: 'Ocular motor apraxia', structure: 'Parietal eye fields and connections', why: 'Voluntary visually guided saccades are impaired.' },
      { finding: 'Normal acuity and fields', structure: 'Primary visual pathway intact', why: 'Excludes primary visual loss.' },
    ],
    differential: ['Posterior cortical atrophy (Alzheimer variant)', 'PRES', 'Cortical blindness', 'Bilateral PCA infarcts'],
    pearls: [
      'Balint triad: simultanagnosia, optic ataxia, ocular motor apraxia - bilateral parieto-occipital.',
      'Watershed infarcts follow hypotension; posterior border zones cause Balint, anterior ones cause "man-in-a-barrel" weakness.',
    ],
    source: [M_STROKE, H_CVD, H_APHASIA],
  },
  // =====================================================================================
  // m11 - VASCULAR
  // =====================================================================================
  {
    id: 'case-effortful-speech-weak-arm',
    title: 'Effortful speech and a weak right arm',
    module: 'm11-vascular',
    difficulty: 1,
    vignette:
      'A 72-year-old right-handed man with atrial fibrillation suddenly develops right arm weakness and difficulty speaking while watching television. His wife brings him in 1 hour after onset.',
    exam: [
      'Nonfluent, effortful speech with short phrases and omitted grammatical words',
      'Follows simple commands; comprehension of complex sentences mildly impaired',
      'Impaired repetition and naming; aware of errors and frustrated',
      'Right lower facial weakness with forehead spared',
      'Right arm 2/5, right hand 1/5, right leg 4/5; right Babinski',
      'Reduced graphesthesia in the right hand',
      'Visual fields full; eyes deviate slightly to the left but cross midline with effort',
    ],
    steps: [
      {
        prompt: 'Step 1 - Cortical or subcortical?',
        options: [
          { text: 'Cortical - aphasia is a cortical sign', correct: true, feedback: 'Correct. Aphasia, gaze deviation and cortical sensory loss indicate cortical involvement. A lacunar infarct in the internal capsule causes pure motor hemiparesis without aphasia.' },
          { text: 'Internal capsule lacune', correct: false, feedback: 'Pure motor lacunes affect face, arm and leg equally and do not cause aphasia.' },
          { text: 'Brainstem', correct: false, feedback: 'No cranial nerve signs or crossed findings; aphasia excludes the brainstem.' },
        ],
      },
      {
        prompt: 'Step 2 - Which hemisphere?',
        options: [
          { text: 'Left (dominant)', correct: true, feedback: 'Correct. Right-sided weakness and aphasia in a right-handed patient localize to the left hemisphere.' },
          { text: 'Right', correct: false, feedback: 'Right-sided weakness indicates a left hemisphere lesion.' },
          { text: 'Bilateral hemispheres', correct: false, feedback: 'One embolic event in one hemisphere explains a unilateral hemiparesis with aphasia; bilateral lesions would give bilateral signs and usually reduced alertness.' },
        ],
      },
      {
        prompt: 'Step 3 - Which arterial territory?',
        options: [
          { text: 'Left MCA superior division', correct: true, feedback: 'Correct. The superior division supplies the inferior frontal gyrus (Broca area), the precentral and postcentral gyri for face and arm, and the frontal eye field. Face/arm > leg weakness with nonfluent aphasia and spared visual fields (optic radiations, supplied by the inferior division, are spared) fit.' },
          { text: 'Left MCA inferior division', correct: false, feedback: 'The inferior division supplies the temporal lobe and inferior parietal lobule: fluent (Wernicke) aphasia, a right upper quadrantanopia, little weakness.' },
          { text: 'Left MCA stem (M1)', correct: false, feedback: 'M1 occlusion causes global aphasia, dense hemiplegia including the leg (lenticulostriates to the capsule), hemianopia and forced gaze deviation.' },
          { text: 'Left ACA', correct: false, feedback: 'ACA causes leg > arm weakness without nonfluent aphasia (transcortical motor aphasia is possible with SMA involvement).' },
        ],
      },
    ],
    answer: {
      level: 'cortex',
      side: 'left',
      site: 'Left inferior frontal gyrus (Broca area) and perirolandic face/arm cortex',
      preset: 'mca-sup-l',
      etiology: 'ischemic',
      vessel: 'Left MCA superior division (M2), cardioembolic',
    },
    explanation:
      'Nonfluent aphasia with agrammatism and relatively preserved comprehension localizes to the dominant inferior frontal gyrus. Face and arm weakness greater than leg reflects the lateral convexity homunculus (face and hand lateral, leg medial in ACA territory). Cortical sensory loss reflects adjacent postcentral cortex. The superior division of the MCA supplies all of these, but not the temporal lobe or optic radiations, so fields are normal. Atrial fibrillation suggests an embolus to the M2 superior division; with onset 1 hour ago, the patient should be evaluated immediately for thrombolysis and thrombectomy.',
    findingMap: [
      { finding: 'Nonfluent, agrammatic speech', structure: 'Left inferior frontal gyrus (Broca area)', why: 'Motor speech planning and grammar.' },
      { finding: 'Right face/arm > leg weakness', structure: 'Left precentral gyrus lateral convexity', why: 'Face and hand areas are lateral (MCA); leg area is medial (ACA).' },
      { finding: 'Reduced right hand graphesthesia', structure: 'Left postcentral gyrus', why: 'Cortical sensory processing.' },
      { finding: 'Leftward gaze deviation', structure: 'Left frontal eye field', why: 'Unopposed right FEF pushes eyes toward the lesion.' },
      { finding: 'Visual fields full', structure: 'Optic radiations spared', why: 'Supplied by the inferior division.' },
    ],
    differential: ['MCA stem occlusion', 'Internal capsule lacune', 'Todd paralysis', 'Hypoglycemia'],
    pearls: [
      'Aphasia or neglect excludes a lacunar syndrome.',
      'Superior division: Broca + face/arm weakness; inferior division: Wernicke + field cut.',
    ],
    source: [M_STROKE, U_APHASIA, U_STROKE_SUB, H_CVD],
  },
  {
    id: 'case-ignores-left-side-denies-problem',
    title: 'She ignores her left side and says nothing is wrong',
    module: 'm11-vascular',
    difficulty: 2,
    vignette:
      'A 77-year-old right-handed woman with atrial fibrillation is brought in because, since this morning, she bumps into objects on her left, leaves food on the left half of her plate, and seems confused. She insists that she is fine.',
    exam: [
      'Left homonymous field defect, denser in the upper quadrant',
      'Line bisection deviates to the right; draws only the right half of a clock',
      'Extinction of left-sided stimuli on double simultaneous tactile and visual stimulation',
      'Denies any deficit (anosognosia); impaired copying of a cube (constructional apraxia)',
      'Left arm minimal pronator drift; strength otherwise 5/5; face symmetric',
      'Language fluent with normal comprehension and repetition',
      'Primary sensation to single stimuli intact',
    ],
    steps: [
      {
        prompt: 'Step 1 - Which hemisphere and which lobe?',
        options: [
          { text: 'Right (nondominant) parietal-temporal cortex', correct: true, feedback: 'Correct. Hemispatial neglect, extinction, anosognosia and constructional apraxia are signs of nondominant (usually right) inferior parietal and temporoparietal damage. The right hemisphere attends to both sides of space, while the left attends mainly to the right side, so right lesions cause severe left neglect.' },
          { text: 'Left parietal cortex', correct: false, feedback: 'Left parietal lesions cause aphasia and Gerstmann features; right neglect is usually mild.' },
          { text: 'Right internal capsule', correct: false, feedback: 'Capsular lesions cause weakness, not neglect and anosognosia.' },
          { text: 'Right occipital lobe only', correct: false, feedback: 'Would cause hemianopia without neglect or anosognosia.' },
        ],
      },
      {
        prompt: 'Step 2 - Superior or inferior division of the right MCA?',
        options: [
          { text: 'Inferior division', correct: true, feedback: 'Correct. The inferior division supplies the temporal lobe and inferior parietal lobule. Neglect and a field defect with minimal weakness point here; a superior division infarct would cause prominent left face/arm weakness.' },
          { text: 'Superior division', correct: false, feedback: 'Would cause significant left face and arm weakness with frontal signs.' },
          { text: 'MCA stem', correct: false, feedback: 'Would cause dense hemiplegia as well.' },
        ],
      },
      {
        prompt: 'Step 3 - Why is the field defect denser in the upper quadrant?',
        options: [
          { text: 'Meyer loop in the temporal lobe carries fibers from the inferior retina (upper visual field)', correct: true, feedback: 'Correct. Inferior optic radiation fibers loop forward around the temporal horn (Meyer loop) and are damaged by temporal lesions, causing a contralateral superior quadrantanopia ("pie in the sky"). Parietal radiations carry the lower field.' },
          { text: 'Parietal optic radiations carry the upper field', correct: false, feedback: 'Parietal radiations carry the lower field; damage causes inferior quadrantanopia.' },
          { text: 'Optic tract lesion', correct: false, feedback: 'Optic tract lesions cause an incongruous (or complete) contralateral homonymous hemianopia, often with a contralateral RAPD.' },
          { text: 'Neglect alone', correct: false, feedback: 'Neglect can mimic field loss, but quadrant-specific loss reflects radiation damage.' },
        ],
      },
    ],
    answer: {
      level: 'cortex',
      side: 'right',
      site: 'Right inferior parietal lobule and temporal lobe including Meyer loop',
      preset: 'mca-inf-r',
      etiology: 'ischemic',
      vessel: 'Right MCA inferior division (M2), cardioembolic',
    },
    explanation:
      'Neglect, extinction, anosognosia and constructional apraxia point to the nondominant parietal lobe. Little weakness indicates that the frontal and perirolandic cortex (superior division) is spared, so the lesion lies in the inferior division territory (temporal lobe and inferior parietal lobule). The superior quadrant field defect reflects damage to Meyer loop, the inferior optic radiation fibers that sweep through the temporal lobe. Such patients often appear "confused" rather than focally deficient, and their stroke may be missed because they deny symptoms.',
    findingMap: [
      { finding: 'Left hemispatial neglect', structure: 'Right inferior parietal lobule/temporoparietal junction', why: 'Right hemisphere directs attention to both hemispaces.' },
      { finding: 'Extinction to double simultaneous stimulation', structure: 'Right parietal attentional network', why: 'Competing stimuli on the right capture attention.' },
      { finding: 'Anosognosia', structure: 'Right parietal cortex', why: 'Impaired awareness of deficit with nondominant parietal lesions.' },
      { finding: 'Left superior quadrantanopia', structure: 'Right Meyer loop (temporal optic radiations)', why: 'Carries inferior retinal fibers representing the upper visual field.' },
      { finding: 'Minimal weakness', structure: 'Right motor cortex spared', why: 'Superior division territory not involved.' },
    ],
    differential: ['Delirium', 'Right PCA infarct', 'Right MCA stem infarct', 'Seizure with postictal state'],
    pearls: [
      'Temporal lesions: "pie in the sky" (upper) quadrantanopia; parietal lesions: "pie on the floor".',
      'Nondominant parietal stroke can present as "confusion".',
    ],
    source: [M_STROKE, U_HH, M_VIS, H_CVD],
  },
  {
    id: 'case-leg-weakness-incontinence-apathy',
    title: 'A weak leg, incontinence, and apathy',
    module: 'm11-vascular',
    difficulty: 2,
    vignette:
      'A 69-year-old woman with hypertension and atrial fibrillation suddenly develops weakness of the left leg. Her husband notices she is unusually quiet and slow to respond, and she was incontinent of urine.',
    exam: [
      'Left leg 1/5 at hip and ankle; left shoulder abduction 4+/5; left hand and face strength normal',
      'Left Babinski sign',
      'Reduced position sense and graphesthesia on the left foot',
      'Grasp reflex in the left hand',
      'Abulia: long delays before answering, few spontaneous words, but no aphasia',
      'Visual fields full; no neglect on line bisection',
    ],
    steps: [
      {
        prompt: 'Step 1 - UMN leg weakness with grasp reflex and abulia: where?',
        options: [
          { text: 'Medial frontal and parietal cortex (paracentral lobule)', correct: true, feedback: 'Correct. The leg area of the motor and sensory homunculus lies on the medial surface of the hemisphere, adjacent to the SMA and medial prefrontal areas responsible for initiation (abulia), grasp reflex, and micturition control.' },
          { text: 'Thoracic spinal cord', correct: false, feedback: 'A cord lesion would not cause grasp reflex or abulia and would usually affect both legs or cause crossed pain loss.' },
          { text: 'Internal capsule', correct: false, feedback: 'Capsular lesions cause face/arm/leg weakness, not leg-predominant weakness with frontal signs.' },
          { text: 'Common fibular nerve', correct: false, feedback: 'LMN lesions do not cause Babinski signs or hip weakness.' },
        ],
      },
      {
        prompt: 'Step 2 - Which side and vessel?',
        options: [
          { text: 'Right anterior cerebral artery', correct: true, feedback: 'Correct. The ACA supplies the medial frontal and parietal lobes; left leg weakness indicates the right ACA.' },
          { text: 'Left ACA', correct: false, feedback: 'Would cause right leg weakness.' },
          { text: 'Right MCA superior division', correct: false, feedback: 'Would cause face/arm > leg weakness.' },
          { text: 'Right PCA', correct: false, feedback: 'Would cause hemianopia without leg weakness.' },
        ],
      },
      {
        prompt: 'Step 3 - Why is she incontinent?',
        options: [
          { text: 'The medial frontal lobe exerts voluntary inhibitory control over the pontine micturition center', correct: true, feedback: 'Correct. Medial frontal lesions cause urgency and incontinence, often with lack of concern; it is more marked with bilateral involvement.' },
          { text: 'Sacral root damage', correct: false, feedback: 'No LMN or saddle signs.' },
          { text: 'Urinary infection', correct: false, feedback: 'May coexist, but the abrupt onset with frontal signs points to the lesion.' },
        ],
      },
    ],
    answer: {
      level: 'cortex',
      side: 'right',
      site: 'Right medial frontal and parietal cortex (paracentral lobule, SMA, medial prefrontal)',
      preset: 'aca-r',
      etiology: 'ischemic',
      vessel: 'Right anterior cerebral artery (pericallosal/callosomarginal)',
    },
    explanation:
      'The motor and sensory homunculus is draped over the hemisphere with the leg on the medial surface, supplied by the ACA, and the face and hand on the lateral convexity, supplied by the MCA. A leg-predominant contralateral UMN weakness with cortical sensory loss in the foot points to the ACA territory. Medial frontal involvement adds abulia, a grasp reflex and urinary incontinence. With a left ACA lesion, callosal involvement can also produce left-hand apraxia or alien hand phenomena.',
    findingMap: [
      { finding: 'Left leg weakness > arm, face spared', structure: 'Right paracentral lobule (medial motor cortex)', why: 'Leg representation lies on the medial surface.' },
      { finding: 'Left foot cortical sensory loss', structure: 'Right medial postcentral cortex', why: 'Leg sensory representation is medial.' },
      { finding: 'Left grasp reflex', structure: 'Right medial frontal (SMA/premotor)', why: 'Release of primitive reflex with frontal damage.' },
      { finding: 'Abulia', structure: 'Medial prefrontal/anterior cingulate cortex', why: 'Reduced initiation and motivation.' },
      { finding: 'Urinary incontinence', structure: 'Medial frontal micturition control', why: 'Loss of cortical inhibition of the pontine micturition center.' },
    ],
    differential: ['Parasagittal meningioma', 'Spinal cord lesion', 'MCA stroke', 'Bilateral ACA infarction (paraparesis + abulia)'],
    pearls: [
      'Leg > arm = ACA (or parasagittal); face/arm > leg = MCA.',
      'Incontinence and abulia with leg weakness point to the medial frontal lobe.',
    ],
    source: [M_STROKE, H_CVD, U_STROKE_SUB],
  },
  {
    id: 'case-drowsy-blind-but-denies-it',
    title: 'Drowsy, blind, and insisting he can see',
    module: 'm11-vascular',
    difficulty: 3,
    vignette:
      'A 70-year-old man with atrial fibrillation who stopped his anticoagulant is found confused and drowsy. When asked, he says he sees perfectly well and describes visitors in the room who are not there.',
    exam: [
      'Hypersomnolent but arousable to voice; disoriented',
      'No blink to threat in either visual field; cannot count fingers; confabulates descriptions of objects',
      'Pupils 3 mm, equal, reacting to light; fundi normal',
      'Impaired voluntary upgaze and downgaze; horizontal gaze full; convergence impaired',
      'Cannot recall any of 3 words at 5 minutes',
      'Moves all four limbs; no clear hemiparesis; plantar responses flexor',
    ],
    steps: [
      {
        prompt: 'Step 1 - The patient cannot see, but pupils react and fundi are normal. Where is the visual lesion?',
        options: [
          { text: 'Bilateral occipital cortex (cortical blindness), with denial (Anton syndrome)', correct: true, feedback: 'Correct. The pupillary light reflex leaves the visual pathway at the optic tract to the pretectum, before the lateral geniculate. Normal pupils and fundi with blindness mean a retrogeniculate lesion; denial and confabulation of vision is Anton syndrome.' },
          { text: 'Bilateral optic neuropathy', correct: false, feedback: 'Severe bilateral optic neuropathy would impair the pupillary light reflex.' },
          { text: 'Chiasm', correct: false, feedback: 'Chiasmal lesions cause bitemporal defects and would affect pupils with severe loss.' },
          { text: 'Functional visual loss', correct: false, feedback: 'Somnolence, vertical gaze palsy and amnesia are objective deficits.' },
        ],
      },
      {
        prompt: 'Step 2 - Can a single vascular event explain blindness, vertical gaze palsy, somnolence, and amnesia?',
        options: [
          { text: 'Yes - an embolus at the top of the basilar artery affecting both PCAs, the rostral midbrain and the thalami', correct: true, feedback: 'Correct. The distal basilar gives rise to both PCAs (occipital lobes, medial temporal lobes) and to thalamoperforating and mesencephalic branches (thalamus: arousal, memory; rostral midbrain: vertical gaze).' },
          { text: 'No - bilateral carotid disease', correct: false, feedback: 'The carotids do not supply the midbrain or (usually) the occipital lobes.' },
          { text: 'No - PRES plus a separate brainstem stroke', correct: false, feedback: 'PRES can cause cortical blindness, but not vertical gaze palsy. Parsimony favors one embolus.' },
        ],
      },
      {
        prompt: 'Step 3 - Which immediate action?',
        options: [
          { text: 'Emergent CT/CT angiography and consideration of endovascular thrombectomy', correct: true, feedback: 'Correct. Distal basilar occlusion is a large-vessel occlusion with high morbidity; reperfusion is time-critical.' },
          { text: 'EEG for nonconvulsive status', correct: false, feedback: 'May be considered later, but vascular imaging comes first given focal brainstem signs.' },
          { text: 'Ophthalmology referral', correct: false, feedback: 'The eyes are normal; the lesion is central.' },
        ],
      },
    ],
    answer: {
      level: 'multifocal',
      side: 'bilateral',
      site: 'Bilateral occipital cortex, medial temporal lobes, thalami and rostral midbrain (top of the basilar syndrome)',
      preset: 'top-of-basilar',
      etiology: 'ischemic',
      vessel: 'Rostral basilar artery (both PCAs, thalamoperforating and mesencephalic perforators)',
    },
    explanation:
      'Blindness with normal pupils and fundi localizes behind the lateral geniculate nucleus; bilateral occipital involvement produces cortical blindness, and unawareness of the blindness with confabulation is Anton syndrome. Vertical gaze palsy (rostral midbrain), hypersomnolence (thalamus/rostral reticular activating system), and amnesia (thalamus and medial temporal lobes) are all supplied by branches of the distal basilar artery. A single embolus lodging at the basilar bifurcation therefore explains everything: the top of the basilar syndrome.',
    findingMap: [
      { finding: 'Cortical blindness with reactive pupils', structure: 'Bilateral calcarine cortex (PCAs)', why: 'Pupillary afferents leave before the geniculate; the occipital cortex is beyond the reflex arc.' },
      { finding: 'Denial of blindness, confabulation', structure: 'Bilateral occipital and associative cortex (Anton syndrome)', why: 'Loss of awareness of the visual deficit.' },
      { finding: 'Vertical gaze palsy', structure: 'Rostral midbrain (riMLF, posterior commissure)', why: 'Vertical gaze centers supplied by mesencephalic perforators.' },
      { finding: 'Hypersomnolence', structure: 'Paramedian thalami/rostral midbrain reticular formation', why: 'Arousal pathways supplied by thalamoperforating arteries.' },
      { finding: 'Amnesia', structure: 'Medial thalami and medial temporal lobes', why: 'Memory circuits supplied by PCA branches.' },
    ],
    differential: ['PRES', 'Artery of Percheron infarction', 'Bilateral PCA emboli', 'Nonconvulsive status epilepticus'],
    pearls: [
      'Blindness + normal pupils = retrogeniculate (cortical) lesion.',
      'Somnolence + vertical gaze palsy + visual loss = top of the basilar.',
    ],
    source: [U_POST, U_HH, M_VIS, M_STROKE],
  },
  // =====================================================================================
  // m12 - COMA & HERNIATION
  // =====================================================================================
  {
    id: 'case-lucid-interval-blown-pupil',
    title: 'Talking after a fall, then a dilated pupil',
    module: 'm12-coma-herniation',
    difficulty: 3,
    vignette:
      'A 45-year-old man falls from a ladder and strikes the left side of his head. He is briefly dazed but then talks normally in the emergency department. Two hours later he complains of worsening headache, vomits, and becomes progressively drowsy.',
    exam: [
      'GCS 10 (opens eyes to pain E2, localizes M5, inappropriate words V3)',
      'Left pupil 7 mm and unreactive; right pupil 3 mm and reactive',
      'Left eye deviated down and out when lids are opened',
      'Left arm and leg weaker than right; left Babinski sign',
      'Right limbs localize to pain',
      'Left temporal scalp swelling',
    ],
    steps: [
      {
        prompt: 'Step 1 - What is happening?',
        options: [
          { text: 'Transtentorial (uncal) herniation compressing the left CN III', correct: true, feedback: 'Correct. An expanding supratentorial mass pushes the medial temporal lobe (uncus) over the tentorial edge, compressing CN III (pupillomotor fibers first, producing a dilated pupil) and then the midbrain.' },
          { text: 'Left midbrain infarct (Weber)', correct: false, feedback: 'The trauma, lucid interval and progressive decline indicate an expanding mass.' },
          { text: 'Postictal state', correct: false, feedback: 'A fixed dilated pupil with deteriorating consciousness is herniation until proven otherwise.' },
        ],
      },
      {
        prompt: 'Step 2 - Which side is the mass?',
        options: [
          { text: 'Left - the dilated pupil is the more reliable lateralizing sign', correct: true, feedback: 'Correct. The pupil dilates on the side of the herniating uncus in the large majority of cases; the hemiparesis can be misleading.' },
          { text: 'Right - the hemiparesis is on the left', correct: false, feedback: 'A common trap. Hemiparesis ipsilateral to the mass occurs when the opposite cerebral peduncle is compressed against the tentorium (Kernohan notch phenomenon).' },
          { text: 'Cannot be determined clinically', correct: false, feedback: 'The pupil strongly lateralizes; also the scalp swelling is on the left.' },
        ],
      },
      {
        prompt: 'Step 3 - Why is the weakness on the left, ipsilateral to the mass?',
        options: [
          { text: 'The midbrain is shifted so that the right cerebral peduncle is compressed against the right tentorial edge (Kernohan notch)', correct: true, feedback: 'Correct. The right peduncle carries corticospinal fibers for the left body, producing a false localizing ipsilateral hemiparesis.' },
          { text: 'A second lesion in the right hemisphere', correct: false, feedback: 'Possible but not necessary; Kernohan notch explains it.' },
          { text: 'Uncrossed corticospinal fibers', correct: false, feedback: 'A minor uncrossed component does not explain a hemiparesis.' },
        ],
      },
      {
        prompt: 'Step 4 - Most likely lesion?',
        options: [
          { text: 'Left temporal epidural hematoma from a torn middle meningeal artery', correct: true, feedback: 'Correct. A temporal bone fracture tears the middle meningeal artery; arterial bleeding strips the dura and expands quickly after a lucid interval. Emergent CT and evacuation are needed.' },
          { text: 'Chronic subdural hematoma', correct: false, feedback: 'Chronic subdurals evolve over weeks.' },
          { text: 'Diffuse axonal injury', correct: false, feedback: 'DAI causes immediate coma, not a lucid interval with lateralized herniation.' },
        ],
      },
    ],
    answer: {
      level: 'midbrain',
      side: 'left',
      site: 'Left uncal herniation compressing the left CN III and displacing the midbrain so the right cerebral peduncle hits the tentorium (Kernohan notch)',
      preset: 'cn3-compressive-l',
      etiology: 'traumatic',
      vessel: 'Middle meningeal artery (epidural hematoma)',
    },
    explanation:
      'A lucid interval followed by headache, vomiting and declining consciousness after temporal trauma is classic for an epidural hematoma. As it expands, the medial temporal lobe herniates over the tentorium. CN III, running between the posterior cerebral and superior cerebellar arteries near the tentorial edge, is compressed first: the superficial pupillary fibers fail and the pupil dilates on the side of the mass. Further shift pushes the midbrain against the opposite tentorial edge, notching the contralateral cerebral peduncle and producing a hemiparesis on the same side as the mass - a false localizing sign. The pupil is therefore the better guide to the side of the lesion.',
    findingMap: [
      { finding: 'Left fixed dilated pupil', structure: 'Left CN III compressed by the uncus', why: 'Superficial parasympathetic fibers are affected first.' },
      { finding: 'Left eye down and out', structure: 'Left CN III motor fibers', why: 'Progressive compression.' },
      { finding: 'Left hemiparesis', structure: 'Right cerebral peduncle compressed against the tentorium (Kernohan notch)', why: 'Peduncle carries fibers for the left body.' },
      { finding: 'Declining consciousness', structure: 'Midbrain reticular activating system', why: 'Distortion and compression of the upper brainstem.' },
    ],
    differential: ['Acute subdural hematoma', 'Temporal contusion', 'Posterior communicating artery aneurysm rupture'],
    pearls: [
      'In herniation, trust the pupil more than the hemiparesis for side.',
      'Lucid interval after temporal blow = epidural hematoma until proven otherwise.',
    ],
    source: [M_COMA, H_COMA, U_COMA, M_TBI],
  },
  // =====================================================================================
  // m13 - INTEGRATION
  // =====================================================================================
  {
    id: 'case-headache-papilledema-esotropia',
    title: 'Headache, blurred vision, and crossed eyes',
    module: 'm13-integration',
    difficulty: 3,
    vignette:
      'A 26-year-old woman with obesity (BMI 38) has 3 months of daily headaches, a whooshing sound in her ears with her heartbeat, and brief graying-out of vision when she stands. For a week she has had horizontal double vision, worse at a distance and when looking left.',
    exam: [
      'Bilateral papilledema (grade 3)',
      'Left abduction deficit with esotropia worse at distance and on left gaze',
      'Visual acuity 20/20 in each eye; enlarged blind spots on perimetry',
      'Pupils equal and reactive; no RAPD',
      'Other cranial nerves normal; no ptosis; facial sensation and strength normal',
      'Alert; limbs normal; no meningismus',
      'MRI: empty sella, flattened posterior globes, transverse sinus narrowing; no mass. MR venography: no thrombosis',
      'Lumbar puncture: opening pressure 38 cm H2O; normal cells, protein, and glucose',
    ],
    steps: [
      {
        prompt: 'Step 1 - What does the combination of headache, pulsatile tinnitus, transient visual obscurations and papilledema indicate?',
        options: [
          { text: 'Raised intracranial pressure', correct: true, feedback: 'Correct. Papilledema is optic disc swelling due to raised intracranial pressure transmitted along the optic nerve sheath. Transient obscurations and pulsatile tinnitus are typical symptoms.' },
          { text: 'Bilateral optic neuritis', correct: false, feedback: 'Optic neuritis reduces acuity and color vision, causes pain on eye movement, and an RAPD if asymmetric.' },
          { text: 'Migraine', correct: false, feedback: 'Migraine does not cause papilledema.' },
        ],
      },
      {
        prompt: 'Step 2 - What does the left CN VI palsy localize?',
        options: [
          { text: 'Nothing specific - CN VI palsy is a false localizing sign of raised intracranial pressure', correct: true, feedback: 'Correct. CN VI has a long subarachnoid course up the clivus and through Dorello canal; raised pressure stretches or compresses it. It can be unilateral or bilateral and does not indicate a lesion at the nerve.' },
          { text: 'Left pontine lesion', correct: false, feedback: 'An abducens nucleus lesion causes a gaze palsy, and the MRI shows no lesion.' },
          { text: 'Left cavernous sinus', correct: false, feedback: 'No other cavernous sinus nerves are involved, and MRI is normal.' },
          { text: 'Myasthenia gravis', correct: false, feedback: 'MG does not cause papilledema.' },
        ],
      },
      {
        prompt: 'Step 3 - Which diagnosis must be excluded before diagnosing idiopathic intracranial hypertension?',
        options: [
          { text: 'Cerebral venous sinus thrombosis, mass lesions, and secondary causes (drugs such as tetracyclines, retinoids)', correct: true, feedback: 'Correct. IIH requires normal brain imaging (except signs of raised pressure), no venous thrombosis, normal CSF composition and elevated opening pressure. Venous thrombosis can mimic IIH exactly.' },
          { text: 'Nothing; obesity is diagnostic', correct: false, feedback: 'IIH is a diagnosis of exclusion.' },
          { text: 'Multiple sclerosis', correct: false, feedback: 'MS does not cause papilledema.' },
        ],
      },
      {
        prompt: 'Step 4 - What is the main threat?',
        options: [
          { text: 'Permanent vision loss from chronic papilledema; follow visual fields closely', correct: true, feedback: 'Correct. Visual field loss is the key morbidity. Treatment includes weight loss and acetazolamide; rapidly progressive loss may need surgical intervention.' },
          { text: 'Herniation', correct: false, feedback: 'Herniation is not typical in IIH.' },
          { text: 'Permanent CN VI palsy', correct: false, feedback: 'The CN VI palsy usually resolves when pressure is controlled.' },
        ],
      },
    ],
    answer: {
      level: 'diffuse',
      side: 'left',
      site: 'Left CN VI stretched along the clivus/Dorello canal by raised intracranial pressure (false localizing sign)',
      preset: 'cn6-l',
    },
    explanation:
      'Not every cranial nerve palsy localizes. In raised intracranial pressure, the abducens nerve, with its long subarachnoid course from the pontomedullary junction up the clivus and through Dorello canal, is susceptible to stretch and compression, producing unilateral or bilateral abduction deficits. The key is the context: papilledema, headache, pulsatile tinnitus and transient visual obscurations. IIH is diagnosed after excluding mass lesions, venous sinus thrombosis and secondary causes, and documenting elevated opening pressure with normal CSF. The danger is to vision.',
    findingMap: [
      { finding: 'Bilateral papilledema', structure: 'Optic nerve heads (raised CSF pressure in the optic nerve sheath)', why: 'Impaired axoplasmic flow causes disc swelling.' },
      { finding: 'Left abduction deficit', structure: 'Left CN VI along the clivus/Dorello canal', why: 'Stretched by raised pressure - non-localizing.' },
      { finding: 'Transient visual obscurations', structure: 'Swollen optic discs', why: 'Transient ischemia of the optic nerve head with postural changes.' },
      { finding: 'Pulsatile tinnitus', structure: 'Turbulent flow in narrowed transverse sinuses', why: 'Common in IIH.' },
      { finding: 'Enlarged blind spots', structure: 'Peripapillary retina', why: 'Swollen disc displaces retina.' },
    ],
    differential: ['Cerebral venous sinus thrombosis', 'Intracranial mass', 'Pontine lesion', 'Pseudopapilledema'],
    pearls: [
      'CN VI palsy can be a false localizing sign of raised intracranial pressure (and of low pressure).',
      'Always image the venous sinuses before diagnosing IIH.',
    ],
    source: [U_CN6, U_PAPILL, M_LOC],
  },
  {
    id: 'case-leg-wont-work-after-crash',
    title: 'A leg that will not work after a minor accident',
    module: 'm13-integration',
    difficulty: 2,
    vignette:
      'A 32-year-old woman was in a minor car accident 2 days ago without head injury. Since then her left leg "will not work" and she drags it; the left side of her body feels numb. She is distressed and frustrated.',
    exam: [
      'Left hip extension 1/5 on direct testing, but strong involuntary left hip extension when she flexes the right hip against resistance (positive Hoover sign)',
      'Hip abductor sign positive',
      'Give-way weakness with sudden collapse of effort',
      'Reflexes 2+ and symmetric; plantars flexor; tone normal',
      'Pinprick reduced over the entire left side, splitting exactly at the midline; vibration perceived differently on the left and right of the sternum and forehead',
      'Drags the left leg behind with the foot externally rotated (not circumducting)',
      'MRI brain and spine normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - Which finding is the strongest positive evidence for a functional disorder?',
        options: [
          { text: 'Positive Hoover sign', correct: true, feedback: 'Correct. Weakness of voluntary hip extension with normal involuntary hip extension during contralateral hip flexion shows that the motor pathways work. Functional neurological disorder is diagnosed on positive signs of internal inconsistency, not just by excluding disease.' },
          { text: 'Normal reflexes', correct: false, feedback: 'Acute UMN lesions often have normal reflexes in the first days, so normal reflexes do not exclude structural disease.' },
          { text: 'Recent stressful event', correct: false, feedback: 'Stressors are neither necessary nor sufficient; many people with FND report none.' },
          { text: 'Give-way weakness alone', correct: false, feedback: 'Give-way can occur with pain or poor understanding; it is supportive, not diagnostic alone.' },
        ],
      },
      {
        prompt: 'Step 2 - Why does vibration splitting at the midline suggest a non-structural cause?',
        options: [
          { text: 'Bone conducts vibration across the midline, so a structural lesion should not create a sharp difference on the sternum or forehead', correct: true, feedback: 'Correct. This is a supportive sign of non-anatomical sensory loss, although less specific than motor signs such as Hoover sign.' },
          { text: 'The thalamus never causes midline splitting', correct: false, feedback: 'Thalamic lesions can cause pinprick loss up to the midline; the vibration split across bone is the inconsistent feature.' },
          { text: 'It indicates a spinal cord lesion', correct: false, feedback: 'Spinal cord lesions do not affect the face.' },
        ],
      },
      {
        prompt: 'Step 3 - Final localization?',
        options: [
          { text: 'No structural lesion - functional neurological disorder (motor and sensory)', correct: true, feedback: 'Correct. Internal inconsistency on exam, a typical gait pattern, and normal imaging support FND. Explain the diagnosis positively and refer for physiotherapy-based rehabilitation. FND can coexist with structural disease, so keep an open mind for new signs.' },
          { text: 'Right ACA stroke', correct: false, feedback: 'Imaging is normal, and Hoover sign shows intact corticospinal function.' },
          { text: 'Left L5 radiculopathy', correct: false, feedback: 'Hemisensory loss including the face cannot be radicular.' },
          { text: 'Spinal cord contusion', correct: false, feedback: 'MRI spine is normal and the face is involved.' },
        ],
      },
    ],
    answer: {
      level: 'diffuse',
      side: 'none',
      site: 'No structural lesion: functional neurological disorder with motor and sensory symptoms',
      etiology: 'functional',
    },
    explanation:
      'Functional neurological disorder is a positive clinical diagnosis based on signs of internal inconsistency. Hoover sign tests involuntary hip extension: when the patient flexes the opposite hip against resistance, the "weak" hip extends automatically, demonstrating intact motor pathways. The hip abductor sign works similarly. Sensory findings that split at the midline for vibration over bone and a dragging monoplegic gait are supportive. Normal reflexes alone are not enough, because acute UMN lesions may not yet show hyperreflexia. Patients are not feigning; explaining the mechanism and offering rehabilitation improves outcomes.',
    findingMap: [
      { finding: 'Positive Hoover sign', structure: 'Intact corticospinal tract', why: 'Automatic hip extension proves the motor pathway functions.' },
      { finding: 'Give-way weakness', structure: 'Voluntary effort variability', why: 'Supportive sign of inconsistency.' },
      { finding: 'Vibration splitting at the midline over bone', structure: 'Non-anatomical sensory loss', why: 'Bone conducts vibration bilaterally.' },
      { finding: 'Dragging monoplegic gait', structure: 'Functional gait pattern', why: 'Differs from circumduction of a spastic leg.' },
      { finding: 'Normal MRI', structure: 'No structural lesion', why: 'Consistent with FND (but positive signs are the basis of diagnosis).' },
    ],
    differential: ['Stroke', 'Multiple sclerosis', 'Spinal cord lesion', 'Malingering (rare; FND is not feigned)'],
    pearls: [
      'Diagnose FND on positive signs (Hoover, hip abductor), not just normal tests.',
      'Normal reflexes do not exclude an acute UMN lesion.',
    ],
    source: [M_EXAM, M_SOMATIC, M_LOC],
  },
  {
    id: 'case-wasted-hand-brisk-reflexes-neck-mri',
    title: 'A wasted hand with brisk reflexes and an abnormal neck MRI',
    module: 'm13-integration',
    difficulty: 2,
    vignette:
      'A 61-year-old man has 8 months of progressive right hand weakness, wasting and muscle cramps, followed by stiffness in the left leg and, recently, slurred speech. A neck MRI shows multilevel spondylosis with mild canal narrowing at C5-C6 but no cord signal change. A surgeon has offered decompression. He has no neck pain, numbness or bladder symptoms.',
    exam: [
      'Wasting and fasciculations of the right first dorsal interosseous, thenar and forearm muscles',
      'Fasciculations in the left calf, both deltoids, and thoracic paraspinal muscles',
      'Tongue atrophy and fasciculations; brisk jaw jerk; spastic dysarthria',
      'Brisk reflexes in the wasted right arm with a positive Hoffmann sign; left Babinski sign',
      'Sensation normal (pinprick, vibration, position)',
      'Eye movements normal; sphincter function normal',
    ],
    steps: [
      {
        prompt: 'Step 1 - UMN, LMN, or both?',
        options: [
          { text: 'Both, in the same regions (wasted muscles with brisk reflexes)', correct: true, feedback: 'Correct. Wasting and fasciculations (LMN) coexisting with brisk reflexes, Hoffmann and Babinski signs (UMN), even in the same limb, is a key feature of motor neuron disease.' },
          { text: 'Pure LMN', correct: false, feedback: 'Brisk reflexes in wasted muscles and Babinski signs are UMN signs.' },
          { text: 'Pure UMN', correct: false, feedback: 'Wasting and fasciculations are LMN signs.' },
        ],
      },
      {
        prompt: 'Step 2 - Can a single C5-C6 lesion explain everything?',
        options: [
          { text: 'No - tongue fasciculations and brisk jaw jerk lie above the foramen magnum, and thoracic paraspinal and leg fasciculations lie below C6', correct: true, feedback: 'Correct. A cervical lesion causes LMN signs at the level and UMN signs below, but it cannot produce bulbar LMN signs or a brisk jaw jerk (trigeminal, pons), nor LMN signs in the thoracic and lumbar segments. The process involves multiple regions without sensory loss.' },
          { text: 'Yes - cervical spondylotic myelopathy explains LMN arm and UMN leg signs', correct: false, feedback: 'CSM explains the arm and leg, but not bulbar or thoracic findings, and usually causes sensory and sphincter symptoms.' },
          { text: 'Yes - a cervical syrinx', correct: false, feedback: 'A syrinx causes dissociated sensory loss and cannot cause tongue fasciculations unless extending into the medulla (syringobulbia), which would also cause sensory loss.' },
        ],
      },
      {
        prompt: 'Step 3 - Which level of the neuraxis?',
        options: [
          { text: 'Anterior horn cells and bulbar motor nuclei plus the corticospinal/corticobulbar tracts (ALS)', correct: true, feedback: 'Correct. ALS degenerates both upper and lower motor neurons across bulbar, cervical, thoracic and lumbosacral regions, sparing sensory, oculomotor and sphincter function.' },
          { text: 'Multifocal motor neuropathy', correct: false, feedback: 'MMN is pure LMN with conduction block and no UMN or bulbar signs.' },
          { text: 'Myasthenia gravis', correct: false, feedback: 'MG causes fatigable bulbar weakness without atrophy, fasciculations or UMN signs.' },
        ],
      },
      {
        prompt: 'Step 4 - Which test best supports the diagnosis?',
        options: [
          { text: 'EMG showing active and chronic denervation in multiple regions (including bulbar and thoracic paraspinal muscles) with normal sensory conduction', correct: true, feedback: 'Correct. Diagnostic criteria (revised El Escorial, Awaji, Gold Coast) rely on the spread of UMN and LMN signs across regions, supported by EMG. Thoracic paraspinal denervation is helpful because spondylosis rarely affects it.' },
          { text: 'Repeat cervical MRI with contrast', correct: false, feedback: 'Will not explain the bulbar or thoracic findings.' },
          { text: 'Lumbar puncture', correct: false, feedback: 'Not diagnostic for ALS.' },
        ],
      },
    ],
    answer: {
      level: 'anterior-horn',
      side: 'bilateral',
      site: 'Upper and lower motor neurons in bulbar, cervical, thoracic and lumbosacral regions (amyotrophic lateral sclerosis)',
      preset: 'als',
      etiology: 'degenerative',
    },
    explanation:
      'The principle of one lesion first: can a single focal lesion explain all findings? A cervical cord lesion at C5-C6 would cause LMN signs at that level, UMN signs below, and usually sensory and sphincter disturbances. It cannot cause tongue fasciculations or a brisk jaw jerk (above the foramen magnum), nor fasciculations in thoracic paraspinals (below the lesion). When LMN and UMN signs appear in several regions with normal sensation, the process is a system degeneration - ALS. Incidental spondylosis is common at this age, and decompressive surgery would not help.',
    findingMap: [
      { finding: 'Hand wasting and fasciculations', structure: 'Cervical anterior horn cells', why: 'LMN degeneration.' },
      { finding: 'Brisk reflexes in wasted arm, Hoffmann sign', structure: 'Corticospinal tract', why: 'UMN degeneration with preserved reflex arc.' },
      { finding: 'Tongue atrophy and fasciculations', structure: 'Hypoglossal nuclei (medulla)', why: 'Bulbar LMN degeneration, above the cervical spine.' },
      { finding: 'Brisk jaw jerk', structure: 'Corticobulbar tracts to the trigeminal motor nucleus (pons)', why: 'UMN sign above the foramen magnum.' },
      { finding: 'Thoracic paraspinal fasciculations', structure: 'Thoracic anterior horn cells', why: 'Region rarely affected by spondylosis.' },
      { finding: 'Normal sensation and sphincters', structure: 'Sensory and autonomic pathways spared', why: 'Typical of ALS.' },
    ],
    differential: ['Cervical spondylotic myeloradiculopathy', 'Multifocal motor neuropathy', 'Kennedy disease', 'Myasthenia gravis', 'Syringomyelia/syringobulbia'],
    pearls: [
      'Brisk jaw jerk or tongue fasciculations exclude a purely cervical explanation.',
      'Do not let incidental spondylosis delay the diagnosis of ALS.',
    ],
    source: [M_ALS, U_ALS, H_ALS, M_LOC],
  },
];
