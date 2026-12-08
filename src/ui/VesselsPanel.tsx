import { useEffect, useMemo, useState } from 'react';
import type { NeuroScene } from '../three/Scene';
import type { AppApi } from '../App';
import { ARTERIES, Artery } from '../three/arteries';
import { presetById } from '../model/presets';
import { synthesize } from '../model/findings';
import { PatientCard } from './PatientCard';
import { Button, Callout, Card, ListItem, PanelHeader, Section, Swatch, Switch } from '../design/ui';

const GROUPS: Artery['group'][] = ['Anterior circulation', 'Posterior circulation', 'Spinal cord'];

export function VesselsPanel({ scene, api }: { scene: NeuroScene; api: AppApi }) {
  const [sel, setSel] = useState<string | null>(null);
  const [occlude, setOcclude] = useState(true);
  const art = ARTERIES.find(a => a.id === sel) ?? null;
  const preset = art?.preset ? presetById(art.preset) : undefined;

  useEffect(() => {
    scene.setLayer('arteries', true); scene.setLayer('labels', true); scene.setLayer('pathways', false); scene.setLayer('nuclei', false);
    scene.setCortexMode('territories'); scene.setOpacity('cortex', 0.55); scene.setOpacity('brainstem', 0.3);
    scene.view('bottom');
    scene.pickCb = info => { if (info?.arteryId) setSel(info.arteryId); };
    return () => { scene.setLayer('arteries', false); scene.setLayer('pathways', true); scene.setLayer('nuclei', true); scene.setCortexMode('anatomy'); scene.setOpacity('cortex', 1); scene.highlightArtery(null); scene.showLesion(null, null); scene.pickCb = undefined; };
  }, []);

  const pic = useMemo(() => {
    if (!preset?.lesion || !occlude) return null;
    const res = scene.model.engine.evaluate(preset.lesion);
    return { res, pic: synthesize(res, scene.model.visualGrid) };
  }, [preset, occlude]);

  useEffect(() => {
    scene.highlightArtery(sel);
    if (pic && preset?.lesion) { scene.showLesion(preset.lesion, pic.res); scene.setCortexMode('anatomy'); }
    else { scene.showLesion(null, null); scene.setCortexMode('territories'); }
    if (art) { const p = art.pts[Math.floor(art.pts.length / 2)]; scene.flyTo(p, p[2] < -60 ? [-1, 0.6, 0.1] : [-0.75, -0.15, -0.6], p[2] < -60 ? 340 : 330); }
  }, [sel, pic]);

  return (
    <aside className="panel left">
      <PanelHeader eyebrow="Vessels" title="Blood supply"
        subtitle="The surface is coloured by arterial territory. Tap an artery here or on the model to see what it feeds and the stroke it causes. Ischaemic deficits respect territories, so the pattern points to the vessel." />
      <div className="legend" aria-label="Territory colours">
        {([['#3fa7ff', 'ACA'], ['#ffb03a', 'MCA superior'], ['#f06d4f', 'MCA inferior'], ['#9b6bff', 'PCA']] as const).map(([c, n]) => <span key={n}><Swatch color={c} />{n}</span>)}
      </div>
      {art && (
        <Card tone="lesion" icon="vessel" eyebrow="Selected artery" title={art.name} onClose={() => setSel(null)}>
          <div className="ds-overline">Supplies</div><p className="small" style={{ margin: '2px 0 0' }}>{art.supplies}</p>
          <Callout tone="clinical" title="If it is blocked">{art.clue}</Callout>
          {preset && <Switch checked={occlude} onChange={setOcclude} label="Show the infarct and the patient" />}
          {pic && <div style={{ marginTop: 'var(--s-3)' }}><PatientCard pic={pic.pic} onHover={f => scene.highlight(f ? f.els : [])} /></div>}
          {preset && <Button variant="link" iconRight="arrow-right" onClick={() => api.openPreset(preset.id)}>Full analysis in the Lesion Lab</Button>}
        </Card>
      )}
      {GROUPS.map(g => (
        <Section key={g} title={g}>
          <div className="ds-list">
            {ARTERIES.filter(a => a.group === g && a.side !== 'R').map(a => (
              <ListItem key={a.id} title={a.name.replace(/^Left /, '')} meta={a.supplies} color={a.color ?? '#e23b3b'} selected={sel === a.id} onClick={() => setSel(a.id)} />
            ))}
          </div>
        </Section>
      ))}
    </aside>
  );
}
