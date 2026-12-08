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
import { Button, Callout, Field, GroupHeader, ListItem, PanelHeader, SearchInput, Segmented, Slider } from '../design/ui';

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
        <PanelHeader eyebrow="Lesion Lab" title="Put a lesion anywhere" subtitle="Every finding is computed from the 3D anatomy: which fibers are cut, where, and on which side of their crossing." />
        <Segmented label="Lesion source" value={tab} onChange={setTab} options={[{ value: 'presets', label: 'Syndromes' }, { value: 'free', label: 'Place' }, { value: 'pns', label: 'Peripheral' }]} />

        {tab === 'presets' && (
          <>
            <SearchInput value={q} onChange={setQ} placeholder="Search syndromes, sites, vessels…" />
            <div className="groups">
              {GROUPS.map(g => {
                const items = filtered.filter(p => p.group === g);
                if (!items.length) return null;
                const isOpen = q !== '' || open === g || (open === null && preset?.group === g);
                return (
                  <div key={g} className="group">
                    <GroupHeader title={g} count={items.length} open={isOpen} onClick={() => setOpen(isOpen && open === g ? '' : g)} />
                    {isOpen && <div className="ds-list group__items">{items.map(p => <ListItem key={p.id} compact trailing="none" title={p.title} selected={state.presetId === p.id} onClick={() => setPreset(p.id)} />)}</div>}
                  </div>
                );
              })}
            </div>
          </>
        )}

        {tab === 'free' && (
          <>
            <Callout icon="target" title="Click the model to drop a lesion">Brain, nucleus or tract, or click inside the cross-section below. Deficits recompute instantly.</Callout>
            <Slider label="Radius" value={radius} min={0.8} max={25} step={0.2} format={v => `${v.toFixed(1)} mm`} onChange={r => { setRadius(r); if (state.free) setState({ ...state, free: { ...state.free, radius: r }, nonce: Date.now() }); }} />
            {state.free && (
              <div className="ds-field">
                <span className="ds-field__label">Nudge by 1 mm</span>
                <div className="nudge">
                  <Button size="sm" icon="arrow-left" onClick={() => nudge([-1, 0, 0])}>Left</Button><Button size="sm" iconRight="arrow-right" onClick={() => nudge([1, 0, 0])}>Right</Button>
                  <Button size="sm" onClick={() => nudge([0, 1, 0])}>Anterior</Button><Button size="sm" onClick={() => nudge([0, -1, 0])}>Posterior</Button>
                  <Button size="sm" icon="chevron-up" onClick={() => nudge([0, 0, 1])}>Up</Button><Button size="sm" icon="chevron-down" onClick={() => nudge([0, 0, -1])}>Down</Button>
                </div>
              </div>
            )}
            <Field label="Lesion type">
              <select className="ds-select" value={state.etiology ?? 'ischemic'} onChange={e => setState({ ...state, etiology: e.target.value as Etiology, nonce: Date.now() })}>
                {Object.entries(ETIOLOGY).map(([k, v]) => <option key={k} value={k}>{v.label}</option>)}
              </select>
            </Field>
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
