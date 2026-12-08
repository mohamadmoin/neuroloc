import type { BodyMap as BM } from '../model/findings';
import type { Side } from '../model/anatomy';

type Poly = { key: string; seg: string; pts: [number, number][] } | { key: string; seg: string; circle: [number, number, number] };
// Regions for the patient's RIGHT side (drawn on the viewer's LEFT; figure faces the viewer). Mirrored for the left.
const RIGHT: Poly[] = [
  { key: 'V1', seg: 'V1', pts: [[78, 12], [100, 8], [100, 27], [76, 27]] },
  { key: 'V2', seg: 'V2', pts: [[76, 27], [100, 27], [100, 43], [77, 43]] },
  { key: 'V3', seg: 'V3', pts: [[77, 43], [100, 43], [100, 63], [84, 60]] },
  { key: 'C2', seg: 'C2', pts: [[84, 60], [100, 63], [100, 67], [88, 66]] },
  { key: 'C3', seg: 'C3', pts: [[88, 66], [100, 67], [100, 77], [89, 77]] },
  { key: 'C4', seg: 'C4', pts: [[89, 77], [100, 77], [100, 90], [74, 90], [64, 92], [70, 82]] },
  ...['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'T8', 'T9', 'T10', 'T11', 'T12', 'L1'].map((t, i): Poly => {
    const y0 = 90 + i * 9.6, y1 = y0 + 9.6;
    const x0 = i < 11 ? 74 : 75;
    return { key: t, seg: t, pts: [[x0, y0], [100, y0], [100, y1 + (t === 'L1' ? 10 : 0)], [x0 + (t === 'L1' ? 0 : 0), y1]] };
  }),
  { key: 'C5', seg: 'C5', pts: [[64, 92], [69, 94], [61, 165], [56, 165]] },
  { key: 'T1', seg: 'T1', pts: [[69, 94], [74, 96], [66, 165], [61, 165]] },
  { key: 'C6f', seg: 'C6', pts: [[56, 165], [61, 165], [54, 235], [48, 235]] },
  { key: 'C8f', seg: 'C8', pts: [[61, 165], [66, 165], [60, 235], [54, 235]] },
  { key: 'C6h', seg: 'C6', pts: [[48, 235], [52, 235], [50, 272], [44, 268]] },
  { key: 'C7h', seg: 'C7', pts: [[52, 235], [56, 235], [55, 274], [50, 272]] },
  { key: 'C8h', seg: 'C8', pts: [[56, 235], [60, 235], [60, 270], [55, 274]] },
  { key: 'L2', seg: 'L2', pts: [[75, 215], [98, 222], [95, 252], [77, 250]] },
  { key: 'L3', seg: 'L3', pts: [[77, 250], [95, 252], [92, 292], [78, 292]] },
  { key: 'L5l', seg: 'L5', pts: [[78, 292], [85, 292], [86, 368], [81, 368]] },
  { key: 'L4', seg: 'L4', pts: [[85, 292], [92, 292], [91, 368], [86, 368]] },
  { key: 'L5d', seg: 'L5', pts: [[84, 368], [91, 368], [96, 392], [83, 393]] },
  { key: 'S1', seg: 'S1', pts: [[81, 368], [84, 368], [83, 393], [76, 390]] },
  { key: 'S2', seg: 'S2', pts: [[98, 222], [100, 222], [100, 246], [96, 246]] },
  { key: 'S3', seg: 'S3', circle: [100, 216, 7] },
  { key: 'S4', seg: 'S4', circle: [100, 216, 4.6] },
  { key: 'S5', seg: 'S5', circle: [100, 216, 2.4] },
];
const mirror = (p: Poly): Poly => 'pts' in p ? { ...p, pts: p.pts.map(([x, y]) => [200 - x, y]) } : p;
const FACE_MOTOR: Record<string, string> = { V1: 'face-upper', V2: 'face-lower', V3: 'face-lower' };

function Figure({ map, kind, title }: { map: BM; kind: 'motor' | 'sensory'; title: string }) {
  const col = (side: Side, seg: string) => {
    if (kind === 'motor') {
      const m = FACE_MOTOR[seg] ?? seg;
      const u = map.umn[side].has(m), l = map.lmn[side].has(m);
      return u && l ? '#c0392b' : u ? '#ff5a4f' : l ? '#ffa040' : null;
    }
    const pt = map.pt[side].has(seg), dc = map.dc[side].has(seg);
    return pt && dc ? '#5b6cff' : pt ? '#33d0ff' : dc ? '#b48cff' : null;
  };
  const draw = (p: Poly, side: Side) => {
    const c = col(side, p.seg);
    const fill = c ?? 'var(--body)';
    const title = `${side === 'R' ? 'Right' : 'Left'} ${p.seg}`;
    if ('circle' in p) {
      const [cx, cy, r] = p.circle;
      const d = side === 'R' ? `M${cx},${cy - r} A${r},${r} 0 0 0 ${cx},${cy + r} Z` : `M${cx},${cy - r} A${r},${r} 0 0 1 ${cx},${cy + r} Z`;
      return <path key={side + p.key} d={d} fill={fill} className="bm-reg"><title>{title}</title></path>;
    }
    return <polygon key={side + p.key} points={p.pts.map(q => q.join(',')).join(' ')} fill={fill} className="bm-reg"><title>{title}</title></polygon>;
  };
  const atax = (s: Side) => map.ataxia[s].size > 0;
  return (
    <figure className="bodymap">
      <figcaption>{title}</figcaption>
      <svg viewBox="30 0 140 400" role="img" aria-label={`${title} body map`}>
        {RIGHT.map(p => draw(p, 'R'))}
        {RIGHT.map(mirror).map(p => draw(p, 'L'))}
        {kind === 'motor' && atax('R') && <path d="M58,95 L44,270 M80,300 L80,390" className="atax" />}
        {kind === 'motor' && atax('L') && <path d="M142,95 L156,270 M120,300 L120,390" className="atax" />}
        <text x={40} y={22} className="bm-side">R</text><text x={152} y={22} className="bm-side">L</text>
      </svg>
    </figure>
  );
}

