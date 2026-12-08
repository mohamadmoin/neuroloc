import { useEffect, useMemo, useState } from 'react';
import * as THREE from 'three';
import type { NeuroScene } from '../three/Scene';
import type { Model } from '../model/world';
import type { AppApi } from '../App';
import type { PresetId, Etiology } from '../content/types';
import { PRESETS, presetById, Preset } from '../model/presets';
import { Lesion, sphere } from '../model/engine';
import { synthesize, ClinicalPicture } from '../model/findings';
import { evaluatePns } from '../model/pns';
import type { V3 } from '../model/vec';
import { SectionView } from './SectionView';
import { Results } from './Results';
import { PnsPanel } from './PnsPanel';
import { ETIOLOGY } from '../content/etiology';
import { getState } from '../learning/store';

export interface LabState { presetId: PresetId | null; free: { center: V3; radius: number } | null; etiology: Etiology | null; nonce: number }

const GROUPS = [...new Set(PRESETS.map(p => p.group))];

export function LabPanel({ scene, model, api, state, setState }: { scene: NeuroScene; model: Model; api: AppApi; state: LabState; setState: (s: LabState) => void }) {
  const [tab, setTab] = useState<'presets' | 'free' | 'pns'>(state.free ? 'free' : 'presets');
  const [q, setQ] = useState('');
  const [open, setOpen] = useState<string | null>(null);
  const [radius, setRadius] = useState(state.free?.radius ?? 4);
  const preset = state.presetId ? presetById(state.presetId) ?? null : null;

  const lesion: Lesion | null = useMemo(() => {
    if (state.free) return { parts: [sphere(state.free.center, state.free.radius)], etiology: state.etiology ?? 'ischemic', label: 'Custom lesion' };
    return preset?.lesion ? { ...preset.lesion, etiology: preset.etiology } : null;
  }, [state.presetId, state.free, state.nonce]);

  const picture: ClinicalPicture | null = useMemo(() => {
    if (!lesion) return null;
    const res = model.engine.evaluate(lesion);
    return synthesize(res, model.visualGrid, getState().settings.dominant);
  }, [lesion]);
  const evalRes = useMemo(() => (lesion ? model.engine.evaluate(lesion) : null), [lesion]);
  const pns = useMemo(() => (preset?.pns ? evaluatePns(preset.pns) : null), [preset]);

  // render lesion in 3D
  useEffect(() => {
    scene.focus(null); scene.setVisibleSystems(null);
    scene.showLesion(lesion, evalRes);
    if (lesion && preset?.focus && !state.free) {
      const f = preset.focus;
      const deep = Math.abs(f[0]) < 20 && f[2] < 0 || f[2] < -60;
      scene.setOpacity('cortex', deep ? 0.22 : 1);
      scene.flyTo(f, f[2] < -70 ? [-1, 0.6, 0.1] : f[0] < -3 ? [-1, -0.25, 0.35] : f[0] > 3 ? [1, -0.25, 0.35] : [-0.9, 0.5, 0.3], f[2] < -70 ? 260 : deep ? 140 : 280);
    }
    if (preset?.pns?.kind === 'root') { scene.setLayer('roots', true); scene.setLayer('vertebrae', true); }
  }, [lesion, evalRes]);

  useEffect(() => () => { scene.showLesion(null, null); scene.setOpacity('cortex', 1); scene.pickCb = undefined; }, []);

  // free placement by clicking in 3D
  useEffect(() => {
    if (tab !== 'free') { scene.pickCb = undefined; return; }
    scene.pickCb = info => {
      if (!info) return;
      let c = new THREE.Vector3(...info.point);
      if (info.kind === 'cortex' || info.kind === 'neuraxis') {
        const dir = c.clone().sub(scene.camera.position).normalize();
        c = c.add(dir.multiplyScalar(radius * 0.7));
      }
      setState({ presetId: null, free: { center: [c.x, c.y, c.z], radius }, etiology: state.etiology ?? 'ischemic', nonce: Date.now() });
    };
    return () => { scene.pickCb = undefined; };
  }, [tab, radius, state.etiology]);

  const setPreset = (id: PresetId) => setState({ presetId: id, free: null, etiology: null, nonce: Date.now() });
  const nudge = (d: V3) => state.free && setState({ ...state, free: { ...state.free, center: [state.free.center[0] + d[0], state.free.center[1] + d[1], state.free.center[2] + d[2]] }, nonce: Date.now() });
  const filtered = PRESETS.filter(p => !q || (p.title + ' ' + p.where + ' ' + p.id).toLowerCase().includes(q.toLowerCase()));

  return (
    <>
      <aside className="panel left">
        <h2>Lesion Lab</h2>
        <div className="seg">
          <button className={tab === 'presets' ? 'on' : ''} onClick={() => setTab('presets')}>Syndromes</button>
          <button className={tab === 'free' ? 'on' : ''} onClick={() => setTab('free')}>Place a lesion</button>
          <button className={tab === 'pns' ? 'on' : ''} onClick={() => setTab('pns')}>Peripheral</button>
        </div>

        {tab === 'presets' && (
          <>
            <input className="search" placeholder="Search syndromes, sites, vessels…" value={q} onChange={e => setQ(e.target.value)} />
            <div className="groups">
              {GROUPS.map(g => {
                const items = filtered.filter(p => p.group === g);
                if (!items.length) return null;
                const isOpen = q !== '' || open === g || (open === null && preset?.group === g);
                return (
                  <div key={g} className="group">
                    <button className="gh" onClick={() => setOpen(isOpen && open === g ? '' : g)}>{g} <span className="muted">{items.length}</span></button>
                    {isOpen && items.map(p => <button key={p.id} className={`item small ${state.presetId === p.id ? 'on' : ''}`} onClick={() => setPreset(p.id)}>{p.title}</button>)}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'free' && (
          <>
            <p className="small">Click anywhere on the brain, a nucleus or a tract to drop a spherical lesion; tune its size, nudge it, or click inside the cross-section below. The deficits recompute instantly from the anatomy.</p>
            <label className="slider">Radius {radius.toFixed(1)} mm <input type="range" min={0.8} max={25} step={0.2} value={radius} onChange={e => { const r = +e.target.value; setRadius(r); if (state.free) setState({ ...state, free: { ...state.free, radius: r }, nonce: Date.now() }); }} /></label>
            {state.free && (
              <div className="nudge">
                <span className="small muted">Nudge 1 mm:</span>
                <button onClick={() => nudge([-1, 0, 0])}>← L</button><button onClick={() => nudge([1, 0, 0])}>R →</button>
                <button onClick={() => nudge([0, 1, 0])}>Ant</button><button onClick={() => nudge([0, -1, 0])}>Post</button>
                <button onClick={() => nudge([0, 0, 1])}>Up</button><button onClick={() => nudge([0, 0, -1])}>Down</button>
              </div>
            )}
            <label className="small">Lesion type&nbsp;
              <select value={state.etiology ?? 'ischemic'} onChange={e => setState({ ...state, etiology: e.target.value as Etiology, nonce: Date.now() })}>
                {Object.entries(ETIOLOGY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </label>
            <SectionView scene={scene} lesion={lesion} onPlace={p => setState({ presetId: null, free: { center: p, radius }, etiology: state.etiology ?? 'ischemic', nonce: Date.now() })} />
          </>
        )}

        {tab === 'pns' && <PnsPanel preset={preset} onPreset={setPreset} />}
      </aside>

      <Results key={`${state.presetId}-${state.nonce}`} scene={scene} model={model} preset={preset} picture={picture} pns={pns} lesion={lesion} api={api} free={!!state.free} />
    </>
  );
}

export type { Preset };
