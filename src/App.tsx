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
import { Icon, IconName } from './design/Icon';
import { Badge, Button, IconButton, Progress } from './design/ui';
import { APP_VERSION } from './design/version';
import { applyTheme, getTheme, ThemePref } from './design/theme';
import { StyleGuide } from './ui/StyleGuide';

export type Mode = 'atlas' | 'pathways' | 'vessels' | 'mri' | 'lab' | 'cases' | 'review' | 'library' | 'roadmap' | 'design';
type Nav = 'pathways' | 'vessels' | 'mri' | 'lab' | 'practice' | 'course';
const NAV: { id: Nav; label: string; hint: string; icon: IconName; modes: Mode[] }[] = [
  { id: 'pathways', label: 'Pathways', hint: 'Watch a tract and cut it', icon: 'pathway', modes: ['pathways', 'atlas'] },
  { id: 'vessels', label: 'Vessels', hint: 'Arteries, territories and stroke patterns', icon: 'vessel', modes: ['vessels'] },
  { id: 'mri', label: 'MRI', hint: 'Scroll through slices with names', icon: 'mri', modes: ['mri'] },
  { id: 'lab', label: 'Lesion Lab', hint: 'Any lesion and its deficits', icon: 'lesion', modes: ['lab'] },
  { id: 'practice', label: 'Practice', hint: 'Cases and flashcards', icon: 'practice', modes: ['cases', 'review'] },
  { id: 'course', label: 'Course', hint: 'Roadmap, study plan, syndrome library', icon: 'course', modes: ['roadmap', 'library', 'design'] },
];
const ALL: Mode[] = ['atlas', 'pathways', 'vessels', 'mri', 'lab', 'cases', 'review', 'library', 'roadmap', 'design'];
const THEME_NEXT: Record<ThemePref, ThemePref> = { light: 'dark', dark: 'system', system: 'light' };
const THEME_ICON: Record<ThemePref, IconName> = { system: 'auto', dark: 'moon', light: 'sun' };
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
  const [theme, setTheme] = useState<ThemePref>(getTheme());
  useSyncExternalStore(subscribe, getState);
  const due = useMemo(() => dueCards(flashcards.map(f => f.id)).due.length, [mode, getState().attempts.length]);

  useEffect(() => { const f = () => setMode(readHash()); window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  const go = (m: Mode) => { if (location.hash !== '#' + m) location.hash = m; setMode(m); };

  useEffect(() => {
    (async () => {
      try {
        const man: BrainManifest = await (await fetch('assets/brain.json')).json();
        const res = await fetch('assets/brain.dat');
        // The server may compress the file in transit (GitHub Pages gzips it), and then Content-Length is the
        // compressed size while the stream delivers uncompressed bytes. Prefer the size recorded in the manifest.
        const encoded = !!res.headers.get('content-encoding');
        let total = man.bytes ?? (!encoded ? Number(res.headers.get('content-length')) : 0) ?? 0;
        const reader = res.body!.getReader();
        const chunks: Uint8Array[] = []; let loaded = 0;
        for (;;) { const { done, value } = await reader.read(); if (done) break; chunks.push(value); loaded += value.length; if (loaded > total) total = loaded; setProgress({ loaded, total, stage: 'Downloading brain meshes' }); }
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
        <a className="brand" href="#pathways" onClick={e => { e.preventDefault(); go('pathways'); }} aria-label="NeuroLoc home">
          <Logo /><span>NeuroLoc</span>
        </a>
        <nav className="modes" aria-label="Sections">
          {NAV.map(n => (
            <a key={n.id} href={`#${n.modes[0]}`} className={navOf(mode).id === n.id ? 'on' : ''} title={n.hint} aria-current={navOf(mode).id === n.id ? 'page' : undefined}
              onClick={e => { e.preventDefault(); go(n.modes[0]); }}>
              <Icon name={n.icon} size={18} /><span className="modes__label">{n.label}</span>{n.id === 'practice' && due > 0 ? <Badge>{due}</Badge> : null}
            </a>
          ))}
        </nav>
        <div className="top__actions">
          <IconButton icon={THEME_ICON[theme]} label={`Theme: ${theme === 'system' ? 'follow device' : theme} (click to change)`} onClick={() => { const t = THEME_NEXT[theme]; applyTheme(t, true); setTheme(t); }} />
          <IconButton icon="help" label="How to use NeuroLoc" onClick={() => setWelcome(true)} />
        </div>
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
            {(mode === 'cases' || mode === 'review') && <SubNav items={[['cases', 'Cases', 'case'], ['review', `Flashcards${due ? ` · ${due} due` : ''}`, 'flashcard']]} mode={mode} go={go} />}
            {(mode === 'roadmap' || mode === 'library' || mode === 'design') && <SubNav items={[['roadmap', 'Roadmap & study plan', 'roadmap'], ['library', 'Syndrome library', 'library'], ['design', 'Design system', 'palette']]} mode={mode} go={go} />}
            {mode === 'cases' && <CasesView api={api} />}
            {mode === 'review' && <ReviewView api={api} />}
            {mode === 'library' && <LibraryView api={api} />}
            {mode === 'roadmap' && <RoadmapView api={api} />}
            {mode === 'design' && <StyleGuide />}
          </>
        )}
        {welcome && model && <Welcome onClose={() => { setWelcome(false); try { localStorage.setItem('neuroloc.welcomed', '1'); } catch { /* ignore */ } }} go={go} />}
      </main>
    </div>
  );
}

function SubNav({ items, mode, go }: { items: [Mode, string, IconName][]; mode: Mode; go: (m: Mode) => void }) {
  return (
    <div className="subnav" role="tablist">
      {items.map(([m, l, ic]) => <button key={m} role="tab" aria-selected={mode === m} className={mode === m ? 'is-on' : ''} onClick={() => go(m)}><Icon name={ic} size={16} />{l}</button>)}
    </div>
  );
}

function Welcome({ onClose, go }: { onClose: () => void; go: (m: Mode) => void }) {
  const steps: [IconName, string, string, Mode][] = [
    ['pathway', 'Watch a pathway', 'Pick a tract. Only that tract lights up inside a see-through brain, with signals flowing in the direction of conduction. Step through its stations.', 'pathways'],
    ['cut', 'Cut it', 'Press Cut here at any station. The signal stops and you see the patient: body map, eyes, visual fields, and why each finding happens.', 'pathways'],
    ['vessel', 'Vessels and MRI', 'Tap an artery to see its territory and the stroke it causes. Scroll through MRI slices with every structure named.', 'vessels'],
    ['lesion', 'Lesion Lab', 'Any named syndrome (Weber, Wallenberg, Brown-Séquard…) or a lesion you place yourself.', 'lab'],
    ['practice', 'Practice and Course', 'Step-by-step cases, spaced flashcards, the 12-week plan and the reading list.', 'cases'],
  ];
  return (
    <div className="ds-scrim" role="dialog" aria-modal="true" aria-labelledby="welcome-title" onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ds-dialog welcome">
        <div className="ds-dialog__head">
          <div style={{ flex: 1 }}><div className="ds-overline">Start here · 30 seconds</div><h2 id="welcome-title">How NeuroLoc works</h2></div>
          <IconButton icon="close" label="Close" onClick={onClose} />
        </div>
        <ol className="welcome__steps">
          {steps.map(([ic, t, d, m], i) => (
            <li key={t}>
              <button type="button" onClick={() => { go(m); onClose(); }}>
                <span className="welcome__icon"><Icon name={ic} size={20} /></span>
                <span className="welcome__text"><b><span className="welcome__n">{i + 1}</span>{t}</b><span>{d}</span></span>
                <Icon name="chevron-right" size={16} className="ds-icon welcome__chev" />
              </button>
            </li>
          ))}
        </ol>
        <p className="ds-meta">Drag to rotate, pinch or scroll to zoom, tap anything to name it.</p>
        <div className="ds-actions ds-actions--split">
          <span className="ds-meta">v{APP_VERSION} · For education only, not for clinical decisions · <a href="https://github.com/mohamadmoin/neuroloc/blob/main/THIRD_PARTY_NOTICES.md" target="_blank" rel="noreferrer">Credits and licences</a></span>
          <Button variant="primary" iconRight="arrow-right" onClick={() => { go('pathways'); onClose(); }}>Start with a pathway</Button>
        </div>
      </div>
    </div>
  );
}

function Loading({ p }: { p: { loaded: number; total: number; stage: string } }) {
  const pct = p.total ? Math.min(100, (p.loaded / p.total) * 100) : 0;
  return (
    <div className="loading">
      <Logo size={40} />
      <h2>Preparing the neuraxis</h2>
      <p className="ds-lead">{p.stage}</p>
      <Progress value={pct} label="Loading" />
      <p className="ds-meta">{(p.loaded / 1e6).toFixed(1)}{p.total ? ` / ${(p.total / 1e6).toFixed(1)}` : ''} MB · cortex, deep nuclei and about 300,000 tract sample points</p>
    </div>
  );
}

/** Brand mark: a brain outline with the lesion dot. */
function Logo({ size = 26 }: { size?: number }) {
  return (
    <svg viewBox="0 0 32 32" width={size} height={size} aria-hidden className="logo">
      <rect x="1" y="1" width="30" height="30" rx="9" fill="var(--accent-soft)" />
      <path d="M13 8.5a3.5 3.5 0 0 0-3.5 3.3 3.3 3.3 0 0 0-1.5 5.7 3.3 3.3 0 0 0 3 4.6 3.3 3.3 0 0 0 5 1.2V9.6A3.5 3.5 0 0 0 13 8.5zM19 8.5a3.5 3.5 0 0 1 3.5 3.3 3.3 3.3 0 0 1 1.5 5.7 3.3 3.3 0 0 1-3 4.6 3.3 3.3 0 0 1-5 1.2" fill="none" stroke="var(--accent)" strokeWidth="1.7" strokeLinejoin="round" />
      <circle cx="21" cy="19.5" r="2.6" fill="var(--lesion)" />
    </svg>
  );
}

export function useRefState<T>(v: T) { const r = useRef(v); r.current = v; return r; }
