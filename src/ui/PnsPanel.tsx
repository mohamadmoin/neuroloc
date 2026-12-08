import { useMemo, useState } from 'react';
import { plexus, muscles, nerves } from '../content/pns';
import type { Preset } from '../model/presets';
import { PRESETS } from '../model/presets';
import { evaluatePns, PnsLesion, PnsResult } from '../model/pns';
import type { PresetId, Root } from '../content/types';

const ROOTS: Root[] = ['C5', 'C6', 'C7', 'C8', 'T1', 'L2', 'L3', 'L4', 'L5', 'S1', 'S2'];

export function PnsPanel({ preset, onPreset }: { preset: Preset | null; onPreset: (id: PresetId) => void }) {
  const [graph, setGraph] = useState<'brachial' | 'lumbosacral'>(preset?.pns?.kind === 'plexus' ? preset.pns.graph : /peroneal|femoral|sciatic|tibial|lumbo|root-(l|s)/.test(preset?.id ?? '') ? 'lumbosacral' : 'brachial');
  const [node, setNode] = useState<string | null>(null);
  const [mode, setMode] = useState<'diagram' | 'reverse'>('diagram');
  const custom: PnsResult | null = useMemo(() => {
    if (!node) return null;
    const n = plexus[graph].nodes.find(x => x.id === node);
    if (n?.kind === 'root' && n.roots?.[0]) return evaluatePns({ kind: 'root', root: n.roots[0], side: 'L' });
    if (n?.kind === 'nerve' && n.nerveId) return evaluatePns({ kind: 'nerve', nerve: n.nerveId, site: '', side: 'L' });
    return evaluatePns({ kind: 'plexus', graph, node, side: 'L' });
  }, [node, graph]);

  const pnsPresets = PRESETS.filter(p => p.pns || p.pattern);
  return (
    <div className="pns">
      <div className="seg"><button className={mode === 'diagram' ? 'on' : ''} onClick={() => setMode('diagram')}>Plexus diagram</button><button className={mode === 'reverse' ? 'on' : ''} onClick={() => setMode('reverse')}>Which lesion? (from weak muscles)</button></div>
      {mode === 'diagram' && (
        <>
          <div className="seg small"><button className={graph === 'brachial' ? 'on' : ''} onClick={() => { setGraph('brachial'); setNode(null); }}>Brachial</button><button className={graph === 'lumbosacral' ? 'on' : ''} onClick={() => { setGraph('lumbosacral'); setNode(null); }}>Lumbosacral</button></div>
          <PlexusSvg graph={graph} selected={node} onSelect={setNode} />
          <p className="small muted">Click a root, trunk, division, cord or nerve to lesion it; affected downstream elements turn red.</p>
          {custom && <MiniResult r={custom} />}
        </>
      )}
      {mode === 'reverse' && <Reverse />}
      <h3>Peripheral & neuromuscular syndromes</h3>
      <div className="list">{pnsPresets.map(p => <button key={p.id} className={`item small ${preset?.id === p.id ? 'on' : ''}`} onClick={() => onPreset(p.id)}>{p.title}</button>)}</div>
    </div>
  );
}

