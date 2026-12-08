import { useMemo, useState } from 'react';
import type { V3 } from '../model/vec';
import type { NeuroScene } from '../three/Scene';
import type { Model } from '../model/world';
import type { AppApi } from '../App';
import type { Preset } from '../model/presets';
import { PRESETS, presetById } from '../model/presets';
import { synthesize, ClinicalPicture, Finding, Category } from '../model/findings';
import type { PnsResult } from '../model/pns';
import type { Lesion } from '../model/engine';
import { syndromeNotes } from '../content/syndromes';
import { ETIOLOGY } from '../content/etiology';
import { curriculum } from '../content/curriculum';
import { BodyMap } from './BodyMap';
import { PatientCard } from './PatientCard';
import { MriView } from './MriView';
import { EyeGrid } from './EyeGrid';
import { VisualFields } from './VisualFields';
import { Confidence, Src, shuffle } from './bits';
import { recordPrediction, getState } from '../learning/store';
import { Button, Callout, Card, Chip, EmptyState, PanelHeader, Switch, Tabs, Tag } from '../design/ui';
import type { PresetId, ModuleId, Etiology } from '../content/types';

const CAT_ORDER: Category[] = ['motor', 'sensory', 'cranial', 'eye', 'visual', 'cerebellar', 'movement', 'cognitive', 'autonomic', 'other'];
const CAT_LABEL: Record<Category, string> = { motor: 'Motor', sensory: 'Sensory', cranial: 'Cranial nerves', eye: 'Eye movements & pupils', visual: 'Vision', cerebellar: 'Coordination', movement: 'Movement disorder', cognitive: 'Higher function', autonomic: 'Autonomic', other: 'Other' };
type Tab = 'findings' | 'mri' | 'body' | 'eyes' | 'fields' | 'notes' | 'etiology' | 'compare';

function moduleOfPreset(p: Preset | null): ModuleId {
  if (!p) return 'm13-integration';
  const g = p.group;
  return g === 'Midbrain' || g === 'Pons' || g === 'Medulla' ? 'm5-brainstem' : g === 'Spinal cord' ? 'm4-spinal-cord' : g === 'Cerebellum' ? 'm8-cerebellum' : g === 'Deep / thalamus / basal ganglia' ? 'm9-basal-ganglia-thalamus'
    : g === 'Cranial nerves & neuro-ophthalmology' ? (/optic|chiasm|tract|meyer|radiation|occipital|junction/.test(p.id) ? 'm7-neuro-ophth' : 'm6-cranial-nerves') : g === 'Roots, plexus & nerves' ? (p.id.startsWith('root') ? 'm3-roots' : 'm2-nerve-plexus')
    : g === 'Neuromuscular & diffuse' ? 'm1-muscle-nmj' : /mca|aca|pca|acha/.test(p.id) ? 'm11-vascular' : 'm10-cortex';
}

/** irritative (seizure) reinterpretation of a cortical lesion */
function irritative(pic: ClinicalPicture): string[] {
  const out: string[] = [];
  for (const f of pic.findings) {
    if (f.id.startsWith('umn-') || /focal UMN/.test(f.text)) out.push(`Focal motor seizure: clonic jerking of the ${f.side === 'R' ? 'right' : 'left'} ${/C8|T1|hand/.test(f.text) ? 'hand' : 'side'}, which may "march" along the homunculus (Jacksonian march: hand → arm → face), possibly followed by transient Todd paralysis`);
    if (f.id.startsWith('fef-')) out.push('Versive seizure: eyes and head turn AWAY from the irritative focus (opposite to a destructive lesion)');
    if (f.category === 'sensory') out.push(`Focal sensory seizure: tingling/numbness spreading over the ${f.side === 'R' ? 'right' : 'left'} body`);
    if (f.category === 'visual') out.push('Elementary visual hallucinations (flashes, colored shapes) in the contralateral field');
  }
  if (!out.length) out.push('Irritative lesion: positive phenomena (seizure semiology) reflect the function of the cortex involved.');
  return [...new Set(out)];
}

