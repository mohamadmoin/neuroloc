import type { SourceRef } from '../content/types';

const BOOK: Record<SourceRef['book'], string> = { Merritt14: "Merritt's Neurology 14e", Harrison21: "Harrison's 21e", UpToDate: 'UpToDate', Blumenfeld3: 'Blumenfeld 3e', Snell7: 'Snell 7e', Paper: 'Paper', Web: 'Reference' };

export function Src({ refs }: { refs?: SourceRef[] }) {
  if (!refs?.length) return null;
  return (
    <div className="src small">
      <span className="muted">Sources: </span>
      {refs.map((r, i) => <span key={i} className="srcitem">{BOOK[r.book]} — {r.where}{r.detail ? ` (${r.detail})` : ''}</span>)}
    </div>
  );
}

export function Confidence({ value, onChange }: { value: number; onChange: (v: number) => void }) {
  const labels = ['Guess', 'Unsure', 'Fair', 'Confident', 'Certain'];
  return (
    <div className="conf" role="radiogroup" aria-label="Confidence">
      <span className="muted small">Confidence:</span>
      {labels.map((l, i) => <button key={l} role="radio" aria-checked={value === i + 1} className={value === i + 1 ? 'on' : ''} onClick={() => onChange(i + 1)}>{l}</button>)}
    </div>
  );
}

export const shuffle = <T,>(a: T[], seed = Math.random()): T[] => {
  const r = a.slice(); let s = Math.floor(seed * 2 ** 31) || 1;
  for (let i = r.length - 1; i > 0; i--) { s = (s * 48271) % 2147483647; const j = s % (i + 1); [r[i], r[j]] = [r[j], r[i]]; }
  return r;
};
