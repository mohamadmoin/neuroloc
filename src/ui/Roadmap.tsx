import { useState } from 'react';
import type { AppApi } from '../App';
import { curriculum, studyPlan, roadmapIntro } from '../content/curriculum';
import { learningPrinciples } from '../content/learningScience';
import { flashcards } from '../content/flashcards';
import { cases } from '../content/cases';
import { PATHWAY_TOURS } from '../content/pathways';
import { presetById } from '../model/presets';
import type { CurriculumModule } from '../content/types';
import { calibration, moduleStats, isMastered, getState, dueCards, setDominant, exportState, importState, resetAll } from '../learning/store';
import { Src } from './bits';
import { Button } from '../design/ui';

export function RoadmapView({ api }: { api: AppApi }) {
  const [tab, setTab] = useState<'path' | 'plan' | 'progress' | 'science'>('path');
  const [mod, setMod] = useState<CurriculumModule | null>(null);
  if (mod) return <ModuleView m={mod} api={api} onBack={() => setMod(null)} />;
  return (
    <div className="page roadmap">
      <header className="page-head hero">
        <div>
          <h1>Localize any lesion — from the muscle to the cortex</h1>
          <p>{roadmapIntro}</p>
          <div className="row gap wrap">
            <Button variant="primary" icon="lesion" onClick={() => api.go('lab')}>Open the Lesion Lab</Button>
            <Button icon="flashcard" onClick={() => api.go('review')}>Today’s review ({dueCards(flashcards.map(f => f.id)).due.length} due)</Button>
            <Button icon="case" onClick={() => api.go('cases')}>Try a case</Button>
          </div>
        </div>
        <Axis />
      </header>
      <div className="tabs scroll">
        {(['path', 'plan', 'progress', 'science'] as const).map(t => <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>{{ path: 'Learning path', plan: '12-week plan', progress: 'My progress', science: 'How to study (the science)' }[t]}</button>)}
      </div>
      {tab === 'path' && (
        <ol className="path">
          {curriculum.map((m, i) => {
            const cards = flashcards.filter(f => f.module === m.id);
            const mast = cards.filter(c => isMastered(c.id)).length;
            const seen = cards.filter(c => getState().cards[c.id]).length;
            const pct = cards.length ? seen / cards.length : 0;
            return (
              <li key={m.id}>
                <button className="mod" onClick={() => setMod(m)}>
                  <span className="num">{i}</span>
                  <span className="body"><b>{m.title}</b><span className="small">{m.summary}</span>
                    <span className="meter"><i style={{ width: `${pct * 100}%` }} /></span>
                    <span className="small muted">{seen}/{cards.length} cards started · {mast} mastered · {cases.filter(c => c.module === m.id).length} cases · ~{m.hours} h{m.prerequisites.length ? ` · after: ${m.prerequisites.map(p => curriculum.findIndex(x => x.id === p)).join(', ')}` : ''}</span>
                  </span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
      {tab === 'plan' && (
        <div className="plan">
          {studyPlan.map(w => (
            <div key={w.week} className="week">
              <h3>Week {w.week}: {w.focus}</h3>
              <p className="small muted">{w.modules.map(id => curriculum.find(m => m.id === id)?.title).join(' · ')}</p>
              <ul>{w.tasks.map(t => <li key={t}>{t}</li>)}</ul>
            </div>
          ))}
        </div>
      )}
      {tab === 'progress' && <Progress />}
      {tab === 'science' && (
        <div className="science">
          {learningPrinciples.map(p => (
            <div key={p.id} className="card">
              <h3>{p.name}</h3>
              <p>{p.evidence}</p>
              <p><b>In NeuroLoc:</b> {p.inApp}</p>
              <p><b>What you do:</b> {p.howToUse}</p>
              <Src refs={p.citations} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** The neuraxis as a ladder: the levels of localization */
function Axis() {
  const levels = ['Cortex', 'Subcortical white matter', 'Basal ganglia / thalamus', 'Brainstem', 'Cerebellum', 'Spinal cord', 'Anterior horn', 'Root', 'Plexus', 'Peripheral nerve', 'Neuromuscular junction', 'Muscle'];
  return (
    <svg viewBox="0 0 260 300" className="axis" role="img" aria-label="Levels of the neuraxis">
      <defs><linearGradient id="ax" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor="#ff8a65" /><stop offset="0.5" stopColor="#b48cff" /><stop offset="1" stopColor="#33d0ff" /></linearGradient></defs>
      <rect x={18} y={10} width={6} height={280} rx={3} fill="url(#ax)" />
      {levels.map((l, i) => <g key={l}><circle cx={21} cy={16 + i * 24.5} r={5} fill="var(--bg)" stroke="url(#ax)" strokeWidth={2} /><text x={36} y={20 + i * 24.5} className="axis-t">{l}</text></g>)}
      <text x={170} y={30} className="axis-n">UMN</text><text x={170} y={210} className="axis-n">LMN</text>
      <path d="M160,22 v150" className="axis-br" /><path d="M160,180 v110" className="axis-br l" />
    </svg>
  );
}

function Progress() {
  const cal = calibration();
  const mods = curriculum.map(m => ({ m, s: moduleStats(m.id) })).filter(x => x.s.attempts > 0).sort((a, b) => (a.s.accuracy ?? 1) - (b.s.accuracy ?? 1));
  const [txt, setTxt] = useState('');
  const dom = getState().settings.dominant;
  return (
    <div className="progress">
      <div className="card">
        <h3>Calibration: are you as accurate as you feel?</h3>
        <p className="small muted">Each bar = accuracy at that confidence level (dashed line = perfect calibration). Overconfidence shows as bars below the line on the right.</p>
        <div className="calib">
          {cal.map(b => (
            <div key={b.confidence} className="cbar">
              <div className="cfill"><i style={{ height: `${b.n ? (b.correct / b.n) * 100 : 0}%` }} /><span className="ideal" style={{ bottom: `${(b.confidence - 0.5) * 20}%` }} /></div>
              <span className="small">{['Guess', 'Unsure', 'Fair', 'Confident', 'Certain'][b.confidence - 1]}</span>
              <span className="small muted">{b.n ? `${Math.round((b.correct / b.n) * 100)}% of ${b.n}` : '—'}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="card">
        <h3>Weakest modules first</h3>
        {!mods.length && <p className="muted">No answers yet — do a review session or a case.</p>}
        <table className="stack"><thead><tr><th>Module</th><th>Recent accuracy</th><th>Confident errors</th><th>Attempts</th></tr></thead>
          <tbody>{mods.map(({ m, s }) => <tr key={m.id}><td>{m.title}</td><td>{s.accuracy === null ? '—' : `${Math.round(s.accuracy * 100)}%`}</td><td>{s.overconfident}</td><td>{s.attempts}</td></tr>)}</tbody></table>
      </div>
      <div className="card">
        <h3>Settings & backup</h3>
        <label className="small">Language-dominant hemisphere for the lesion engine:&nbsp;
          <select value={dom} onChange={e => setDominant(e.target.value as 'L' | 'R')}><option value="L">Left (typical)</option><option value="R">Right</option></select></label>
        <p className="small muted">Progress is stored in this browser only. Copy it to move to another device.</p>
        <div className="row gap wrap">
          <button onClick={async () => { try { await navigator.clipboard.writeText(exportState()); setTxt('Copied to clipboard.'); } catch { setTxt(exportState()); } }}>Copy progress</button>
          <button onClick={() => { const ok = importState(txt); setTxt(ok ? 'Imported.' : 'Paste exported progress into the box first.'); }}>Import from box</button>
          <button onClick={() => { if (txt === 'RESET') { resetAll(); setTxt('Progress reset.'); } else setTxt('Type RESET in the box, then press again to erase all progress.'); }}>Reset…</button>
        </div>
        <textarea rows={3} value={txt} onChange={e => setTxt(e.target.value)} placeholder="Paste progress here to import" />
      </div>
    </div>
  );
}

function ModuleView({ m, api, onBack }: { m: CurriculumModule; api: AppApi; onBack: () => void }) {
  return (
    <div className="page module">
      <Button variant="ghost" size="sm" icon="chevron-left" className="back" onClick={onBack}>Roadmap</Button>
      <h1>{m.title}</h1>
      <p className="lead">{m.summary}</p>
      <div className="mod-grid">
        <section>
          <h3>Objectives — by the end you can…</h3><ul>{m.objectives.map(o => <li key={o}>{o}</li>)}</ul>
          <h3>Key concepts</h3>
          <dl className="concepts">{m.keyConcepts.map(k => <div key={k.term}><dt>{k.term}</dt><dd>{k.explanation}{k.source && <Src refs={[k.source]} />}</dd></div>)}</dl>
          <h3>Pearls</h3><ul>{m.pearls.map(o => <li key={o}>{o}</li>)}</ul>
          <h3>Pitfalls</h3><ul>{m.pitfalls.map(o => <li key={o}>{o}</li>)}</ul>
          <p className="card"><b>Mastery check:</b> {m.masteryCriteria}</p>
        </section>
        <aside>
          <h3>Explore in 3D</h3>
          <div className="chips">{m.explore.pathways.map(p => <button key={p} className="chip" onClick={() => api.openPathway(p)}>{PATHWAY_TOURS.find(t => t.id === p)?.title ?? p}</button>)}</div>
          <div className="chips">{m.explore.presets.map(p => <button key={p} className="chip" onClick={() => api.openPreset(p)}>{presetById(p)?.title ?? p}</button>)}</div>
          <h3>Practice</h3>
          <div className="row gap wrap"><button onClick={() => api.go('review')}>Review cards</button><button onClick={() => api.go('cases')}>Cases</button></div>
          <h3>Readings (your books)</h3>
          <ul className="readings">{m.readings.map((r, i) => <li key={i}><b>{{ Merritt14: "Merritt's 14e", Harrison21: "Harrison's 21e", UpToDate: 'UpToDate', Blumenfeld3: 'Blumenfeld 3e', Snell7: 'Snell 7e', Paper: 'Paper', Web: 'Web' }[r.source.book]}</b> — {r.source.where}{r.minutes ? <span className="muted"> · {r.minutes} min</span> : null}{r.why && <div className="small muted">{r.why}</div>}</li>)}</ul>
        </aside>
      </div>
    </div>
  );
}
