import { useEffect, useMemo, useState } from 'react';
import type { NeuroScene } from '../three/Scene';
import type { AppApi } from '../App';
import { PATHWAY_TOURS, PathwayTour } from '../content/pathways';
import { PATHWAY_SYSTEMS, SYSTEM_COLOR } from '../three/palette';
import type { Element } from '../model/anatomy';
import type { PathwayId } from '../content/types';
import { presetById } from '../model/presets';
import { synthesize, Finding } from '../model/findings';
import { markVisited } from '../learning/store';
import { Src } from './bits';

const CATEGORIES: [string, PathwayId[]][] = [
  ['Movement', ['corticospinal', 'corticobulbar', 'facial-motor']],
  ['Sensation', ['dcml', 'spinothalamic', 'trigeminothalamic']],
  ['Vision, pupils & eye movements', ['visual', 'pupillary-light', 'horizontal-gaze', 'vertical-gaze', 'sympathetic-oculo']],
  ['Coordination & movement control', ['cerebellar-output', 'spinocerebellar', 'basal-ganglia-loop']],
  ['Hearing, balance & language', ['auditory', 'vestibular', 'language-network']],
  ['Cranial nerves', ['cn3', 'cn4', 'cn5', 'cn6', 'cn9-10', 'cn11', 'cn12']],
];
const BOTH_SIDES = new Set<PathwayId>(['visual', 'pupillary-light', 'horizontal-gaze', 'vertical-gaze', 'language-network', 'basal-ganglia-loop']);

function predicate(t: PathwayTour, both: boolean) {
  const def = PATHWAY_SYSTEMS[t.id];
  return (el: Element) => {
    let on: boolean;
    if (el.kind === 'zone') on = !!def.zones && def.zones.test(el.id);
    else on = def.systems.includes(el.system) && (def.ids ? def.ids.test(el.id) : true);
    if (!on) return false;
    if (both || BOTH_SIDES.has(t.id)) return true;
    if (el.kind === 'fiber' && el.system === 'tc') return el.side === 'R';
    return el.side !== 'R';
  };
}

