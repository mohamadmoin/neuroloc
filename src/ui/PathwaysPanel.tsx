import { useEffect, useMemo, useState } from 'react';
import type { NeuroScene } from '../three/Scene';
import type { AppApi } from '../App';
import { PATHWAY_TOURS, PathwayTour } from '../content/pathways';
import { PATHWAY_SYSTEMS, SYSTEM_COLOR } from '../three/palette';
import type { Element } from '../model/anatomy';
import type { PathwayId } from '../content/types';
import { presetById } from '../model/presets';
import { synthesize, ClinicalPicture } from '../model/findings';
import { PatientCard } from './PatientCard';
import { markVisited } from '../learning/store';
import { Src } from './bits';
import { Button, Callout, Card, ListItem, PanelHeader, Section, Stepper, Switch } from '../design/ui';
import type { IconName } from '../design/Icon';

const CATEGORIES: [string, IconName, PathwayId[]][] = [
  ['Movement', 'motor', ['corticospinal', 'corticobulbar', 'facial-motor']],
  ['Sensation', 'sensory', ['dcml', 'spinothalamic', 'trigeminothalamic']],
  ['Vision, pupils and eye movements', 'eye', ['visual', 'pupillary-light', 'horizontal-gaze', 'vertical-gaze', 'sympathetic-oculo']],
  ['Coordination and movement control', 'coord', ['cerebellar-output', 'spinocerebellar', 'basal-ganglia-loop']],
  ['Hearing, balance and language', 'cognitive', ['auditory', 'vestibular', 'language-network']],
  ['Cranial nerves', 'cranial', ['cn3', 'cn4', 'cn5', 'cn6', 'cn9-10', 'cn11', 'cn12']],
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

  // landing: a beautiful default — the three big long tracts in a glass brain
  useEffect(() => {
    scene.setLayer('labels', true);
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

  useEffect(() => { setStop(0); setCut(false); }, [tour]);

  // markers + camera
  useEffect(() => {
    if (!tour) return;
    const ms = tour.stops.map((s, i) => { const f = s.preset ? presetById(s.preset)?.focus : undefined; return f ? { pos: f, text: String(i + 1), active: i === stop } : null; }).filter(Boolean) as { pos: [number, number, number]; text: string; active: boolean }[];
    scene.setMarkers(ms);
    const s = tour.stops[stop];
    const f = s.preset ? presetById(s.preset)?.focus : undefined;
    if (f) scene.flyTo(f, f[2] < -70 ? [-1, 0.6, 0.15] : f[0] < -3 ? [-1, -0.3, 0.35] : f[0] > 3 ? [1, -0.3, 0.35] : [-0.85, 0.45, 0.3], f[2] < -70 ? 300 : Math.abs(f[0]) < 20 && f[2] < 5 ? 170 : 260);
    else if (s.view) scene.view(s.view);
    setCut(false);
  }, [tour, stop]);

  const s = tour?.stops[stop];
  const preset = s?.preset ? presetById(s.preset) : undefined;
  const pic: ClinicalPicture | null = useMemo(() => {
    if (!cut || !preset?.lesion) return null;
    const res = scene.model.engine.evaluate(preset.lesion);
    scene.showLesion(preset.lesion, res);
    return synthesize(res, scene.model.visualGrid);
  }, [cut, preset]);
  useEffect(() => { if (!cut) scene.showLesion(null, null); }, [cut]);

  if (!tour) return (
    <aside className="panel left landing">
      <PanelHeader eyebrow="Pathways" title="Follow a pathway"
        subtitle={<>Pick a tract to see it alone inside a glass brain, signals flowing in the direction of conduction. Step through its stations, then <b>cut</b> it to see the patient.</>} />
      {CATEGORIES.map(([cat, icon, ids]) => (
        <Section key={cat} title={cat}>
          <div className="ds-list">
            {ids.map(id => {
              const t = PATHWAY_TOURS.find(x => x.id === id);
              if (!t) return null;
              return <ListItem key={id} title={t.title} meta={t.carries} color={SYSTEM_COLOR[PATHWAY_SYSTEMS[id].systems[0]]} onClick={() => setPathway(id)} />;
            })}
          </div>
        </Section>
      ))}
      <div className="ds-divider" />
      <Button variant="link" icon="atlas" onClick={() => api.go('atlas')}>Free exploration: layers, cut planes, cross-sections</Button>
    </aside>
  );

  const color = SYSTEM_COLOR[PATHWAY_SYSTEMS[tour.id].systems[0]];
  return (
    <aside className="panel left tour">
      <PanelHeader back={{ label: 'All pathways', onClick: () => setPathway(null) }} eyebrow="Pathway" title={tour.title} subtitle={tour.carries} color={color} />

      <Card className="station" eyebrow={`Station ${stop + 1} of ${tour.stops.length}`}
        actions={!BOTH_SIDES.has(tour.id) ? <Switch checked={both || cut} disabled={cut} onChange={setBoth} label="Both sides" /> : undefined}>
        <Stepper count={tour.stops.length} index={stop} onChange={setStop} labels={tour.stops.map(x => x.title)} />
        <h3 className="station__title">{s!.title}</h3>
        <p className="station__text">{s!.text}</p>
        <div className="ds-actions ds-actions--split">
          <div className="ds-actions" style={{ marginTop: 0 }}>
            <Button icon="chevron-left" disabled={stop === 0} onClick={() => setStop(stop - 1)} aria-label="Previous station">Back</Button>
            <Button iconRight="chevron-right" disabled={stop === tour.stops.length - 1} onClick={() => setStop(stop + 1)} aria-label="Next station">Next</Button>
          </div>
          {preset?.lesion && !cut && <Button variant="danger" icon="cut" onClick={() => setCut(true)}>Cut here</Button>}
          {cut && <Button variant="ghost" icon="undo" onClick={() => setCut(false)}>Undo cut</Button>}
        </div>
      </Card>

      {cut && preset && (
        <Card tone="lesion" icon="lesion" eyebrow="Lesion at this station" title={preset.title}>
          <p className="ds-meta" style={{ marginTop: 0 }}>{preset.where}. Red marks the damage; the signal stops at the cut and the grey segment beyond it is silent.</p>
          <h4>What the patient has</h4>
          {pic && <PatientCard pic={pic} onHover={f => scene.highlight(f ? f.els : [])} />}
          <Button variant="link" iconRight="arrow-right" onClick={() => api.openPreset(preset.id)}>Full analysis in the Lesion Lab</Button>
        </Card>
      )}

      <details className="rule"><summary>The localizing rule for this pathway</summary>
        <Callout tone="clinical" title={`Crossing: ${tour.crossing}`}>{tour.rule}</Callout>
        <Src refs={tour.source} />
      </details>
    </aside>
  );
}
