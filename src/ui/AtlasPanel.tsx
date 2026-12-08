import { useEffect, useState } from 'react';
import { NeuroScene, CortexMode, LayerName, PickInfo } from '../three/Scene';
import type { AppApi } from '../App';
import { AREA_INFO } from '../model/cortex';
import { SYSTEM_COLOR, SYSTEM_LABEL } from '../three/palette';
import { syndromeNotes } from '../content/syndromes';
import type { SystemId } from '../model/anatomy';
import { SectionView } from './SectionView';
import { IconButton, PanelHeader } from '../design/ui';

const LAYERS: [LayerName, string][] = [
  ['cortex', 'Cerebral cortex'], ['subcortical', 'Basal ganglia, thalamus, hippocampus'], ['thalamicNuclei', 'Thalamic nuclei (AAL3)'], ['ventricles', 'Lateral ventricles'],
  ['cerebellum', 'Cerebellum'], ['brainstem', 'Brainstem & spinal cord'], ['nuclei', 'Cranial nerve & cord nuclei'], ['pathways', 'Pathways (tracts & nerves)'],
  ['roots', 'Spinal roots & cauda equina'], ['vertebrae', 'Vertebrae & segment levels'], ['arteries', 'Arteries'], ['eyes', 'Eyes'], ['labels', 'Region labels'],
];
const SYS: SystemId[] = ['cst', 'cbt', 'dcml', 'stt', 'tc', 'trig', 'visual', 'symp', 'mlf', 'gaze', 'cn3', 'cn4', 'cn6', 'cn7', 'cn8', 'cn9-10', 'cn11', 'cn12', 'cerebellar', 'scb', 'language', 'callosal'];

