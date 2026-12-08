import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from 'react';
import { buildModel, Model, BrainManifest } from './model/world';
import { NeuroScene } from './three/Scene';
import { Viewport } from './ui/Viewport';
import { AtlasPanel } from './ui/AtlasPanel';
import { PathwaysPanel } from './ui/PathwaysPanel';
import { LabPanel, LabState } from './ui/LabPanel';
import { VesselsPanel } from './ui/VesselsPanel';
import { MriPanel } from './ui/MriPanel';
import { CasesView } from './ui/Cases';
import { ReviewView } from './ui/Review';
import { LibraryView } from './ui/Library';
import { RoadmapView } from './ui/Roadmap';
import { flashcards } from './content/flashcards';
import { dueCards, subscribe, getState } from './learning/store';
import type { PresetId } from './content/types';

export type Mode = 'atlas' | 'pathways' | 'vessels' | 'mri' | 'lab' | 'cases' | 'review' | 'library' | 'roadmap';
type Nav = 'pathways' | 'vessels' | 'mri' | 'lab' | 'practice' | 'course';
const NAV: { id: Nav; label: string; hint: string; modes: Mode[] }[] = [
  { id: 'pathways', label: 'Pathways', hint: 'Watch a tract and cut it', modes: ['pathways', 'atlas'] },
  { id: 'vessels', label: 'Vessels', hint: 'Arteries, territories and stroke patterns', modes: ['vessels'] },
  { id: 'mri', label: 'MRI', hint: 'Scroll through slices with names', modes: ['mri'] },
  { id: 'lab', label: 'Lesion Lab', hint: 'Any lesion → its deficits', modes: ['lab'] },
  { id: 'practice', label: 'Practice', hint: 'Cases & flashcards', modes: ['cases', 'review'] },
  { id: 'course', label: 'Course', hint: 'Roadmap, study plan, syndrome library', modes: ['roadmap', 'library'] },
];
const ALL: Mode[] = ['atlas', 'pathways', 'vessels', 'mri', 'lab', 'cases', 'review', 'library', 'roadmap'];
const is3D = (m: Mode) => m === 'atlas' || m === 'pathways' || m === 'lab' || m === 'vessels' || m === 'mri';
const navOf = (m: Mode) => NAV.find(n => n.modes.includes(m))!;

function readHash(): Mode { const h = location.hash.replace('#', '') as Mode; if (h === 'practice' as Mode) return 'cases'; if (h === 'course' as Mode) return 'roadmap'; return ALL.includes(h) ? h : 'pathways'; }

export interface AppApi {
  openPreset: (id: PresetId) => void;
  openPathway: (id: string) => void;
  go: (m: Mode) => void;
}

