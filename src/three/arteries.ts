/** Arterial tree (schematic but anatomically placed in MNI space) with the syndrome each occlusion produces. */
import type { V3 } from '../model/vec';
import type { PresetId } from '../content/types';
import { toWorld, cordDims, foramenS } from '../model/neuraxis';
import { mir } from '../model/fibers';

export interface Artery {
  id: string; name: string; group: 'Anterior circulation' | 'Posterior circulation' | 'Spinal cord';
  pts: V3[]; r: number; preset?: PresetId; supplies: string; clue: string; color?: string; side?: 'L' | 'R' | 'M';
}

const L = toWorld;
const both = (f: (S: 'L' | 'R', sg: number, m: (p: V3) => V3, w: string) => Omit<Artery, 'side'>[]): Artery[] =>
  (['L', 'R'] as const).flatMap(S => f(S, S === 'R' ? 1 : -1, (p: V3) => mir(p, S), S === 'L' ? 'Left' : 'Right').map(a => ({ ...a, id: `${a.id}-${S}`, side: S })));

export const ARTERIES: Artery[] = [
  ...both((S, sg, m, w) => {
    const term = m([14, 2, -12]);
    const lp = S === 'L';
    return [
      { id: 'ica', name: `${w} internal carotid artery`, group: 'Anterior circulation', pts: [L(120, sg * 26, 40), L(90, sg * 25, 36), m([24, -10, -52]), m([20, -6, -42]), m([16, -1, -31]), m([14.5, 4, -27]), m([14, 14, -26]), m([12, 9, -17]), term], r: 2.2,
        preset: lp ? 'mca-stem-l' : 'mca-stem-r', supplies: 'MCA + ACA territories (ophthalmic artery to the eye).', clue: 'Occlusion often behaves like an MCA (± ACA) stroke; transient monocular blindness (amaurosis fugax) warns of carotid disease; dissection → painful Horner.' },
      { id: 'mca1', name: `${w} MCA stem (M1)`, group: 'Anterior circulation', pts: [term, m([30, 4, -10]), m([38, 6, -5]), m([42, -2, 2])], r: 1.6,
        preset: lp ? 'mca-stem-l' : 'mca-stem-r', supplies: 'Whole lateral convexity + lenticulostriate branches to basal ganglia and internal capsule.', clue: 'Contralateral face/arm > leg weakness and sensory loss, hemianopia, gaze deviation toward the lesion; aphasia (dominant) or neglect (nondominant).' },
      { id: 'mcas', name: `${w} MCA superior division`, group: 'Anterior circulation', pts: [m([42, -2, 2]), m([45, 6, 18]), m([46, -6, 34]), m([44, -20, 50])], r: 1.1,
        preset: lp ? 'mca-sup-l' : 'mca-sup-r', supplies: 'Frontal & rolandic cortex above the Sylvian fissure.', clue: 'Face/arm weakness and sensory loss; Broca aphasia (dominant); no hemianopia.' },
      { id: 'mcai', name: `${w} MCA inferior division`, group: 'Anterior circulation', pts: [m([42, -2, 2]), m([52, -24, 4]), m([55, -45, 12]), m([50, -62, 22])], r: 1.1,
        preset: lp ? 'mca-inf-l' : 'mca-inf-r', supplies: 'Temporal lobe and inferior parietal lobule.', clue: 'Wernicke aphasia (dominant) or neglect (nondominant), superior quadrantanopia/hemianopia, little or no weakness.' },
      { id: 'lsa', name: `${w} lenticulostriate arteries`, group: 'Anterior circulation', pts: [m([30, 4, -10]), m([25, 2, 0]), m([22, -2, 10])], r: 0.45, color: '#ff7070',
        preset: 'lacune-pure-motor', supplies: 'Putamen, globus pallidus, internal capsule, corona radiata.', clue: 'Small deep (lacunar) infarcts — pure motor hemiparesis; hypertensive putaminal hemorrhage.' },
      { id: 'acha', name: `${w} anterior choroidal artery`, group: 'Anterior circulation', pts: [m([13.5, 0, -14]), m([18, -10, -12]), m([22, -22, -6]), m([24, -30, 0])], r: 0.5, color: '#ff8c5a',
        preset: 'acha-l', supplies: 'Lower posterior limb of the internal capsule, optic tract, LGN, origin of the optic radiation.', clue: 'Triad: hemiparesis + hemisensory loss + homonymous hemianopia, with cortical functions spared.' },
      { id: 'aca', name: `${w} anterior cerebral artery`, group: 'Anterior circulation', pts: [term, m([5, 16, -6]), m([3, 26, 2]), m([3, 34, 16]), m([4, 22, 34]), m([5, -6, 44]), m([5, -36, 42]), m([5, -54, 34])], r: 1.2,
        preset: lp ? 'aca-l' : 'aca-r', supplies: 'Medial frontal & parietal lobes (leg area), anterior corpus callosum; Heubner → caudate head.', clue: 'Contralateral LEG > arm weakness, abulia, urinary incontinence, transcortical motor aphasia (dominant).' },
      { id: 'pcom', name: `${w} posterior communicating artery`, group: 'Anterior circulation', pts: [m([13, 0, -14]), m([10, -10, -16]), m([8, -16, -17])], r: 0.6,
        preset: lp ? 'cn3-compressive-l' : undefined, supplies: 'Links carotid and vertebrobasilar systems; tuberothalamic branches.', clue: 'Aneurysm at the ICA–PComm junction compresses CN III: painful third-nerve palsy WITH a dilated pupil.' },
      { id: 'pca', name: `${w} posterior cerebral artery`, group: 'Posterior circulation', pts: [L(18, 0, 27), L(17, sg * 6, 26), m([18, -20, -14]), m([26, -42, -10]), m([20, -64, -4]), m([10, -82, 2])], r: 1.2,
        preset: lp ? 'pca-l' : 'pca-r', supplies: 'Occipital lobe, inferomedial temporal lobe, thalamus (thalamogeniculate, thalamoperforators), midbrain.', clue: 'Contralateral homonymous hemianopia with macular sparing; ± thalamic sensory loss, alexia without agraphia (dominant + splenium), memory loss.' },
      { id: 'tgen', name: `${w} thalamogeniculate branches (PCA)`, group: 'Posterior circulation', pts: [m([18, -22, -13]), m([17, -22, -4]), m([16, -21, 4])], r: 0.4, color: '#ff7070',
        preset: 'thalamic-pain-syndrome', supplies: 'Ventral posterolateral/posteromedial thalamus.', clue: 'Pure hemisensory stroke; later central post-stroke pain (Dejerine–Roussy).' },
      { id: 'p1', name: `${w} P1 paramedian (mesencephalic) perforators`, group: 'Posterior circulation', pts: [L(17, sg * 4, 26), L(10, sg * 4, 20), L(6, sg * 4, 12)], r: 0.4, color: '#ff7070',
        preset: lp ? 'weber' : undefined, supplies: 'Medial midbrain: cerebral peduncle, CN III fascicle, red nucleus.', clue: 'Weber (CN III + contralateral hemiparesis) or Benedikt/Claude (CN III + contralateral ataxia/tremor).' },
      { id: 'va', name: `${w} vertebral artery`, group: 'Posterior circulation', pts: [L(140, sg * 22, 30), L(90, sg * 20, 26), L(76, sg * 8, 13), L(66, sg * 6, 15), L(56, sg * 3.5, 18), L(49, sg * 1, 23)], r: 1.5,
        preset: lp ? 'wallenberg-l' : undefined, supplies: 'Lateral medulla (directly and via PICA), ASA origin, inferior cerebellum.', clue: 'Intracranial vertebral occlusion is the commonest cause of lateral medullary (Wallenberg) syndrome.' },
      { id: 'pica', name: `${w} posterior inferior cerebellar artery (PICA)`, group: 'Posterior circulation', pts: [L(62, sg * 7, 14), L(60, sg * 12, 6), L(60, sg * 11, -3), m([14, -55, -46]), m([22, -66, -44])], r: 0.75,
        preset: lp ? 'wallenberg-l' : undefined, supplies: 'Lateral medulla, inferior cerebellar hemisphere and vermis.', clue: 'Wallenberg: ipsilateral face + contralateral body pain loss, Horner, dysphagia/hoarseness, vertigo, ipsilateral ataxia.' },
      { id: 'aica', name: `${w} anterior inferior cerebellar artery (AICA)`, group: 'Posterior circulation', pts: [L(46, sg * 1, 26), L(46, sg * 11, 16), m([20, -36, -46]), m([28, -50, -42])], r: 0.75,
        preset: lp ? 'lateral-pons-aica' : undefined, supplies: 'Lateral caudal pons, middle cerebellar peduncle, labyrinth (internal auditory artery).', clue: 'Like Wallenberg but with facial palsy and acute DEAFNESS (labyrinthine infarction).' },
      { id: 'sca', name: `${w} superior cerebellar artery (SCA)`, group: 'Posterior circulation', pts: [L(20, sg * 1, 27.5), L(20, sg * 13, 10), L(18, sg * 11, -6), m([16, -58, -24])], r: 0.85,
        preset: lp ? 'sca-l' : undefined, supplies: 'Superior cerebellum, superior cerebellar peduncle, dorsolateral upper pons.', clue: 'Ipsilateral limb ataxia & Horner, contralateral pain/temperature loss.' },
    ];
  }),
  { id: 'basilar', name: 'Basilar artery', group: 'Posterior circulation', side: 'M', pts: [L(49, 0, 23.5), L(40, 0, 27.5), L(30, 0, 28.5), L(18, 0, 27.5)], r: 1.9,
    preset: 'locked-in', supplies: 'Pons (paramedian, short and long circumferential branches), SCA, AICA, top → PCAs, thalami, midbrain.', clue: 'Thrombosis → locked-in syndrome, coma, crossed signs, bilateral findings; "top of the basilar" → visual, oculomotor and behavioral deficits.' },
  { id: 'basilar-pm', name: 'Basilar paramedian pontine branches', group: 'Posterior circulation', side: 'M', pts: [L(32, 0, 28.5), L(32, -3, 20), L(32, -3, 12)], r: 0.4, color: '#ff7070',
    preset: 'lacune-ataxic-hemiparesis', supplies: 'Basis pontis and medial tegmentum.', clue: 'Pontine lacunes: ataxic hemiparesis, dysarthria–clumsy hand, pure motor; with CN VI → Raymond.' },
  { id: 'top-basilar', name: 'Top of the basilar / artery of Percheron', group: 'Posterior circulation', side: 'M', pts: [L(18, 0, 27.5), L(12, 0, 22), L(2, 0, 12), [0, -16, 2]], r: 0.5, color: '#ff8c5a',
    preset: 'paramedian-thalamic-bilateral', supplies: 'Both paramedian thalami and rostral midbrain (single trunk variant in Percheron).', clue: 'Hypersomnolence, vertical gaze palsy, amnesia — bilateral thalamic infarcts.' },
  { id: 'asa', name: 'Anterior spinal artery', group: 'Spinal cord', side: 'M', pts: Array.from({ length: 44 }, (_, i) => { const s = 70 + i * 10; return L(s, 0, cordDims(Math.min(s, 495)).H + 0.8); }), r: 0.55,
    preset: 'anterior-cord-asa-t6', supplies: 'Anterior two-thirds of the cord (and medial medulla at the top).', clue: 'Paraplegia + pain/temperature loss below the level + bladder, with vibration/position SPARED (dorsal columns are posterior spinal artery territory).' },
  { id: 'asa-med', name: 'ASA / vertebral branches to the medial medulla', group: 'Posterior circulation', side: 'M', pts: [L(52, -2, 18), L(56, -1.5, 16), L(62, -1, 14)], r: 0.5, color: '#ff7070',
    preset: 'medial-medullary-l', supplies: 'Pyramid, medial lemniscus, hypoglossal nucleus & fascicle.', clue: 'Dejerine: contralateral hemiparesis + contralateral vibration/position loss + ipsilateral tongue weakness.' },
  { id: 'adamkiewicz', name: 'Artery of Adamkiewicz (great radiculomedullary)', group: 'Spinal cord', side: 'L', pts: [L(foramenS('T10'), -22, 8), L(foramenS('T10') - 10, -10, 4), L(370, -1, cordDims(370).H + 0.8)], r: 0.6,
    preset: 'anterior-cord-asa-t6', supplies: 'Main feeder of the thoracolumbar ASA (usually left, T9–L1).', clue: 'At risk in aortic surgery/dissection → anterior cord syndrome of the lower thoracic cord.' },
];
