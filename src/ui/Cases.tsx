import { useMemo, useState } from 'react';
import type { AppApi } from '../App';
import { cases } from '../content/cases';
import { curriculum } from '../content/curriculum';
import type { ClinicalCase, ModuleId } from '../content/types';
import { Confidence, Src, shuffle } from './bits';
import { recordCase, getState } from '../learning/store';
import { Button } from '../design/ui';

export function CasesView({ api }: { api: AppApi }) {
  const [mod, setMod] = useState<ModuleId | 'all'>('all');
  const [diff, setDiff] = useState<0 | 1 | 2 | 3>(0);
  const [mixed, setMixed] = useState(false);
  const [active, setActive] = useState<ClinicalCase | null>(null);
  const [queue, setQueue] = useState<ClinicalCase[]>([]);
  const list = cases.filter(c => (mod === 'all' || c.module === mod) && (!diff || c.difficulty === diff));
  const done = getState().cases;

  const startMixed = () => {
    // interleave: unseen first, then weakest, across modules
    const pool = shuffle(cases.filter(c => c.difficulty >= 2), Math.random());
    pool.sort((a, b) => (done[a.id]?.slice(-1)[0]?.score ?? -1) - (done[b.id]?.slice(-1)[0]?.score ?? -1));
    const q = pool.slice(0, 8);
    setQueue(q.slice(1)); setActive(q[0]); setMixed(true);
  };

  if (active) return <CaseRunner key={active.id} c={active} api={api} onExit={() => { setActive(null); setQueue([]); }} next={queue.length ? () => { setActive(queue[0]); setQueue(queue.slice(1)); } : undefined} mixed={mixed} remaining={queue.length} />;

  return (
    <div className="page">
      <header className="page-head">
        <h1>Clinical cases</h1>
        <p>Localize like on the wards: system → level → side → exact site → vessel or cause. Rate your confidence before each answer — calibration is tracked. Level 1 cases are worked examples; level 3 cases give no scaffolding.</p>
        <div className="row gap wrap">
          <Button variant="primary" icon="play" onClick={startMixed}>Start a mixed set of 8</Button>
          <select value={mod} onChange={e => setMod(e.target.value as ModuleId | 'all')}><option value="all">All modules</option>{curriculum.map(m => <option key={m.id} value={m.id}>{m.title}</option>)}</select>
          <div className="seg small">{([0, 1, 2, 3] as const).map(d => <button key={d} className={diff === d ? 'on' : ''} onClick={() => setDiff(d)}>{d === 0 ? 'Any level' : d === 1 ? 'Worked' : d === 2 ? 'Guided' : 'Independent'}</button>)}</div>
        </div>
      </header>
      <div className="cards">
        {list.map(c => {
          const last = done[c.id]?.slice(-1)[0];
          return (
            <button key={c.id} className="case-card" onClick={() => { setMixed(false); setActive(c); }}>
              <span className={`lvl l${c.difficulty}`}>{['', 'Worked example', 'Guided', 'Independent'][c.difficulty]}</span>
              <b>{c.title}</b>
              <span className="muted small">{curriculum.find(m => m.id === c.module)?.title}</span>
              {last && <span className={`small ${last.score >= 0.75 ? 'ok' : 'warnc'}`}>Last: {Math.round(last.score * 100)}%</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function CaseRunner({ c, api, onExit, next, mixed, remaining }: { c: ClinicalCase; api: AppApi; onExit: () => void; next?: () => void; mixed: boolean; remaining: number }) {
  const [step, setStep] = useState(0);
  const [choice, setChoice] = useState<number | null>(null);
  const [conf, setConf] = useState(3);
  const [log, setLog] = useState<{ correct: boolean; confidence: number }[]>([]);
  const [shown, setShown] = useState(c.difficulty === 1 ? 2 : c.difficulty === 2 ? 1 : 0); // how much of the exam to reveal by default (fading)
  const opts = useMemo(() => c.steps.map((s, i) => shuffle(s.options.map((o, k) => ({ ...o, k })), (c.id.length * 7 + i) / 53)), [c]);
  const finished = step >= c.steps.length;
  const S = c.steps[step];

  const answer = (k: number) => {
    if (choice !== null) return;
    setChoice(k);
    const correct = !!S.options[k].correct;
    const l = [...log, { correct, confidence: conf }];
    setLog(l);
    if (step === c.steps.length - 1) recordCase(c.id, c.module, l.filter(x => x.correct).length / c.steps.length, c.steps.length, l);
  };

  return (
    <div className="page case">
      <div className="row between wrap">
        <Button variant="ghost" size="sm" icon="chevron-left" className="back" onClick={onExit}>All cases</Button>
        {mixed && <span className="muted small">Mixed set · {remaining} remaining after this one · module hidden on purpose</span>}
      </div>
      <h1>{c.title}</h1>
      {!mixed && <p className="muted small">{curriculum.find(m => m.id === c.module)?.title} · {['', 'Worked example', 'Guided', 'Independent'][c.difficulty]}</p>}
      <div className="case-grid">
        <section className="vignette">
          <h3>History</h3><p>{c.vignette}</p>
          <h3>Examination</h3>
          <ul>{c.exam.map(e => <li key={e}>{e}</li>)}</ul>
          {c.difficulty === 1 && !finished && <p className="hint-box small">Worked example: read each option’s feedback — even the wrong ones teach a distinction. {shown > 0 ? '' : ''}</p>}
        </section>
        <section className="steps">
          {c.steps.slice(0, step).map((s, i) => <div key={i} className="done-step small"><b>{i + 1}. {s.prompt}</b> → {s.options.find(o => o.correct)?.text} {log[i]?.correct ? '✓' : '✗'}</div>)}
          {!finished && S && (
            <div className="card">
              <b>Step {step + 1} of {c.steps.length}: {S.prompt}</b>
              {choice === null && <Confidence value={conf} onChange={setConf} />}
              <div className="opts">
                {opts[step].map(o => {
                  const st = choice === null ? '' : o.correct ? 'right' : choice === o.k ? 'wrong' : 'dim';
                  return (
                    <div key={o.k} className={`opt ${st}`}>
                      <button onClick={() => answer(o.k)} disabled={choice !== null}>{o.text}</button>
                      {choice !== null && (o.correct || choice === o.k || c.difficulty === 1) && <p className="small">{o.feedback}</p>}
                    </div>
                  );
                })}
              </div>
              {choice !== null && (
                <div className="row gap">
                  {!S.options[choice].correct && conf >= 4 && <span className="small warnc">Confident but wrong — note why; this card of knowledge will stick (hypercorrection).</span>}
                  <button className="primary" onClick={() => { setStep(step + 1); setChoice(null); setConf(3); }}>{step === c.steps.length - 1 ? 'See the full explanation' : 'Next step'}</button>
                </div>
              )}
            </div>
          )}
          {finished && (
            <div className="card">
              <h3>Answer: {c.answer.site}</h3>
              <p className="small muted">Level: {c.answer.level} · side: {c.answer.side}{c.answer.vessel ? ` · vessel: ${c.answer.vessel}` : ''}{c.answer.etiology ? ` · ${c.answer.etiology}` : ''}</p>
              <p>Score: {log.filter(l => l.correct).length}/{c.steps.length}</p>
              {c.answer.preset && <Button variant="secondary" icon="cube" onClick={() => api.openPreset(c.answer.preset!)}>Show this lesion in 3D</Button>}
              <h4>Finding → structure</h4>
              <table className="stack"><thead><tr><th>Finding</th><th>Structure</th><th>Why</th></tr></thead><tbody>{c.findingMap.map(f => <tr key={f.finding}><td>{f.finding}</td><td>{f.structure}</td><td>{f.why}</td></tr>)}</tbody></table>
              <h4>Explanation</h4><p>{c.explanation}</p>
              {c.differential && <><h4>Differential</h4><ul>{c.differential.map(d => <li key={d}>{d}</li>)}</ul></>}
              {c.pearls && <><h4>Pearls</h4><ul>{c.pearls.map(d => <li key={d}>{d}</li>)}</ul></>}
              <Src refs={c.source} />
              <div className="row gap">{next ? <Button variant="primary" iconRight="arrow-right" onClick={next}>Next case</Button> : <Button icon="chevron-left" onClick={onExit}>Back to cases</Button>}</div>
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