export function Results({ scene, model, preset, picture, pns, lesion, api, free }: { scene: NeuroScene; model: Model; preset: Preset | null; picture: ClinicalPicture | null; pns: PnsResult | null; lesion: Lesion | null; api: AppApi; free: boolean }) {
  const [tab, setTab] = useState<Tab>('findings');
  const [predict, setPredict] = useState<boolean>(false);
  const [revealed, setRevealed] = useState(false);
  const [sel, setSel] = useState<Set<string>>(new Set());
  const [conf, setConf] = useState(3);
  const [score, setScore] = useState<{ p: number; r: number } | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [cmp, setCmp] = useState<PresetId | ''>('');
  const note = preset ? syndromeNotes.find(n => n.preset === preset.id) : undefined;
  const etio: Etiology = (lesion?.etiology ?? preset?.etiology ?? 'ischemic') as Etiology;

  const truth = useMemo(() => (picture?.findings ?? []).filter(f => !f.minor), [picture]);
  const candidates = useMemo(() => {
    if (!preset || !picture) return [] as { text: string; real: boolean }[];
    const others = PRESETS.filter(p => p.group === preset.group && p.id !== preset.id && p.lesion).slice(0, 12);
    const pool: string[] = [];
    for (const o of shuffle(others, preset.id.length / 30).slice(0, 4)) {
      const pc = synthesize(model.engine.evaluate(o.lesion!), model.visualGrid);
      for (const f of pc.findings) if (!f.minor && !truth.some(t => t.text === f.text)) pool.push(f.text);
    }
    const distract = shuffle([...new Set(pool)], 0.37).slice(0, Math.max(4, Math.min(8, truth.length)));
    return shuffle([...truth.map(t => ({ text: t.text, real: true })), ...distract.map(text => ({ text, real: false }))], 0.61);
  }, [preset, picture]);

  const showResults = !predict || revealed || !preset?.lesion;
  const reveal = () => {
    const real = new Set(truth.map(t => t.text));
    const chosen = [...sel];
    const tp = chosen.filter(c => real.has(c)).length;
    const p = chosen.length ? tp / chosen.length : 0, r = real.size ? tp / real.size : 1;
    setScore({ p, r }); setRevealed(true);
    if (preset) recordPrediction(preset.id, moduleOfPreset(preset), p, r, conf);
  };

  const hl = (f: Finding | null) => scene.highlight(f ? f.els : []);

  if (!preset && !lesion) return (
    <aside className="panel right"><EmptyState icon="lesion" title="Choose a syndrome or place a lesion">Pick a named syndrome on the left, or click the model to drop your own lesion. The patient appears here: body map, eyes, visual fields, and why each finding happens. Turn on <b>Predict first</b> to test yourself before the answer appears.</EmptyState></aside>
  );

  return (
    <aside className="panel right">
      <div className="res-head">
        <PanelHeader eyebrow={preset?.group ?? 'Custom lesion'} title={preset?.title ?? 'Custom lesion'} subtitle={preset?.where} />
        <div className="row gap wrap">
          <Tag tone="accent">{ETIOLOGY[etio].label}</Tag>
          {lesion?.irritative && <Tag tone="warning" icon="bolt">Irritative focus</Tag>}
          <span style={{ flex: 1 }} />
          {preset?.lesion && <Switch checked={predict} onChange={v => { setPredict(v); setRevealed(false); setScore(null); setSel(new Set()); }} label="Predict first" hint="Guess the findings before they are revealed" />}
        </div>
      </div>

      {preset?.lesion && predict && !revealed && (
        <div className="card predict">
          <div className="ds-overline">Predict first</div>
          <b>Which findings will this lesion produce?</b>
          <p className="ds-meta">Select every finding you expect. Think of each structure the lesion crosses and which side of its crossing it is on.</p>
          <div className="cands">
            {candidates.map(c => <label key={c.text} className={sel.has(c.text) ? 'on' : ''}><input type="checkbox" checked={sel.has(c.text)} onChange={() => { const n = new Set(sel); n.has(c.text) ? n.delete(c.text) : n.add(c.text); setSel(n); }} />{c.text}</label>)}
          </div>
          <Confidence value={conf} onChange={setConf} />
          <Button variant="primary" icon="eye" onClick={reveal}>Reveal and compare</Button>
        </div>
      )}
      {score && (
        <div className={`card score ${score.r >= 0.7 && score.p >= 0.6 ? 'good' : 'bad'}`}>
          <b>You found {Math.round(score.r * 100)}% of the real findings, with {Math.round(score.p * 100)}% precision.</b>
          {conf >= 4 && (score.r < 0.7 || score.p < 0.6) ? <p className="ds-meta">High confidence but wrong: exactly the misconceptions worth fixing. Read the "why" of each finding.</p> : null}
          <div className="cands review">{candidates.map(c => <span key={c.text} className={c.real ? (sel.has(c.text) ? 'tp' : 'fn') : sel.has(c.text) ? 'fp' : 'tn'}>{c.text}</span>)}</div>
        </div>
      )}

      {showResults && (
        <>
          <Tabs label="Result views" value={tab} onChange={setTab} items={[
            { value: 'findings', label: 'Patient', icon: 'motor' }, { value: 'mri', label: 'MRI', icon: 'mri' }, { value: 'notes', label: 'Notes', icon: 'library' },
            { value: 'etiology', label: 'Lesion type', icon: 'clock' }, { value: 'compare', label: 'Compare', icon: 'sliders' }]} />

          {tab === 'findings' && (
            <div className="findings">
              {lesion?.irritative && picture && <Callout tone="warning" title="Irritative (positive) phenomena"><ul>{irritative(picture).map(t => <li key={t}>{t}</li>)}</ul><p className="ds-meta">If the same area were destroyed, the deficits below would result.</p></Callout>}
              {preset?.pattern && <Card icon="motor" title={preset.pattern.title}><ul>{preset.pattern.findings.map(f => <li key={f}>{f}</li>)}</ul><p className="ds-meta">Diffuse neuromuscular patterns are recognised by distribution (proximal or distal, ocular or bulbar), reflexes and sensation, not by a single site.</p></Card>}
              {pns && <PnsResultView r={pns} />}
              {picture && <PatientCard pic={picture} onHover={f => hl(f)} />}
              {picture && picture.findings.length > 0 && <details className="rule"><summary>All findings as a grouped list</summary>{CAT_ORDER.map(cat => {
                const fs = picture.findings.filter(f => f.category === cat);
                if (!fs.length) return null;
                return (
                  <div key={cat} className="fgroup">
                    <h4>{CAT_LABEL[cat]}</h4>
                    {fs.map(f => (
                      <div key={f.id} className={`finding ${f.minor ? 'minor' : ''} ${open === f.id ? 'open' : ''}`} onMouseEnter={() => hl(f)} onMouseLeave={() => hl(null)}>
                        <button onClick={() => setOpen(open === f.id ? null : f.id)}><span>{f.text}</span><em>why?</em></button>
                        {open === f.id && <p className="why">{f.why}</p>}
                      </div>
                    ))}
                  </div>
                );
              })}
              </details>}
              {picture && !picture.findings.length && !pns && <EmptyState icon="info" title="No deficit">This lesion does not interrupt any modelled structure. Try a larger radius or a different site; silent lesions are common in non-eloquent regions.</EmptyState>}
            </div>
          )}
          {tab === 'mri' && <MriView key={preset?.id ?? 'custom'} scene={scene} lesion={lesion} compact initialAxis="z" focus={preset?.focus ?? (lesion?.parts.find(p => p.shape === 'sphere') as { center?: V3 } | undefined)?.center} />}
          {tab === 'body' && picture && <BodyMap map={picture.body} />}
          {tab === 'eyes' && picture && <EyeGrid st={picture.eye} />}
          {tab === 'fields' && picture && <VisualFields v={picture.visual} />}
          {tab === 'notes' && (note ? (
            <div className="note">
              <h3>{note.name}</h3>
              {note.aka && <p className="muted small">Also: {note.aka.join(', ')}</p>}
              {note.vessel && <p><b>Vessel:</b> {note.vessel}</p>}
              <h4>Structure → deficit</h4>
              <table className="stack"><thead><tr><th>Structure</th><th>Deficit</th></tr></thead><tbody>{note.structures.map(s => <tr key={s.structure}><td>{s.structure}</td><td>{s.deficit}</td></tr>)}</tbody></table>
              <h4>Classic findings</h4><ul>{note.findings.map(f => <li key={f}>{f}</li>)}</ul>
              <h4>Causes</h4><p>{note.causes.join(' · ')}</p>
              {note.etiologyNotes && <><h4>How the lesion type changes the picture</h4><ul>{note.etiologyNotes.map(f => <li key={f}>{f}</li>)}</ul></>}
              <h4>Pearls</h4><ul>{note.pearls.map(f => <li key={f}>{f}</li>)}</ul>
              {note.mnemonic && <p className="mnemonic">{note.mnemonic}</p>}
              <Src refs={note.sources} />
            </div>
          ) : <EmptyState icon="library" title="No reference note">Custom lesions have no syndrome note. Compare the computed picture with the nearest named syndrome in the Library.</EmptyState>)}
          {tab === 'etiology' && <EtiologyLens etio={etio} />}
          {tab === 'compare' && <Compare model={model} a={preset} aPic={picture} cmp={cmp} setCmp={setCmp} api={api} />}
        </>
      )}
      {showResults && preset && <p className="foot">Course module: {curriculum.find(m => m.id === moduleOfPreset(preset))?.title}. The model is schematic; anatomy and lesions vary, so always correlate with imaging.</p>}
    </aside>
  );
}