export function App() {
  const [model, setModel] = useState<Model | null>(null);
  const [progress, setProgress] = useState({ loaded: 0, total: 0, stage: 'Downloading brain meshes' });
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<Mode>(readHash());
  const [scene, setScene] = useState<NeuroScene | null>(null);
  const [lab, setLab] = useState<LabState>({ presetId: null, free: null, etiology: null, nonce: 0 });
  const [pathway, setPathway] = useState<string | null>(null);
  const [welcome, setWelcome] = useState(() => { try { return !localStorage.getItem('neuroloc.welcomed'); } catch { return true; } });
  useSyncExternalStore(subscribe, getState);
  const due = useMemo(() => dueCards(flashcards.map(f => f.id)).due.length, [mode, getState().attempts.length]);

  useEffect(() => { const f = () => setMode(readHash()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  const go = (m: Mode) => { if (location.hash !== '#' + m) location.hash = m; setMode(m); };

  useEffect(() => {
    (async () => {
      try {
        const man: BrainManifest = await (await fetch('assets/brain.json')).json();
        const res = await fetch('assets/brain.dat');
        const total = Number(res.headers.get('content-length')) || 5_110_064;
        const reader = res.body!.getReader();
        const chunks: Uint8Array[] = []; let loaded = 0;
        for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); loaded += value.length; setProgress({ loaded, total, stage: 'Downloading brain meshes' }); }
        const buf = new Uint8Array(loaded); let o = 0; for (const c of chunks) { buf.set(c, o); o += c.length; }
        setProgress(p => ({ ...p, stage: 'Building pathways, nuclei and vascular territories…' }));
        await new Promise(r => setTimeout(r, 30));
        setModel(buildModel(man, buf.buffer));
      } catch (e) { console.error((e as Error).stack); setError(String(e)); }
    })();
  }, []);

  const api: AppApi = {
    openPreset: id => { setLab({ presetId: id, free: null, etiology: null, nonce: Date.now() }); go('lab'); },
    openPathway: id => { setPathway(id); go('pathways'); },
    go,
  };

  return (
    <div className="app">
      <header className="top">
        <div className="brand" onClick={() => go('roadmap')}>
          <svg viewBox="0 0 32 32" width="26" height="26" aria-hidden><path d="M16 3c-6 0-11 4-11 10 0 3 1 5 3 7v6c0 2 2 3 4 3h8c2 0 4-1 4-3v-6c2-2 3-4 3-7 0-6-5-10-11-10z" fill="none" stroke="currentColor" strokeWidth="1.8" /><path d="M16 6v20M10 11c2 1 4 1 6 0M22 11c-2 1-4 1-6 0M9 17c3 1 5 1 7-1M23 17c-3 1-5 1-7-1" stroke="currentColor" strokeWidth="1.4" fill="none" /><circle cx="21" cy="21" r="3" fill="#ff3646" /></svg>
          <span>NeuroLoc</span>
        </div>
        <nav className="modes scroll">
          {NAV.map(n => <a key={n.id} href={`#${n.modes[0]}`} className={navOf(mode).id === n.id ? 'on' : ''} title={n.hint} onClick={e => { e.preventDefault(); go(n.modes[0]); }}>{n.label}{n.id === 'practice' && due > 0 ? <b className="badge">{due}</b> : null}</a>)}
        </nav>
        <button className="help" onClick={() => setWelcome(true)} aria-label="How to use">?</button>
      </header>
      <main className={`main ${is3D(mode) ? 'with3d' : 'no3d'}`}>
        {!model && !error && <Loading p={progress} />}
        {error && <div className="loading"><h2>Could not load the brain model</h2><p>{error}</p><p className="muted">Serve the app through a local web server (see README) rather than opening index.html directly.</p></div>}
        {model && (
          <>
            <section className="stage" style={{ display: is3D(mode) ? undefined : 'none' }}>
              {mode === 'atlas' && scene && <AtlasPanel scene={scene} api={api} />}
              {mode === 'pathways' && scene && <PathwaysPanel scene={scene} api={api} pathway={pathway} setPathway={setPathway} />}
              {mode === 'vessels' && scene && <VesselsPanel scene={scene} api={api} />}
              {mode === 'mri' && scene && <MriPanel scene={scene} />}
              {mode === 'lab' && scene && <LabPanel scene={scene} model={model} api={api} state={lab} setState={setLab} />}
              <Viewport model={model} onScene={setScene} mode={mode} />
            </section>
            {(mode === 'cases' || mode === 'review') && <SubNav items={[['cases', 'Cases'], ['review', `Flashcards${due ? ` (${due} due)` : ''}`]]} mode={mode} go={go} />}
            {(mode === 'roadmap' || mode === 'library') && <SubNav items={[['roadmap', 'Roadmap & study plan'], ['library', 'Syndrome library']]} mode={mode} go={go} />}
            {mode === 'cases' && <CasesView api={api} />}
            {mode === 'review' && <ReviewView api={api} />}
            {mode === 'library' && <LibraryView api={api} />}
            {mode === 'roadmap' && <RoadmapView api={api} />}
          </>
        )}
        {welcome && model && <Welcome onClose={() => { setWelcome(false); try { localStorage.setItem('neuroloc.welcomed', '1'); } catch { /* ignore */ } }} go={go} />}
      </main>
    </div>
  );
}

function SubNav({ items, mode, go }: { items: [Mode, string][]; mode: Mode; go: (m: Mode) => void }) {
  return <div className="subnav">{items.map(([m, l]) => <button key={m} className={mode === m ? 'on' : ''} onClick={() => go(m)}>{l}</button>)}</div>;
}

function Welcome({ onClose, go }: { onClose: () => void; go: (m: Mode) => void }) {
  const steps: [string, string, Mode][] = [
    ['Watch a pathway', 'Pick a tract (e.g. Corticospinal). Only that tract lights up inside a see-through brain, with impulses flowing from start to end. Step through its stations with Next.', 'pathways'],
    ['Cut it', 'Press ✂ Cut here at any station. The signal stops at the cut and you get the patient’s findings — each with a “why?” that traces it back to the anatomy.', 'pathways'],
    ['Vessels & MRI', 'Tap an artery to see its territory and the stroke it causes; scroll through MRI slices with every structure named.', 'vessels'],
    ['Lesion Lab', 'For any named syndrome (Weber, Wallenberg, Brown-Séquard…) or a lesion you place yourself: body map, eye movements, visual fields.', 'lab'],
    ['Practice', 'Cases localize step by step; flashcards come back on a spaced schedule. Course holds the 12-week plan and the reading list from your books.', 'cases'],
  ];
  return (
    <div className="welcome" role="dialog" aria-label="How to use NeuroLoc">
      <div className="wbox">
        <h2>How to use NeuroLoc — 30 seconds</h2>
        <ol>{steps.map(([t, d, m]) => <li key={t}><b>{t}.</b> {d} <button className="link" onClick={() => { go(m); onClose(); }}>Go →</button></li>)}</ol>
        <p className="small muted">Rotate with one finger or the mouse, pinch or scroll to zoom. Everything else is optional.</p>
        <p className="tiny-note">For education only, not for clinical decisions. Brain data: FreeSurfer fsaverage/Destrieux, Harvard–Oxford, AAL3 and ICBM 2009 MNI152; <a href="https://github.com/mohamadmoin/neuroloc/blob/main/THIRD_PARTY_NOTICES.md" target="_blank" rel="noreferrer">credits &amp; licences</a>.</p>
        <button className="primary" onClick={onClose}>Start with a pathway</button>
      </div>
    </div>
  );
}

function Loading({ p }: { p: { loaded: number; total: number; stage: string } }) {
  const pct = p.total ? Math.min(100, (p.loaded / p.total) * 100) : 0;
  return (
    <div className="loading">
      <h2>Preparing the neuraxis</h2>
      <p className="muted">{p.stage}</p>
      <div className="bar"><i style={{ width: `${pct}%` }} /></div>
      <p className="muted small">{(p.loaded / 1e6).toFixed(1)} / {(p.total / 1e6).toFixed(1)} MB · cortex (fsaverage6, Destrieux), Harvard-Oxford & AAL3 nuclei, ~300,000 tract sample points</p>
    </div>
  );
}

export function useRefState<T>(v: T) { const r = useRef(v); r.current = v; return r; }