const FACE = new Set(['V1', 'V2', 'V3', 'face-upper', 'face-lower']);
const ORDER = [...Array.from({ length: 8 }, (_, i) => `C${i + 1}`), ...Array.from({ length: 12 }, (_, i) => `T${i + 1}`), ...Array.from({ length: 5 }, (_, i) => `L${i + 1}`), ...Array.from({ length: 5 }, (_, i) => `S${i + 1}`)];
type SideSet = { L: Set<string>; R: Set<string> };

/** Extent of one side in words: "face", "whole body", "below T10", "T8 band", "face + whole body". */
function extent(segs: Set<string>, spinal = true): string | null {
  const face = [...segs].some(g => FACE.has(g));
  const idx = [...segs].map(g => ORDER.indexOf(g)).filter(i => i >= 0).sort((a, b) => a - b);
  let body: string | null = null;
  if (idx.length) {
    const top = ORDER[idx[0]], bottom = ORDER[idx[idx.length - 1]];
    const toSacral = idx[idx.length - 1] >= ORDER.indexOf('S2');
    const has = (from: string, to: string) => idx.some(i => i >= ORDER.indexOf(from) && i <= ORDER.indexOf(to));
    const arm = has('C5', 'T1'), leg = has('L2', 'S1');
    const level = toSacral ? `below ${top}` : top === bottom ? `${top} band` : `${top}–${bottom} band`;
    const limbs = arm && leg ? 'arm and leg' : arm ? 'arm' : leg ? 'leg' : null;
    // spinal lesions are described by level (clinically meaningful); brain lesions by limb only
    body = toSacral && idx[0] <= ORDER.indexOf('C4') ? 'arm, trunk and leg' : limbs ? (spinal ? `${limbs} (${level})` : limbs) : level;
  }
  return face && body ? `face + ${body}` : face ? 'face' : body;
}
/** Per-side description, from the patient's point of view; null if nothing on either side. */
function describe(sets: SideSet[], spinal = true): string | null {
  const side = (k: 'L' | 'R') => { const u = new Set<string>(); sets.forEach(x => x[k].forEach(g => u.add(g))); return extent(u, spinal); };
  const r = side('R'), l = side('L');
  if (r && l && r === l) return r.startsWith('leg') ? `both legs${r.slice(3)}` : r.startsWith('arm and leg') ? `all four limbs${r.slice(11)}` : `both sides, ${r}`;
  return [r && `RIGHT ${r}`, l && `LEFT ${l}`].filter(Boolean).join('; ') || null;
}
/** Plain-language side summary used above the body map and in tests. */
export function sideSummary(map: BM): [string, string][] {
  const out: [string, string][] = [];
  const sp = map.spinal !== false;
  const weak = describe([map.umn as SideSet, map.lmn as SideSet], sp); if (weak) out.push(['Weak', weak]);
  const ataxSides = (['R', 'L'] as const).filter(k => map.ataxia[k].size > 0);
  if (ataxSides.length) {
    const masked = ataxSides.every(k => map.umn[k].size + map.lmn[k].size > 6);   // cannot be tested in weak limbs
    const where = ataxSides.length === 2 ? 'both sides' : `${ataxSides[0] === 'R' ? 'RIGHT' : 'LEFT'} limbs`;
    out.push(['Ataxic', masked ? `${where} (masked by the weakness)` : where]);
  }
  const pt = describe([map.pt as SideSet], sp), dc = describe([map.dc as SideSet], sp);
  if (pt && pt === dc) out.push(['All sensation lost', pt]);
  else { if (pt) out.push(['Pain and temperature lost', pt]); if (dc) out.push(['Vibration and position lost', dc]); }
  return out;
}

export function BodyMap({ map }: { map: BM }) {
  const summary = sideSummary(map);
  return (
    <div className="bodymaps">
      {summary.length > 0 && <ul className="bm-summary" aria-label="Affected sides, from the patient's point of view">{summary.map(([k, v]) => <li key={k}><b>{k}:</b> {v}</li>)}</ul>}
      <Figure map={map} kind="motor" title="Motor" />
      <Figure map={map} kind="sensory" title="Sensory" />
      <div className="legend small">
        <span><i style={{ background: '#ff5a4f' }} />UMN weakness</span><span><i style={{ background: '#ffa040' }} />LMN (segmental)</span><span><i className="dash" />ataxia</span>
        <span><i style={{ background: '#33d0ff' }} />pain/temp</span><span><i style={{ background: '#b48cff' }} />vibration/position</span><span><i style={{ background: '#5b6cff' }} />all modalities</span>
        <p className="muted">The figure faces you, like a patient in front of you: their right side is on your left (marked R). Schematic dermatomes after Keegan & Garrett / ISNCSCI; real dermatomes overlap.</p>
      </div>
    </div>
  );
}