function PnsResultView({ r }: { r: PnsResult }) {
  return (
    <div className="card">
      <b>{r.title}</b>
      <h4>Weak</h4>
      <ul className="musc">{r.weak.map(w => <li key={w.muscle.id}><b>{w.muscle.name}</b> <span className="muted small">({w.muscle.roots.join(', ')}; {w.muscle.action.toLowerCase()})</span><br /><span className="small">{w.why}</span></li>)}</ul>
      {r.spared.length > 0 && <><h4>Spared — the discriminators</h4><ul className="musc">{r.spared.slice(0, 14).map(w => <li key={w.muscle.id}><b>{w.muscle.name}</b> <span className="small muted">{w.why}</span></li>)}</ul></>}
      {r.sensory.length > 0 && <><h4>Sensory</h4><ul>{r.sensory.map(s => <li key={s} className="small">{s}</li>)}</ul></>}
      {r.reflexes.length > 0 && <><h4>Reflexes</h4><p className="small">{r.reflexes.join(' · ')}</p></>}
      {r.notes.map(n => <p key={n} className="small">{n}</p>)}
    </div>
  );
}

function EtiologyLens({ etio }: { etio: Etiology }) {
  const [e, setE] = useState<Etiology>(etio);
  const info = ETIOLOGY[e];
  const W = 300, H = 90;
  const path = (c: number[]) => c.map((v, i) => `${i ? 'L' : 'M'}${(i / (c.length - 1)) * (W - 20) + 10},${H - 12 - v * (H - 24)}`).join(' ');
  return (
    <div className="etio">
      <div className="ds-chips">{(Object.keys(ETIOLOGY) as Etiology[]).map(k => <Chip key={k} selected={k === e} onClick={() => setE(k)}>{ETIOLOGY[k].label}</Chip>)}</div>
      <svg viewBox={`0 0 ${W} ${H}`} className="curve" role="img" aria-label="Temporal profile">
        {(Object.keys(ETIOLOGY) as Etiology[]).filter(k => k !== e).map(k => <path key={k} d={path(ETIOLOGY[k].curve)} className="ghost" />)}
        <path d={path(info.curve)} className="main" />
        <text x={10} y={H - 1} className="tiny">onset</text><text x={W - 90} y={H - 1} className="tiny">{info.axis}</text><text x={10} y={9} className="tiny">deficit</text>
      </svg>
      <dl className="facts"><dt>Tempo</dt><dd>{info.tempo}</dd><dt>Shape of the lesion</dt><dd>{info.shape}</dd><dt>How it changes localization</dt><dd>{info.changes}</dd></dl>
      <ul>{info.hallmarks.map(h => <li key={h}>{h}</li>)}</ul>
      <Src refs={info.source} />
    </div>
  );
}

