import { useState } from 'react';
import type { AppApi } from '../App';
import { syndromeNotes } from '../content/syndromes';
import { PRESETS } from '../model/presets';
import type { SyndromeNote } from '../content/types';
import { Src } from './bits';
import { Button } from '../design/ui';

export function LibraryView({ api }: { api: AppApi }) {
  const [q, setQ] = useState('');
  const [sel, setSel] = useState<SyndromeNote | null>(null);
  const groups = [...new Set(PRESETS.map(p => p.group))];
  const match = (n: SyndromeNote) => !q || JSON.stringify(n).toLowerCase().includes(q.toLowerCase());

  return (
    <div className="page library">
      <header className="page-head">
        <h1>Syndrome library</h1>
        <p>{syndromeNotes.length} localization syndromes with structure → deficit tables, vessels, causes, how the lesion type changes the picture, pearls and sources. Search by finding too (try “hoarseness”, “pupil”, “sacral sparing”).</p>
        <input className="search" placeholder="Search syndromes or findings…" value={q} onChange={e => setQ(e.target.value)} />
      </header>
      <div className="lib-grid">
        <nav className="lib-list">
          {groups.map(g => {
            const items = PRESETS.filter(p => p.group === g).map(p => syndromeNotes.find(n => n.preset === p.id)).filter((n): n is SyndromeNote => !!n && match(n));
            if (!items.length) return null;
            return <div key={g}><h4>{g}</h4>{items.map(n => <button key={n.preset} className={`item small ${sel?.preset === n.preset ? 'on' : ''}`} onClick={() => setSel(n)}>{n.name}</button>)}</div>;
          })}
        </nav>
        <article className="lib-detail">
          {!sel && <p className="muted">Select a syndrome.</p>}
          {sel && (
            <>
              <h2>{sel.name}</h2>
              {sel.aka && <p className="muted">Also known as: {sel.aka.join(', ')}</p>}
              <p><b>Level:</b> {sel.level}{sel.vessel ? <> · <b>Vessel:</b> {sel.vessel}</> : null}</p>
              <Button variant="primary" icon="cube" onClick={() => api.openPreset(sel.preset)}>Open in the Lesion Lab</Button>
              <h3>Structure → deficit</h3>
              <table className="stack"><thead><tr><th>Structure</th><th>Deficit</th></tr></thead><tbody>{sel.structures.map(s => <tr key={s.structure}><td>{s.structure}</td><td>{s.deficit}</td></tr>)}</tbody></table>
              <h3>Findings</h3><ul>{sel.findings.map(f => <li key={f}>{f}</li>)}</ul>
              <h3>Causes</h3><ul>{sel.causes.map(f => <li key={f}>{f}</li>)}</ul>
              {sel.etiologyNotes && <><h3>Lesion type matters</h3><ul>{sel.etiologyNotes.map(f => <li key={f}>{f}</li>)}</ul></>}
              <h3>Pearls</h3><ul>{sel.pearls.map(f => <li key={f}>{f}</li>)}</ul>
              {sel.mnemonic && <p className="mnemonic">{sel.mnemonic}</p>}
              <Src refs={sel.sources} />
            </>
          )}
        </article>
      </div>
    </div>
  );
}
