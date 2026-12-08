import { EyeState, eyePositions } from '../model/findings';
import type { Side } from '../model/anatomy';

/** Nine cardinal gaze positions as seen by the examiner facing the patient. */
const CELLS: [number, number, string][] = [
  [1, 1, 'up-right'], [0, 1, 'up'], [-1, 1, 'up-left'],
  [1, 0, 'right'], [0, 0, 'primary'], [-1, 0, 'left'],
  [1, -1, 'down-right'], [0, -1, 'down'], [-1, -1, 'down-left'],
];

function Eye({ st, eye, h, v, x }: { st: EyeState; eye: Side; h: number; v: number; x: number }) {
  const pos = eyePositions(st, h, v)[eye];
  const e = st.eye[eye];
  // examiner view: patient's rightward gaze moves the iris to the examiner's LEFT
  const ix = x - pos[0] * 8, iy = 12 - pos[1] * 5.5;
  const pr = e.pupil === 'dilated' ? 3.6 : e.pupil === 'small' ? 1.3 : 2.2;
  const lid = e.ptosis === 2 ? 13 : e.ptosis === 1 ? 6.5 : 2.8;
  const clip = `eye-${eye}-${h}-${v}`;
  return (
    <g>
      <clipPath id={clip}><path d={`M${x - 15},12 Q${x},-1 ${x + 15},12 Q${x},25 ${x - 15},12 Z`} /></clipPath>
      <path d={`M${x - 15},12 Q${x},-1 ${x + 15},12 Q${x},25 ${x - 15},12 Z`} fill="#f4f1ec" stroke="#0006" strokeWidth={0.6} />
      <g clipPath={`url(#${clip})`}>
        <circle cx={ix} cy={iy} r={6} fill="#5b86b8" />
        <circle cx={ix} cy={iy} r={pr} fill="#07090d" />
        <rect x={x - 16} y={-2} width={32} height={lid} fill="#d9a88f" />
      </g>
    </g>
  );
}

export function EyeGrid({ st }: { st: EyeState }) {
  const abnormal = Object.values(st.eye).some(e => !e.LR || !e.MR || !e.SR || !e.IR || !e.IO || !e.SO || e.ptosis || e.pupil !== 'normal') || st.gazeLost.L || st.gazeLost.R || st.mlf.L || st.mlf.R || st.fef.L || st.fef.R || st.upgaze || st.downgaze || !!st.skew;
  return (
    <div className="eyegrid">
      <div className="grid9">
        {CELLS.map(([h, v, name]) => (
          <svg key={name} viewBox="0 0 80 24" className={h === 0 && v === 0 ? 'primary' : ''} aria-label={`gaze ${name}`}>
            <Eye st={st} eye="R" h={h} v={v} x={20} />
            <Eye st={st} eye="L" h={h} v={v} x={60} />
            {name === 'primary' && (st.mlf.L || st.mlf.R) && <text x={40} y={23} className="tiny">INO</text>}
          </svg>
        ))}
      </div>
      <p className="small muted">Examiner’s view: the patient’s right eye is on your left; the left column is gaze to the patient’s right. {abnormal ? '' : 'Eye movements, lids and pupils normal for this lesion.'}
        {st.mlf.L || st.mlf.R ? ' In INO, the abducting eye shows nystagmus and convergence is usually preserved.' : ''}</p>
      {(['R', 'L'] as Side[]).some(s => st.eye[s].rapd) && <p className="small">RAPD: {(['R', 'L'] as Side[]).filter(s => st.eye[s].rapd).map(s => (s === 'R' ? 'right' : 'left')).join(', ')} eye (swinging-flashlight test) — the pupils are equal at rest.</p>}
    </div>
  );
}