function PlexusSvg({ graph, selected, onSelect }: { graph: 'brachial' | 'lumbosacral'; selected: string | null; onSelect: (id: string) => void }) {
  const g = plexus[graph];
  const layers = [...new Set(g.nodes.map(n => n.layer))].sort((a, b) => a - b);
  const pos = new Map<string, [number, number]>();
  const colW = 118, rowH = 22;
  let maxRows = 0;
  layers.forEach((L, li) => {
    const ns = g.nodes.filter(n => n.layer === L);
    maxRows = Math.max(maxRows, ns.length);
    ns.forEach((n, i) => pos.set(n.id, [8 + li * colW, 14 + i * rowH]));
  });
  const down = new Set<string>();
  if (selected) { const st = [selected]; while (st.length) { const id = st.pop()!; if (down.has(id)) continue; down.add(id); g.nodes.find(n => n.id === id)?.to.forEach(t => st.push(t)); } }
  const W = 8 + layers.length * colW, H = 20 + maxRows * rowH;
  return (
    <div className="scroll plexus-wrap">
      <svg viewBox={`0 0 ${W} ${H}`} width={W} height={H} className="plexus">
        {g.edges.map((e, i) => {
          const a = pos.get(e.from), b = pos.get(e.to);
          if (!a || !b) return null;
          const hot = down.has(e.from) && down.has(e.to);
          return <path key={i} d={`M${a[0] + 100},${a[1]} C${a[0] + 112},${a[1]} ${b[0] - 12},${b[1]} ${b[0]},${b[1]}`} className={hot ? 'edge hot' : 'edge'} />;
        })}
        {g.nodes.map(n => {
          const [x, y] = pos.get(n.id)!;
          const hot = down.has(n.id);
          return (
            <g key={n.id} className={`pnode ${hot ? 'hot' : ''} ${selected === n.id ? 'sel' : ''}`} onClick={() => onSelect(n.id)} role="button" tabIndex={0}>
              <rect x={x} y={y - 8} width={100} height={16} rx={5} />
              <text x={x + 5} y={y + 3.5}>{n.name.replace(/ ventral ramus.*| \(.*\)/, '').slice(0, 20)}</text>
              <title>{n.name}{n.note ? ` — ${n.note}` : ''}</title>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

function MiniResult({ r }: { r: PnsResult }) {
  return (
    <div className="card small">
      <b>{r.title}</b>
      <p><span className="muted">Weak:</span> {r.weak.map(w => w.muscle.name).join(', ') || '—'}</p>
      {r.spared.length > 0 && <p><span className="muted">Spared (discriminators):</span> {r.spared.slice(0, 10).map(w => w.muscle.name).join(', ')}</p>}
      {r.reflexes.length > 0 && <p><span className="muted">Reflexes:</span> {r.reflexes.join('; ')}</p>}
      {r.sensory.slice(0, 3).map(s => <p key={s} className="muted">{s}</p>)}
    </div>
  );
}

interface Cand { label: string; les: PnsLesion; weak: Set<string> }
function Reverse() {
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [region, setRegion] = useState<'upper' | 'lower'>('upper');
  const cands = useMemo(() => {
    const out: Cand[] = [];
    const add = (label: string, les: PnsLesion) => { const r = evaluatePns(les); if (r.weak.length) out.push({ label, les, weak: new Set(r.weak.map(w => w.muscle.id)) }); };
    for (const r of ROOTS) add(`${r} radiculopathy`, { kind: 'root', root: r, side: 'L' });
    for (const gname of ['brachial', 'lumbosacral'] as const) for (const n of plexus[gname].nodes) if (['trunk', 'division', 'cord', 'plexus-part'].includes(n.kind)) add(`Plexus: ${n.name}`, { kind: 'plexus', graph: gname, node: n.id, side: 'L' });
    for (const nv of nerves) nv.course.forEach((c, i) => { if (i === 0 || c.muscles.length) add(`${nv.name.split(' (')[0]} — ${c.site.split(/[—(:,]/)[0].trim()}`, { kind: 'nerve', nerve: nv.id, site: c.site, side: 'L' }); });
    return out;
  }, []);
  const ranked = useMemo(() => {
    if (!sel.size) return [];
    return cands.map(c => {
      const inter = [...sel].filter(m => c.weak.has(m)).length;
      const union = new Set([...sel, ...c.weak]).size;
      return { c, score: inter / union, miss: [...sel].filter(m => !c.weak.has(m)).length };
    }).sort((a, b) => b.score - a.score).slice(0, 7);
  }, [sel, cands]);
  const regions = region === 'upper' ? ['neck', 'shoulder', 'arm', 'forearm', 'hand'] : ['trunk', 'hip', 'thigh', 'leg', 'foot'];
  return (
    <div className="reverse">
      <p className="small">Tick the muscles you found weak. The tool ranks every root, plexus element and nerve site by how well it explains the pattern — then ask: which spared muscle would separate the top two?</p>
      <div className="seg small"><button className={region === 'upper' ? 'on' : ''} onClick={() => setRegion('upper')}>Upper limb</button><button className={region === 'lower' ? 'on' : ''} onClick={() => setRegion('lower')}>Lower limb</button><button onClick={() => setSel(new Set())}>Clear</button></div>
      <div className="mlist">
        {regions.map(rg => (
          <div key={rg}><h5>{rg}</h5>{muscles.filter(m => m.region === rg).map(m => <label key={m.id} className={sel.has(m.id) ? 'on' : ''}><input type="checkbox" checked={sel.has(m.id)} onChange={() => { const n = new Set(sel); n.has(m.id) ? n.delete(m.id) : n.add(m.id); setSel(n); }} />{m.name}</label>)}</div>
        ))}
      </div>
      {ranked.length > 0 && (
        <ol className="ranked">
          {ranked.map(({ c, score, miss }) => <li key={c.label}><b>{c.label}</b> <span className="muted small">match {Math.round(score * 100)}%{miss ? ` · ${miss} selected muscle(s) unexplained` : ''}</span>
            <div className="small muted">predicts weak: {[...c.weak].map(id => muscles.find(m => m.id === id)?.name).join(', ')}</div></li>)}
        </ol>
      )}
    </div>
  );
}