export function PathwaysPanel({ scene, api, pathway, setPathway }: { scene: NeuroScene; api: AppApi; pathway: string | null; setPathway: (p: string | null) => void }) {
  const tour = useMemo(() => PATHWAY_TOURS.find(t => t.id === pathway) ?? null, [pathway]);
  const [stop, setStop] = useState(0);
  const [both, setBoth] = useState(false);
  const [cut, setCut] = useState(false);
  const [open, setOpen] = useState<string | null>(null);

  // landing: a beautiful default — the three big long tracts in a glass brain
  useEffect(() => {
    scene.showLesion(null, null); scene.highlight([]); scene.setMarkers([]);
    scene.setVisibleSystems(null);
    scene.glass(true);
    scene.setLayer('pathways', true); scene.setLayer('nuclei', true); scene.setLayer('eyes', true);
    if (!tour) {
      scene.isolate(el => el.kind === 'fiber' && ['cst', 'dcml', 'stt', 'visual'].includes(el.system) && (el.system === 'visual' || el.side === 'L' || (el.system as string) === 'tc'));
      scene.view('left');
    }
    return () => { scene.isolate(null); scene.glass(false); scene.setMarkers([]); scene.showLesion(null, null); };
  }, [tour]);

  const pred = useMemo(() => (tour ? predicate(tour, both || cut) : null), [tour, both, cut]);
  useEffect(() => {
    if (!tour || !pred) return;
    scene.isolate(pred);
    const extra = scene.model.elements.filter(e => e.kind === 'fiber' && pred(e) && !e.draw).slice(0, 30).map(e => e.id);
    scene.highlight(extra);
    markVisited(`pathway:${tour.id}`);
  }, [tour, pred]);

  useEffect(() => { setStop(0); setCut(false); setOpen(null); }, [tour]);

  // markers + camera
  useEffect(() => {
    if (!tour) return;
    const ms = tour.stops.map((s, i) => { const f = s.preset ? presetById(s.preset)?.focus : undefined; return f ? { pos: f, text: String(i + 1), active: i === stop } : null; }).filter(Boolean) as { pos: [number, number, number]; text: string; active: boolean }[];
    scene.setMarkers(ms);
    const s = tour.stops[stop];
    const f = s.preset ? presetById(s.preset)?.focus : undefined;
    if (f) scene.flyTo(f, f[2] < -70 ? [-1, 0.6, 0.15] : f[0] < -3 ? [-1, -0.3, 0.35] : f[0] > 3 ? [1, -0.3, 0.35] : [-0.85, 0.45, 0.3], f[2] < -70 ? 300 : Math.abs(f[0]) < 20 && f[2] < 5 ? 170 : 260);
    else if (s.view) scene.view(s.view);
    setCut(false); setOpen(null);
  }, [tour, stop]);

  const s = tour?.stops[stop];
  const preset = s?.preset ? presetById(s.preset) : undefined;
  const findings: Finding[] = useMemo(() => {
    if (!cut || !preset?.lesion) return [];
    const res = scene.model.engine.evaluate(preset.lesion);
    scene.showLesion(preset.lesion, res);
    return synthesize(res, scene.model.visualGrid).findings.filter(f => !f.minor);
  }, [cut, preset]);
  useEffect(() => { if (!cut) scene.showLesion(null, null); }, [cut]);

  if (!tour) return (
    <aside className="panel left landing">
      <h2>Follow a pathway</h2>
      <p className="small">Pick a pathway. You will see only that tract inside a glass brain, with signals flowing in the direction of conduction. Step through its stations, then press <b>Cut here</b> to see exactly what a patient with a lesion at that station would have — and why.</p>
      {CATEGORIES.map(([cat, ids]) => (
        <div key={cat} className="pcat">
          <h3>{cat}</h3>
          <div className="pcards">
            {ids.map(id => {
              const t = PATHWAY_TOURS.find(x => x.id === id);
              if (!t) return null;
              const c = SYSTEM_COLOR[PATHWAY_SYSTEMS[id].systems[0]];
              return <button key={id} className="pcard" style={{ borderLeftColor: c }} onClick={() => setPathway(id)}><b>{t.title}</b><span className="small muted">{t.carries}</span></button>;
            })}
          </div>
        </div>
      ))}
      <button className="link" onClick={() => api.go('atlas')}>Explore the anatomy freely (layers, cut planes, cross-sections) →</button>
    </aside>
  );

  return (
    <aside className="panel left tour">
      <button className="back" onClick={() => setPathway(null)}>← All pathways</button>
      <h2 style={{ borderLeft: `4px solid ${SYSTEM_COLOR[PATHWAY_SYSTEMS[tour.id].systems[0]]}`, paddingLeft: 10 }}>{tour.title}</h2>
      <p className="small">{tour.carries}</p>

      <div className="stepper">
        <div className="row between"><span className="muted small">Station {stop + 1} of {tour.stops.length}</span>
          {!BOTH_SIDES.has(tour.id) && <label className="toggle small"><input type="checkbox" checked={both || cut} disabled={cut} onChange={e => setBoth(e.target.checked)} /> both sides</label>}</div>
        <div className="dots">{tour.stops.map((st, i) => <button key={i} className={i === stop ? 'on' : i < stop ? 'past' : ''} onClick={() => setStop(i)} aria-label={st.title}>{i + 1}</button>)}</div>
        <h3>{s!.title}</h3>
        <p>{s!.text}</p>
        <div className="row gap wrap">
          <button disabled={stop === 0} onClick={() => setStop(stop - 1)}>◀ Back</button>
          <button disabled={stop === tour.stops.length - 1} onClick={() => setStop(stop + 1)}>Next ▶</button>
          {preset?.lesion && !cut && <button className="cut" onClick={() => setCut(true)}>✂ Cut here</button>}
          {cut && <button onClick={() => setCut(false)}>Undo cut</button>}
        </div>
      </div>

      {cut && preset && (
        <div className="card cutres">
          <b>{preset.title}</b>
          <p className="small muted">{preset.where}. The red marks the damage; signals stop at the cut and the grey segment beyond it is silent.</p>
          <h4>What the patient has</h4>
          {findings.length ? findings.slice(0, 10).map(f => (
            <div key={f.id} className={`finding ${open === f.id ? 'open' : ''}`} onMouseEnter={() => scene.highlight(f.els)} onMouseLeave={() => scene.highlight([])}>
              <button onClick={() => setOpen(open === f.id ? null : f.id)}><span>{f.text}</span><em>why?</em></button>
              {open === f.id && <p className="why">{f.why}</p>}
            </div>
          )) : <p className="small">Findings for this site are listed in the Lesion Lab.</p>}
          <button className="link" onClick={() => api.openPreset(preset.id)}>Open the full analysis (body map, eyes, visual fields) →</button>
        </div>
      )}

      <details className="rule"><summary>The localizing rule for this pathway</summary><p><b>Crossing:</b> {tour.crossing}</p><p>{tour.rule}</p><Src refs={tour.source} /></details>
    </aside>
  );
}