function Compare({ model, a, aPic, cmp, setCmp, api }: { model: Model; a: Preset | null; aPic: ClinicalPicture | null; cmp: PresetId | ''; setCmp: (p: PresetId | '') => void; api: AppApi }) {
  const b = cmp ? presetById(cmp) : null;
  const bPic = useMemo(() => (b?.lesion ? synthesize(model.engine.evaluate(b.lesion), model.visualGrid, getState().settings.dominant) : null), [b]);
  const A = new Set((aPic?.findings ?? []).filter(f => !f.minor).map(f => f.text)), B = new Set((bPic?.findings ?? []).filter(f => !f.minor).map(f => f.text));
  const same = [...A].filter(t => B.has(t));
  const suggestions = a ? PRESETS.filter(p => p.group === a.group && p.id !== a.id && p.lesion) : [];
  return (
    <div className="compare">
      <p className="small">Look-alikes are learned best side by side: what single finding separates them?</p>
      <select className="ds-select" value={cmp} onChange={e => setCmp(e.target.value as PresetId)}><option value="">Compare with…</option>{suggestions.concat(PRESETS.filter(p => p.lesion && !suggestions.includes(p) && p.id !== a?.id)).map(p => <option key={p.id} value={p.id}>{p.title}</option>)}</select>
      {b && bPic && (
        <div className="cmpgrid">
          <div><h4>Only in {a?.title ?? 'this lesion'}</h4><ul>{[...A].filter(t => !B.has(t)).map(t => <li key={t}>{t}</li>)}</ul></div>
          <div><h4>Only in {b.title}</h4><Button size="sm" variant="link" iconRight="arrow-right" onClick={() => api.openPreset(b.id)}>Open</Button><ul>{[...B].filter(t => !A.has(t)).map(t => <li key={t}>{t}</li>)}</ul></div>
          {same.length > 0 && <div className="full"><h4>Shared</h4><ul>{same.map(t => <li key={t}>{t}</li>)}</ul></div>}
        </div>
      )}
    </div>
  );
}
