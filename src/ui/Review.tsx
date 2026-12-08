import { useMemo, useState } from 'react';
import type { AppApi } from '../App';
import { flashcards } from '../content/flashcards';
import { curriculum } from '../content/curriculum';
import type { Flashcard, ModuleId } from '../content/types';
import { schedule, dueCards, intervalLabel, Rating, getState, isMastered } from '../learning/store';
import { Confidence, Src } from './bits';
import { Button } from '../design/ui';

export function ReviewView({ api }: { api: AppApi }) {
  const [mod, setMod] = useState<ModuleId | 'all'>('all');
  const [newLimit, setNewLimit] = useState(10);
  const [session, setSession] = useState<Flashcard[] | null>(null);
  const [i, setI] = useState(0);
  const [shown, setShown] = useState(false);
  const [typed, setTyped] = useState('');
  const [conf, setConf] = useState(3);
  const [stats, setStats] = useState({ again: 0, good: 0 });

  const deck = flashcards.filter(f => mod === 'all' || f.module === mod);
  const { due, fresh } = useMemo(() => dueCards(deck.map(d => d.id)), [mod, session]);
  const mastered = deck.filter(d => isMastered(d.id)).length;

  const start = () => {
    const byId = new Map(deck.map(d => [d.id, d]));
    // fresh cards follow the curriculum order (prerequisites first)
    const order = curriculum.map(m => m.id);
    const fr = fresh.map(id => byId.get(id)!).sort((a, b) => order.indexOf(a.module) - order.indexOf(b.module)).slice(0, newLimit);
    const q = [...due.map(id => byId.get(id)!), ...fr];
    setSession(q); setI(0); setShown(false); setTyped(''); setStats({ again: 0, good: 0 });
  };

  if (session && i < session.length) {
    const c = session[i];
    const rate = (r: Rating) => {
      schedule(c.id, r, conf, c.module);
      const again = r === 1;
      setStats(s => ({ again: s.again + (again ? 1 : 0), good: s.good + (again ? 0 : 1) }));
      // failed cards come back at the end of this session
      if (again) setSession([...session, c]);
      setI(i + 1); setShown(false); setTyped(''); setConf(3);
    };
    return (
      <div className="page review">
        <div className="row between"><Button variant="ghost" size="sm" icon="close" className="back" onClick={() => setSession(null)}>End session</Button><span className="muted small">{i + 1} / {session.length} · {curriculum.find(m => m.id === c.module)?.title}</span></div>
        <div className="flash">
          <p className="front">{c.front}</p>
          {!shown && (
            <>
              <textarea placeholder="Answer from memory first (typing or even saying it aloud strengthens retrieval)…" value={typed} onChange={e => setTyped(e.target.value)} rows={3} />
              <Confidence value={conf} onChange={setConf} />
              <button className="primary" onClick={() => setShown(true)}>Show answer</button>
            </>
          )}
          {shown && (
            <>
              {typed && <p className="yours small"><span className="muted">You wrote:</span> {typed}</p>}
              <p className="back-txt">{c.back}</p>
              {c.why && <p className="why">{c.why}</p>}
              <div className="row gap wrap">
                {c.preset && <Button size="sm" icon="cube" onClick={() => api.openPreset(c.preset!)}>See it in 3D</Button>}
                {c.pathway && <Button size="sm" icon="pathway" onClick={() => api.openPathway(c.pathway!)}>Follow the pathway</Button>}
              </div>
              <Src refs={[c.source]} />
              <div className="rate">
                {([1, 2, 3, 4] as Rating[]).map(r => <button key={r} className={`r${r}`} onClick={() => rate(r)}><b>{['', 'Again', 'Hard', 'Good', 'Easy'][r]}</b><span>{intervalLabel(r, c.id)}</span></button>)}
              </div>
            </>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="page">
      <header className="page-head">
        <h1>Review</h1>
        <p>Retrieval practice with spacing: cards return just before you would forget them. Answer from memory before revealing, rate honestly, and rate your confidence — confident errors are brought back within minutes.</p>
      </header>
      {session && <div className="card good">Session done: {stats.good} recalled, {stats.again} relearned. Come back tomorrow — spacing beats cramming.</div>}
      <div className="row gap wrap">
        <select value={mod} onChange={e => setMod(e.target.value as ModuleId | 'all')}><option value="all">All modules ({flashcards.length} cards)</option>{curriculum.map(m => <option key={m.id} value={m.id}>{m.title} ({flashcards.filter(f => f.module === m.id).length})</option>)}</select>
        <label className="small">New cards per session <input type="number" min={0} max={60} value={newLimit} onChange={e => setNewLimit(+e.target.value)} style={{ width: 64 }} /></label>
      </div>
      <div className="kpis">
        <div><b>{due.length}</b><span>due now</span></div>
        <div><b>{fresh.length}</b><span>not yet seen</span></div>
        <div><b>{mastered}</b><span>mastered (stability ≥ 3 weeks)</span></div>
        <div><b>{getState().attempts.filter(a => a.kind === 'card').length}</b><span>reviews done</span></div>
      </div>
      <button className="primary big" disabled={!due.length && !fresh.length} onClick={start}>Start review ({due.length} due + {Math.min(newLimit, fresh.length)} new)</button>
    </div>
  );
}