export function AtlasPanel({ scene, api }: { scene: NeuroScene; api: AppApi }) {
  const [, force] = useState(0);
  const [mode, setMode] = useState<CortexMode>(scene.cortexMode);
  const [op, setOp] = useState({ cortex: 1, brainstem: 0.32 });
  const [clip, setClip] = useState<{ axis: 'x' | 'y' | 'z' | null; v: number }>({ axis: null, v: 0 });
  const [sys, setSys] = useState<Set<SystemId>>(new Set(SYS));
  const [picked, setPicked] = useState<PickInfo | null>(null);
  const [explode, setExplode] = useState(0);
  const [flow, setFlow] = useState(true);

  useEffect(() => {
    scene.showLesion(null, null); scene.focus(null); scene.highlight([]);
    scene.pickCb = info => setPicked(info);
    return () => { scene.pickCb = undefined; };
  }, [scene]);
  useEffect(() => { scene.setVisibleSystems(sys.size === SYS.length ? null : sys); }, [sys]);

  const related = picked ? syndromeNotes.filter(n => n.structures.some(s => picked.name.toLowerCase().split(/[ —(,]+/).filter(w => w.length > 4).some(w => s.structure.toLowerCase().includes(w)))).slice(0, 6) : [];

  return (
    <aside className="panel left">
      <PanelHeader eyebrow="Explore" title="3D atlas" />
      <p className="muted small">Real cortical surface (fsaverage) with gyral parcellation; atlas-derived deep nuclei; brainstem and cord reconstructed level-by-level from standard cross-sections. Hover anything; click to pin.</p>

      {picked && (
        <div className="card pin">
          <div className="row between"><b>{picked.name}</b><IconButton icon="close" label="Close" size="sm" onClick={() => setPicked(null)} /></div>
          {picked.detail && <p className="small">{picked.detail}</p>}
          {related.length > 0 && <div className="small"><span className="muted">Syndromes involving it: </span>{related.map(n => <button key={n.preset} className="chip" onClick={() => api.openPreset(n.preset)}>{n.name.replace(/\s*\(.*\)/, '')}</button>)}</div>}
        </div>
      )}

      <h3>Cortex coloring</h3>
      <div className="seg">
        {(['anatomy', 'lobes', 'areas', 'territories'] as CortexMode[]).map(m => <button key={m} className={mode === m ? 'on' : ''} onClick={() => { setMode(m); scene.setCortexMode(m); }}>{{ anatomy: 'Gyri & sulci', lobes: 'Lobes', areas: 'Functional areas', territories: 'Arterial territories' }[m]}</button>)}
      </div>
      {mode === 'territories' && <div className="legend"><i style={{ background: '#3fa7ff' }} />ACA <i style={{ background: '#ffb03a' }} />MCA superior <i style={{ background: '#f06d4f' }} />MCA inferior <i style={{ background: '#9b6bff' }} />PCA <i style={{ background: '#c9c3bd' }} />dual/none<p className="muted small">Schematic boundaries; individual territories vary considerably.</p></div>}
      {mode === 'areas' && <div className="legend small">{(['M1', 'S1', 'broca', 'wernicke', 'FEF', 'SMA', 'angular', 'supramarginal', 'SPL', 'V1', 'fusiform', 'A1', 'insula'] as const).map(a => <span key={a}><i style={{ background: AREA_INFO[a].color }} />{AREA_INFO[a].name.split(' (')[0]}</span>)}</div>}

      <label className="slider">Cortex opacity <input type="range" min={0} max={1} step={0.01} value={op.cortex} onChange={e => { const v = +e.target.value; setOp({ ...op, cortex: v }); scene.setOpacity('cortex', v); }} /></label>
      <label className="slider">Brainstem/cord opacity <input type="range" min={0.05} max={1} step={0.01} value={op.brainstem} onChange={e => { const v = +e.target.value; setOp({ ...op, brainstem: v }); scene.setOpacity('brainstem', v); }} /></label>
      <label className="slider">Separate hemispheres <input type="range" min={0} max={60} step={1} value={explode} onChange={e => { const v = +e.target.value; setExplode(v); scene.setExplode(v); }} /></label>

      <h3>Cut plane</h3>
      <div className="seg">
        {([null, 'x', 'y', 'z'] as const).map(a => <button key={String(a)} className={clip.axis === a ? 'on' : ''} onClick={() => { const v = a === 'y' ? -20 : 0; setClip({ axis: a, v }); scene.setClip(a, v); }}>{a === null ? 'None' : a === 'x' ? 'Sagittal' : a === 'y' ? 'Coronal' : 'Axial'}</button>)}
      </div>
      {clip.axis && <label className="slider">Position ({clip.v} mm) <input type="range" min={clip.axis === 'z' ? -80 : -110} max={clip.axis === 'z' ? 85 : 75} value={clip.v} onChange={e => { const v = +e.target.value; setClip({ ...clip, v }); scene.setClip(clip.axis, v); }} /></label>}

      <h3>Layers</h3>
      <div className="checks">
        {LAYERS.map(([n, l]) => <label key={n}><input type="checkbox" checked={scene.layerOn(n)} onChange={e => { scene.setLayer(n, e.target.checked); force(x => x + 1); }} />{l}</label>)}
        <label><input type="checkbox" checked={flow} onChange={e => { setFlow(e.target.checked); scene.setFlow(e.target.checked); }} />Animate impulse flow</label>
      </div>

      <h3>Pathway systems</h3>
      <div className="sys">
        {SYS.map(s => <button key={s} className={sys.has(s) ? 'on' : ''} onClick={() => { const n = new Set(sys); n.has(s) ? n.delete(s) : n.add(s); setSys(n); }}><i style={{ background: SYSTEM_COLOR[s] }} />{SYSTEM_LABEL[s]}</button>)}
        <button onClick={() => setSys(new Set(SYS))}>All</button><button onClick={() => setSys(new Set())}>None</button>
      </div>

      <h3>Cross-section</h3>
      <SectionView scene={scene} />
    </aside>
  );
}
