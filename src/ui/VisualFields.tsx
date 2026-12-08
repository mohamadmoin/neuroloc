import type { VisualState } from '../model/findings';
import type { Side } from '../model/anatomy';

const ECCS = [1.5, 4, 8, 13, 19, 26, 34, 43, 53, 64, 76, 88];
const edge = (i: number) => (i <= 0 ? 0 : i >= ECCS.length ? 95 : (ECCS[i - 1] + ECCS[i]) / 2);
const R = 46;
const rr = (e: number) => (e / 95) * R;

function sector(cx: number, cy: number, r0: number, r1: number, a0: number, a1: number) {
  const p = (r: number, a: number) => `${cx + r * Math.cos(a)},${cy - r * Math.sin(a)}`;
  const large = a1 - a0 > Math.PI ? 1 : 0;
  return `M${p(r1, a0)} A${r1},${r1} 0 ${large} 0 ${p(r1, a1)} L${p(r0, a1)} A${r0},${r0} 0 ${large} 1 ${p(r0, a0)} Z`;
}

function Field({ eye, v }: { eye: Side; v: VisualState }) {
  const lost = new Set(v.lost[eye].map(p => `${p.az.toFixed(1)}_${p.el.toFixed(1)}`));
  const cells = v.all[eye].map(p => {
    const ecc = Math.hypot(p.az, p.el);
    const i = ECCS.findIndex(e => Math.abs(e - ecc) < 0.6);
    const nAng = ECCS[i] < 5 ? 12 : 24;
    const a = Math.atan2(p.el, p.az);
    const da = Math.PI / nAng;
    return { d: sector(50, 50, rr(edge(i)), rr(edge(i + 1)), a - da, a + da), lost: lost.has(`${p.az.toFixed(1)}_${p.el.toFixed(1)}`) };
  });
  const bs = eye === 'R' ? 15 : -15; // physiological blind spot, temporal
  return (
    <figure className="vf">
      <figcaption>{eye === 'L' ? 'Left eye' : 'Right eye'}</figcaption>
      <svg viewBox="0 0 100 100" role="img" aria-label={`${eye === 'L' ? 'left' : 'right'} eye visual field`}>
        <circle cx={50} cy={50} r={R + 1} className="vf-bg" />
        {cells.map((c, i) => <path key={i} d={c.d} className={c.lost ? 'vf-lost' : 'vf-seen'} />)}
        <ellipse cx={50 + rr(bs)} cy={50 + rr(1.5)} rx={rr(2.6)} ry={rr(3.6)} className="vf-bs" />
        <line x1={50} y1={2} x2={50} y2={98} className="vf-axis" /><line x1={2} y1={50} x2={98} y2={50} className="vf-axis" />
        {[30, 60, 90].map(e => <circle key={e} cx={50} cy={50} r={rr(e)} className="vf-ring" />)}
        <text x={4} y={97} className="tiny">{eye === 'L' ? 'T' : 'N'}</text><text x={92} y={97} className="tiny">{eye === 'L' ? 'N' : 'T'}</text>
      </svg>
    </figure>
  );
}

export function VisualFields({ v }: { v: VisualState }) {
  return (
    <div className="vfs">
      <Field eye="L" v={v} />
      <Field eye="R" v={v} />
      <p className="small muted">Plotted as the patient sees (left eye on the left; right hemifield on the right of each chart). Black = lost. Rings at 30°, 60°, 90°; T = temporal, N = nasal.</p>
    </div>
  );
}
