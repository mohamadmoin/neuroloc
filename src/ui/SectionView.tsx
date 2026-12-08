import { useMemo, useState } from 'react';
import type { NeuroScene } from '../three/Scene';
import type { Lesion } from '../model/engine';
import { outlineAt, levelName, toWorld, SEG_RANGE, SEGMENTS, CORD_TOP, Segment } from '../model/neuraxis';
import { SYSTEM_COLOR, SYSTEM_LABEL } from '../three/palette';
import type { Zone, SystemId } from '../model/anatomy';
import type { V3 } from '../model/vec';

const QUICK: [string, number][] = [['Midbrain (SC)', 5], ['Midbrain (IC)', 13], ['Upper pons', 23], ['Mid pons', 31], ['Lower pons', 43], ['Rostral medulla', 57], ['Caudal medulla', 65]];

export function SectionView({ scene, lesion, onPlace, initial = 43 }: { scene: NeuroScene; lesion?: Lesion | null; onPlace?: (p: V3) => void; initial?: number }) {
  const [s, setS] = useState(initial);
  const [hover, setHover] = useState<string | null>(null);
  const model = scene.model;
  const outline = useMemo(() => outlineAt(s), [s]);
  const dots = useMemo(() => model.engine.sectionAt(s), [s, model]);
  const zones = useMemo(() => model.elements.filter((e): e is Zone => e.kind === 'zone' && e.render?.type === 'ellipsoid' && e.render.axisS !== undefined && Math.abs(s - e.render.axisS) < e.render.radii[2]), [s, model]);

  const xs = outline.map(p => p[0]), ys = outline.map(p => p[1]);
  const pad = s > CORD_TOP ? 3 : 4;
  const minX = Math.min(...xs) - pad, maxX = Math.max(...xs) + pad, minY = Math.min(...ys) - pad, maxY = Math.max(...ys) + pad + 2;
  const W = maxX - minX, H = maxY - minY;
  // screen: patient's RIGHT on screen right; dorsal at top
  const X = (x: number) => x - minX, Y = (y: number) => y - minY;

  const lesionCells = useMemo(() => {
    if (!lesion) return [] as [number, number][];
    const cells: [number, number][] = [];
    const st = Math.max(0.35, W / 80);
    for (let x = minX; x <= maxX; x += st) for (let y = minY; y <= maxY; y += st) if (model.engine.testPoint(toWorld(s, x, y), lesion)) cells.push([x, y]);
    return cells;
  }, [lesion, s, W]);

  const segOf = SEGMENTS.find(g => s >= SEG_RANGE[g][0] && s < SEG_RANGE[g][1]);
  const hit = new Set(lesion ? model.engine.evaluate(lesion).hits.map(h => h.el.id) : []);
  const systems = [...new Set(dots.map(d => d.el.system))] as SystemId[];

  const click = (e: React.MouseEvent<SVGSVGElement>) => {
    if (!onPlace) return;
    const svg = e.currentTarget; const pt = svg.createSVGPoint(); pt.x = e.clientX; pt.y = e.clientY;
    const p = pt.matrixTransform(svg.getScreenCTM()!.inverse());
    onPlace(toWorld(s, p.x + minX, p.y + minY));
  };

  return (
    <div className="section">
      <div className="row between small"><b>{levelName(s)}</b><span className="muted">s = {s.toFixed(0)} mm{segOf ? ` · ${segOf}` : ''}</span></div>
      <input type="range" min={-3} max={490} step={0.5} value={s} onChange={e => setS(+e.target.value)} aria-label="Section level" />
      <div className="chips">{QUICK.map(([l, v]) => <button key={l} className="chip" onClick={() => setS(v)}>{l}</button>)}
        {(['C5', 'T1', 'T6', 'L1', 'S3'] as Segment[]).map(g => <button key={g} className="chip" onClick={() => setS((SEG_RANGE[g][0] + SEG_RANGE[g][1]) / 2)}>{g}</button>)}</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="xsec" onClick={click} style={{ cursor: onPlace ? 'crosshair' : 'default' }}>
        <polygon points={outline.map(([x, y]) => `${X(x)},${Y(y)}`).join(' ')} className="xs-outline" />
        {lesionCells.map(([x, y], i) => <rect key={i} x={X(x) - W / 160} y={Y(y) - W / 160} width={W / 80} height={W / 80} fill="#ff3646" opacity={0.35} />)}
        {zones.map(z => {
          const r = z.render as Extract<Zone['render'], { type: 'ellipsoid' }>;
          const k = Math.sqrt(Math.max(0, 1 - ((s - r.axisS!) / r.radii[2]) ** 2));
          const c = model.engine.byId(z.id)!;
          const loc = scene.model.engine; void loc;
          const cx = r.center ? localXY(r.axisS!, r.center) : [0, 0];
          return <ellipse key={z.id} cx={X(cx[0])} cy={Y(cx[1])} rx={r.radii[0] * k} ry={r.radii[1] * k} fill={hit.has(z.id) ? '#ff3646' : (c as Zone).color} opacity={0.75} stroke="#0008" strokeWidth={0.08}
            onMouseEnter={() => setHover(z.name)} onMouseLeave={() => setHover(null)} />;
        })}
        {dots.map((d, i) => <circle key={i} cx={X(d.x)} cy={Y(d.y)} r={W / 110} fill={hit.has(d.el.id) ? '#ff3646' : SYSTEM_COLOR[d.el.system]} stroke={hit.has(d.el.id) ? '#fff' : 'none'} strokeWidth={0.06}
          onMouseEnter={() => setHover(`${d.el.name}`)} onMouseLeave={() => setHover(null)} />)}
        <text x={0.6} y={H - 0.8} className="xs-lab">L</text><text x={W - 1.6} y={H - 0.8} className="xs-lab">R</text>
        <text x={W / 2 - 2.5} y={1.8} className="xs-lab small">dorsal</text><text x={W / 2 - 2.5} y={H - 0.4} className="xs-lab small">ventral</text>
      </svg>
      <div className="small muted hovertxt">{hover ?? (onPlace ? 'Click inside the section to place a lesion here.' : 'Hover dots (tract fibers) and ellipses (nuclei).')}</div>
      <div className="legend small">{systems.map(sy => <span key={sy}><i style={{ background: SYSTEM_COLOR[sy] }} />{SYSTEM_LABEL[sy]}</span>)}</div>
    </div>
  );
}

/** convert a world point back to the local frame at level s (x lateral, y anterior) */
function localXY(s: number, w: V3): [number, number] {
  const o = toWorld(s, 0, 0), a = toWorld(s, 0, 1);
  const ay = a[1] - o[1], az = a[2] - o[2];
  return [w[0], (w[1] - o[1]) * ay + (w[2] - o[2]) * az];
}
