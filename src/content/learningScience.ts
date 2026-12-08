/**
 * Evidence-based learning principles behind NeuroLoc's design, with citations.
 * DOIs are given only where known with confidence; otherwise `detail` holds the full reference.
 */
import type { LearningPrinciple, SourceRef } from './types';

const p = (where: string, detail?: string): SourceRef => (detail ? { book: 'Paper', where, detail } : { book: 'Paper', where });

export const learningPrinciples: LearningPrinciple[] = [
  {
    id: 'retrieval-practice',
    name: 'Retrieval practice (the testing effect)',
    evidence:
      'Recalling information from memory produces better long-term retention than re-reading it, even without feedback, and the advantage grows with the retention interval. In a randomized trial in residents, repeated testing on teaching-conference material produced better retention about six months later than repeated study of review sheets. Meta-analyses confirm the effect across materials, ages and settings.',
    inApp:
      'Flashcard fronts in Review are questions that force recall rather than recognition; Cases make you commit to level, side and site before showing feedback; Lesion Lab hides the deficit list until you have predicted it.',
    howToUse:
      'Answer before you look. Prefer Review and Cases over re-reading; after reading a chapter, close it and write three questions you then answer from memory.',
    citations: [
      p('Roediger & Karpicke 2006, Psychological Science', 'doi:10.1111/j.1467-9280.2006.01693.x'),
      p('Larsen, Butler & Roediger 2009, Medical Education', 'Repeated testing improves long-term retention relative to repeated study: a randomised controlled trial. Med Educ 2009;43(12):1174-1181'),
      p('Karpicke & Blunt 2011, Science', 'doi:10.1126/science.1199327'),
      p('Rowland 2014, Psychological Bulletin', 'The effect of testing versus restudy on retention: a meta-analytic review of the testing effect. Psychol Bull 2014;140(6):1432-1463'),
      p('Adesope, Trevisan & Sundararajan 2017, Review of Educational Research', 'Rethinking the use of tests: a meta-analysis of practice testing. Rev Educ Res 2017;87(3):659-701'),
    ],
  },
  {
    id: 'spaced-practice',
    name: 'Spaced (distributed) practice',
    evidence:
      'Spreading study over time beats massing it into one session for durable retention. The best gap between sessions grows with how long you need to remember: for retention over a year, gaps of weeks outperform gaps of days. In residents and medical students, “spaced education” — short question sets repeated at intervals — improved long-term retention of clinical knowledge.',
    inApp:
      'Review uses an FSRS/SM-2-style scheduler: each card’s next due date lengthens after a successful recall and shortens after a lapse. The study plan also re-tests earlier modules’ presets in Lesion Lab at expanding intervals (about 1, 3 and 7 weeks).',
    howToUse:
      'Do Review every day in short sessions (10–15 minutes) rather than one long weekly session. Do not cram the night before; rewrite hard cards instead of deleting them.',
    citations: [
      p('Cepeda et al. 2006, Psychological Bulletin', 'doi:10.1037/0033-2909.132.3.354'),
      p('Cepeda et al. 2008, Psychological Science', 'doi:10.1111/j.1467-9280.2008.02209.x'),
      p('Kerfoot et al. 2007, Journal of Urology', 'Randomized, controlled trial of spaced education to urology residents in the United States and Canada. J Urol 2007;177(4):1481-1487'),
      p('Kerfoot et al. 2007, Medical Education', 'Spaced education improves the retention of clinical knowledge by medical students: a randomised controlled trial. Med Educ 2007;41(1):23-31'),
      p('Ye, Su & Cao 2022, Proceedings of ACM SIGKDD', 'A stochastic shortest path algorithm for optimizing spaced repetition scheduling (basis of the FSRS scheduler)'),
    ],
  },
  {
    id: 'interleaving',
    name: 'Interleaving and mixed practice',
    evidence:
      'Mixing problem types within a session, instead of practising one type at a time, feels harder and lowers practice scores but improves later performance, because the learner must first recognize which kind of problem it is. The effect has been shown for mathematics and for ECG interpretation in medical students, and it is largest when the categories are similar and easily confused.',
    inApp:
      'From week 4, Cases has a Mixed mode that draws cases from all completed modules without revealing the module; Review shuffles cards across modules; Lesion Lab offers look-alike comparisons (e.g., L5 root vs fibular nerve vs sciatic; INO vs third nerve palsy).',
    howToUse:
      'After the first pass through a module, practise it mixed with earlier modules. Deliberately pair confusable syndromes (ulnar vs C8, Wallenberg vs lateral pontine, optic tract vs occipital hemianopia).',
    citations: [
      p('Rohrer & Taylor 2007, Instructional Science', 'The shuffling of mathematics problems improves learning. Instr Sci 2007;35:481-498'),
      p('Hatala, Brooks & Norman 2003, Advances in Health Sciences Education', 'Practice makes perfect: the critical role of mixed practice in the acquisition of ECG interpretation skills. Adv Health Sci Educ 2003;8(1):17-26'),
      p('Kornell & Bjork 2008, Psychological Science', 'Learning concepts and categories: is spacing the “enemy of induction”? Psychol Sci 2008;19(6):585-592'),
      p('Brunmair & Richter 2019, Psychological Bulletin', 'Similarity matters: a meta-analysis of interleaved learning and its moderators. Psychol Bull 2019;145(11):1029-1052'),
    ],
  },
  {
    id: 'elaboration-self-explanation',
    name: 'Elaboration and self-explanation',
    evidence:
      'Explaining to yourself why each step or fact is true, and linking it to mechanisms you already know, improves understanding and transfer. Students who generate more self-explanations while studying worked examples learn more, and prompting self-explanation helps. A major review rates self-explanation and elaborative interrogation as moderately useful techniques; in medical students, self-explaining clinical cases improved diagnostic performance on new cases.',
    inApp:
      'Each Case closes with a finding → structure → why map; Lesion Lab links every revealed deficit to the structure lesioned and animates the pathway involved; flashcards carry an optional “why” line explaining the mechanism.',
    howToUse:
      'For every finding, say which structure produces it and why it is ipsilateral or contralateral before reading the explanation. If you cannot explain it, mark the card for review.',
    citations: [
      p('Chi, Bassok, Lewis, Reimann & Glaser 1989, Cognitive Science', 'Self-explanations: how students study and use examples in learning to solve problems. Cogn Sci 1989;13:145-182'),
      p('Chi, de Leeuw, Chiu & LaVancher 1994, Cognitive Science', 'Eliciting self-explanations improves understanding. Cogn Sci 1994;18:439-477'),
      p('Dunlosky et al. 2013, Psychological Science in the Public Interest', 'doi:10.1177/1529100612453266'),
      p('Chamberland et al. 2011, Medical Education', 'The influence of medical students’ self-explanations on diagnostic performance. Med Educ 2011;45(7):688-695'),
    ],
  },
  {
    id: 'dual-coding-multimedia',
    name: 'Dual coding and multimedia design',
    evidence:
      'People learn more from words combined with well-designed pictures than from words alone, especially for spatial material such as neuroanatomy. Mayer’s evidence-based principles include placing labels next to the structures they describe (spatial contiguity), removing decorative detail (coherence), signalling what matters, and avoiding redundant on-screen text. Dual-coding theory proposes that verbal and visual codes reinforce each other.',
    inApp:
      'The 3D Atlas and Pathways label structures in place rather than in a separate legend, animate one pathway at a time, and the lesion engine highlights only the structures that a lesion affects.',
    howToUse:
      'After reading about a syndrome, rebuild it in 3D: place the lesion, trace each pathway crossing it, then sketch the cross-section from memory.',
    citations: [
      p('Mayer 2020, Multimedia Learning (3rd ed., Cambridge University Press)'),
      p('Mayer & Moreno 2003, Educational Psychologist', 'Nine ways to reduce cognitive load in multimedia learning. Educ Psychol 2003;38(1):43-52'),
      p('Mayer 2010, Medical Education', 'Applying the science of learning to medical education. Med Educ 2010;44(6):543-549'),
      p('Paivio 1986, Mental Representations: A Dual Coding Approach (Oxford University Press)'),
    ],
  },
  {
    id: 'cognitive-load-worked-examples',
    name: 'Cognitive load, worked examples and fading',
    evidence:
      'Working memory is limited, so novices learn more from studying worked examples than from solving the same problems unaided (the worked-example effect). As expertise grows the advantage disappears or reverses (expertise reversal), so worked steps should be faded gradually — from fully worked examples, to partially completed problems, to independent problems. Extraneous load such as split attention should be minimized.',
    inApp:
      'Cases fade from worked examples (difficulty 1, every step explained) through partially guided cases (difficulty 2) to independent cases (difficulty 3); the app suggests moving up once your accuracy at the current level is consistently high.',
    howToUse:
      'Start each module with two or three worked examples and self-explain each step. Move to difficulty 2–3 when you can predict the next step before it appears.',
    citations: [
      p('Sweller 1988, Cognitive Science', 'Cognitive load during problem solving: effects on learning. Cogn Sci 1988;12:257-285'),
      p('Sweller, van Merriënboer & Paas 1998, Educational Psychology Review', 'Cognitive architecture and instructional design. Educ Psychol Rev 1998;10:251-296'),
      p('Renkl & Atkinson 2003, Educational Psychologist', 'Structuring the transition from example study to problem solving in cognitive skill acquisition: a cognitive load perspective. Educ Psychol 2003;38(1):15-22'),
      p('Kalyuga, Ayres, Chandler & Sweller 2003, Educational Psychologist', 'The expertise reversal effect. Educ Psychol 2003;38(1):23-31'),
      p('van Merriënboer & Sweller 2010, Medical Education', 'Cognitive load theory in health professional education: design principles and strategies. Med Educ 2010;44(1):85-93'),
    ],
  },
  {
    id: 'generation-prediction',
    name: 'Generation and prediction (predict-then-reveal)',
    evidence:
      'Information you generate is remembered better than information you only read (the generation effect). Attempting an answer before being taught — even an incorrect attempt — improves learning of the correct answer when feedback follows (pretesting). Committing to a prediction and then seeing the outcome creates a prediction error that directs attention to exactly what you did not know.',
    inApp:
      'Lesion Lab is predict-then-reveal: you choose a lesion, mark the deficits you expect (side, motor, sensory, cranial nerves, fields, eye movements), then reveal the true pattern with your misses and false alarms highlighted.',
    howToUse:
      'Always commit to a prediction, even a guess, before revealing. Study the specific mismatches rather than re-reading the whole deficit list.',
    citations: [
      p('Slamecka & Graf 1978, Journal of Experimental Psychology: Human Learning and Memory', 'The generation effect: delineation of a phenomenon. 1978;4(6):592-604'),
      p('Kornell, Hays & Bjork 2009, Journal of Experimental Psychology: Learning, Memory, and Cognition', 'Unsuccessful retrieval attempts enhance subsequent learning. 2009;35(4):989-998'),
      p('Richland, Kornell & Kao 2009, Journal of Experimental Psychology: Applied', 'The pretesting effect: do unsuccessful retrieval attempts enhance learning? 2009;15(3):243-257'),
      p('Brod 2021, Psychonomic Bulletin & Review', 'Predicting as a learning strategy'),
    ],
  },
  {
    id: 'confidence-hypercorrection',
    name: 'Confidence-based assessment and the hypercorrection effect',
    evidence:
      'Errors made with high confidence are more likely to be corrected after feedback than low-confidence errors — the hypercorrection effect — probably because the surprise captures attention. Feedback also protects correct answers given with low confidence, which would otherwise be forgotten. Recording confidence with every answer therefore makes feedback more efficient and exposes dangerous “confidently wrong” knowledge.',
    inApp:
      'Before each answer in Cases and Review you rate your confidence; high-confidence errors are flagged, shown with an expanded explanation, and rescheduled sooner in Review.',
    howToUse:
      'Rate honestly, never by default. Spend your review time on the “sure but wrong” list first, then on correct answers you were unsure of.',
    citations: [
      p('Butterfield & Metcalfe 2001, Journal of Experimental Psychology: Learning, Memory, and Cognition', 'Errors committed with high confidence are hypercorrected. 2001;27(6):1491-1494'),
      p('Butler, Karpicke & Roediger 2008, Journal of Experimental Psychology: Learning, Memory, and Cognition', 'Correcting a metacognitive error: feedback increases retention of low-confidence correct responses. 2008;34(4):918-928'),
      p('Metcalfe 2017, Annual Review of Psychology', 'Learning from errors. Annu Rev Psychol 2017;68:465-489'),
    ],
  },
  {
    id: 'desirable-difficulties',
    name: 'Desirable difficulties',
    evidence:
      'Conditions that make practice feel harder and slow apparent progress — spacing, interleaving, retrieval, varied practice — often improve long-term retention and transfer, whereas conditions that make practice feel fluent (re-reading, massed practice) raise in-session performance without durable learning. Performance during practice is therefore a poor guide to how much has been learned.',
    inApp:
      'The app never reveals answers on hover, mixes modules, schedules reviews when you are close to forgetting, and reports delayed (retention) accuracy on the dashboard rather than only same-session scores.',
    howToUse:
      'Expect to feel less fluent. Judge progress by your accuracy on items you have not seen for a week or more, not by how easy today’s session felt.',
    citations: [
      p('Bjork 1994, in Metcalfe & Shimamura (eds), Metacognition: Knowing about Knowing (MIT Press)', 'Memory and metamemory considerations in the training of human beings'),
      p('Bjork & Bjork 2011, in Psychology and the Real World (Worth Publishers)', 'Making things hard on yourself, but in a good way: creating desirable difficulties to enhance learning'),
      p('Soderstrom & Bjork 2015, Perspectives on Psychological Science', 'Learning versus performance: an integrative review. 2015;10(2):176-199'),
    ],
  },
  {
    id: 'deliberate-practice',
    name: 'Deliberate practice with feedback',
    evidence:
      'Expert performance develops through deliberate practice: focused work on specific weaknesses at the edge of current ability, with immediate informative feedback and repetition — not through accumulated experience alone. This framework has been applied to the acquisition and maintenance of clinical skills. Feedback is most effective when it tells the learner specifically what was wrong and how to improve.',
    inApp:
      'Every Case step and Lesion Lab trial gives item-level feedback (which finding you mislocalized and why); the dashboard ranks your weakest modules and syndrome families and can build a targeted practice set from them.',
    howToUse:
      'Each week, pick your two weakest syndrome families from the dashboard and do ten targeted items on each; then look for the same signs in real patients on the wards.',
    citations: [
      p('Ericsson, Krampe & Tesch-Römer 1993, Psychological Review', 'doi:10.1037/0033-295X.100.3.363'),
      p('Ericsson 2004, Academic Medicine', 'Deliberate practice and the acquisition and maintenance of expert performance in medicine and related domains. Acad Med 2004;79(10 Suppl):S70-S81'),
      p('Hattie & Timperley 2007, Review of Educational Research', 'The power of feedback. Rev Educ Res 2007;77(1):81-112'),
    ],
  },
  {
    id: 'illness-scripts',
    name: 'Illness scripts and semantic qualifiers',
    evidence:
      'Clinical expertise relies on knowledge organized into illness scripts: the enabling conditions, the fault (here, the lesion and its mechanism) and the consequences (signs and time course). Experts represent cases with abstract semantic qualifiers — acute vs chronic, unilateral vs bilateral, proximal vs distal — and richer, more elaborated representations are associated with better diagnostic accuracy.',
    inApp:
      'Library syndrome notes are structured as scripts: level, vessel, structure → deficit table, canonical findings, causes by frequency and how the etiology changes the picture. Cases end by asking for a one-line problem representation.',
    howToUse:
      'For each syndrome, write the script in your own words and a one-line summary using semantic qualifiers; compare scripts of look-alike syndromes side by side.',
    citations: [
      p('Schmidt & Rikers 2007, Medical Education', 'How expertise develops in medicine: knowledge encapsulation and illness script formation. Med Educ 2007;41(12):1133-1139'),
      p('Charlin, Boshuizen, Custers & Feltovich 2007, Medical Education', 'Scripts and clinical reasoning. Med Educ 2007;41(12):1178-1184'),
      p('Bordage & Lemieux 1991, Academic Medicine', 'Semantic structures and diagnostic thinking of experts and novices. Acad Med 1991;66(9 Suppl):S70-S72'),
      p('Bordage 1994, Academic Medicine', 'Elaborated knowledge: a key to successful diagnostic thinking. Acad Med 1994;69(11):883-885'),
      p('Bowen 2006, New England Journal of Medicine', 'Educational strategies to promote clinical diagnostic reasoning. N Engl J Med 2006;355(21):2217-2225'),
    ],
  },
  {
    id: 'varied-examples',
    name: 'Concrete, varied examples and contrasting cases',
    evidence:
      'Abstract principles transfer better when learned from several varied concrete examples, and from comparing them, than from a single example: comparing two analogous cases helps learners extract the shared schema. In novices learning diagnosis, combining explicit feature-based reasoning with exposure to many examples improved accuracy over either approach alone.',
    inApp:
      'Each syndrome appears in several Cases with different etiologies, ages and partial presentations, and Lesion Lab offers side-by-side comparison of look-alike presets (e.g., Weber vs Benedikt vs Claude; optic tract vs occipital hemianopia).',
    howToUse:
      'After each case, ask how the picture would change with a different etiology, the other side, or a slightly larger lesion. Use the comparison view for every confusable pair.',
    citations: [
      p('Gick & Holyoak 1983, Cognitive Psychology', 'Schema induction and analogical transfer. Cogn Psychol 1983;15:1-38'),
      p('Ark, Brooks & Eva 2006, Academic Medicine', 'Giving learners the best of both worlds: do clinical teachers need to guard against teaching pattern recognition to novices? Acad Med 2006;81(4):405-409'),
      p('Weinstein, Madan & Sumeracki 2018, Cognitive Research: Principles and Implications', 'Teaching the science of learning. 2018;3:2'),
    ],
  },
  {
    id: 'metacognition-calibration',
    name: 'Metacognition and calibration',
    evidence:
      'People — physicians included — are often poorly calibrated: self-assessment correlates weakly with measured performance, and the least skilled tend to overestimate themselves most. In a vignette study, physicians’ confidence fell only slightly on difficult cases even though their accuracy fell sharply. Calibration improves only with external, data-based feedback.',
    inApp:
      'A calibration chart plots your stated confidence against your actual accuracy for each module; mastery checks in the roadmap require both accuracy and calibration.',
    howToUse:
      'Check the chart weekly. If you are overconfident in a module, slow down and add prediction trials there; if underconfident, move on to harder cases.',
    citations: [
      p('Kruger & Dunning 1999, Journal of Personality and Social Psychology', 'doi:10.1037/0022-3514.77.6.1121'),
      p('Davis et al. 2006, JAMA', 'Accuracy of physician self-assessment compared with observed measures of competence: a systematic review. JAMA 2006;296(9):1094-1102'),
      p('Eva & Regehr 2005, Academic Medicine', 'Self-assessment in the health professions: a reformulation and research agenda. Acad Med 2005;80(10 Suppl):S46-S54'),
      p('Meyer et al. 2013, JAMA Internal Medicine', 'Physicians’ diagnostic accuracy, confidence, and resource requests: a vignette study. JAMA Intern Med 2013;173(21):1952-1958'),
    ],
  },
  {
    id: 'sleep-consolidation',
    name: 'Sleep and memory consolidation',
    evidence:
      'Sleep after learning supports consolidation of both declarative and procedural memories, and sleep deprivation impairs the encoding of new information as well as its consolidation. Spreading study across days places sleep between exposures and complements spacing.',
    inApp:
      'Review sessions are short and daily so that sleep falls between exposures, and the study plan suggests only light review after a night on call, postponing new modules.',
    howToUse:
      'Do a short Review session in the evening and again the next morning. After a night on call, limit yourself to due cards and leave new material for a rested day.',
    citations: [
      p('Walker & Stickgold 2004, Neuron', 'Sleep-dependent learning and memory consolidation. Neuron 2004;44(1):121-133'),
      p('Diekelmann & Born 2010, Nature Reviews Neuroscience', 'doi:10.1038/nrn2762'),
    ],
  },
];
