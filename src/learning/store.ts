/**
 * Learner state, persisted in localStorage (guarded: storage may be unavailable).
 * - Spaced repetition: an FSRS-inspired scheduler (stability grows multiplicatively with successful
 *   recall, more when recall was effortful; lapses shrink it). High-confidence errors are re-shown sooner
 *   (hypercorrection effect).
 * - Calibration: every answer records (confidence, correct) per module.
 */
import type { ModuleId } from '../content/types';

export type Rating = 1 | 2 | 3 | 4; // again, hard, good, easy
export interface CardState { due: number; stability: number; difficulty: number; reps: number; lapses: number; last: number }
export interface Attempt { t: number; module: ModuleId; correct: boolean; confidence: number; kind: 'card' | 'case' | 'predict'; id: string }
export interface CaseRecord { t: number; score: number; steps: number }
export interface PredictRecord { t: number; precision: number; recall: number }

interface State {
  v: 1;
  cards: Record<string, CardState>;
  attempts: Attempt[];
  cases: Record<string, CaseRecord[]>;
  predictions: Record<string, PredictRecord[]>;
  visited: Record<string, number>;
  settings: { dailyNew: number; dominant: 'L' | 'R' };
}

const KEY = 'neuroloc.v1';
const DAY = 86400000;

function load(): State {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) { const s = JSON.parse(raw); if (s && s.v === 1) return { ...fresh(), ...s }; }
  } catch { /* storage unavailable */ }
  return fresh();
}
function fresh(): State { return { v: 1, cards: {}, attempts: [], cases: {}, predictions: {}, visited: {}, settings: { dailyNew: 15, dominant: 'L' } }; }

let state = load();
const listeners = new Set<() => void>();
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* ignore */ }
  listeners.forEach(l => l());
}
export const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
export const getState = () => state;

// ------------------------------------------------------------------ scheduler
export function schedule(id: string, rating: Rating, confidence: number, module: ModuleId, now = Date.now()): CardState {
  const prev = state.cards[id];
  let s: CardState;
  const correct = rating >= 2;
  if (!prev) {
    const init = [0, 0.25, 1, 3, 6][rating];
    s = { due: 0, stability: init, difficulty: 5 - (rating - 3), reps: 1, lapses: rating === 1 ? 1 : 0, last: now };
  } else {
    const elapsed = Math.max(0, (now - prev.last) / DAY);
    const retr = Math.exp(Math.log(0.9) * elapsed / Math.max(prev.stability, 0.1)); // predicted recall probability
    let d = Math.min(10, Math.max(1, prev.difficulty + (3 - rating) * 0.6));
    let st: number;
    if (!correct) st = Math.max(0.2, prev.stability * 0.25);
    else {
      const bonus = rating === 2 ? 0.8 : rating === 4 ? 1.6 : 1.2;
      // effortful retrieval (low retrievability) produces larger gains (desirable difficulty)
      st = prev.stability * (1 + bonus * (11 - d) / 10 * (1.2 - retr) * 2.2) + 0.5;
    }
    s = { due: 0, stability: st, difficulty: d, reps: prev.reps + 1, lapses: prev.lapses + (correct ? 0 : 1), last: now };
  }
  // interval for 90% target retention ≈ stability (in days); high-confidence errors come back within ~10 min
  const highConfError = !correct && confidence >= 4;
  const intervalDays = !correct ? (highConfError ? 0.007 : 0.02) : Math.max(rating === 2 ? 0.5 : 1, s.stability);
  s.due = now + intervalDays * DAY;
  state.cards[id] = s;
  state.attempts.push({ t: now, module, correct, confidence, kind: 'card', id });
  save();
  return s;
}

export function intervalLabel(rating: Rating, id: string): string {
  const prev = state.cards[id];
  const simulated = prev ? { ...prev } : null;
  void simulated;
  const st = !prev ? [0, 0.02, 1, 3, 6][rating] : rating === 1 ? 0.02 : Math.max(rating === 2 ? 0.5 : 1, prev.stability * (rating === 2 ? 1.6 : rating === 4 ? 3.2 : 2.4));
  if (st < 0.04) return '<10 min';
  if (st < 1) return `${Math.round(st * 24)} h`;
  if (st < 30) return `${Math.round(st)} d`;
  return `${Math.round(st / 30)} mo`;
}

export function dueCards(ids: string[], now = Date.now()): { due: string[]; fresh: string[] } {
  const due: string[] = [], fr: string[] = [];
  for (const id of ids) { const c = state.cards[id]; if (!c) fr.push(id); else if (c.due <= now) due.push(id); }
  due.sort((a, b) => state.cards[a].due - state.cards[b].due);
  return { due, fresh: fr };
}

export const isMastered = (id: string) => (state.cards[id]?.stability ?? 0) >= 21;

// ------------------------------------------------------------------ cases, predictions, visits
export function recordCase(id: string, module: ModuleId, score: number, steps: number, confidences: { confidence: number; correct: boolean }[]) {
  (state.cases[id] ??= []).push({ t: Date.now(), score, steps });
  for (const c of confidences) state.attempts.push({ t: Date.now(), module, correct: c.correct, confidence: c.confidence, kind: 'case', id });
  save();
}
export function recordPrediction(id: string, module: ModuleId, precision: number, recall: number, confidence: number) {
  (state.predictions[id] ??= []).push({ t: Date.now(), precision, recall });
  state.attempts.push({ t: Date.now(), module, correct: recall >= 0.7 && precision >= 0.6, confidence, kind: 'predict', id });
  save();
}
export function markVisited(key: string) { state.visited[key] = Date.now(); save(); }
export function setDominant(d: 'L' | 'R') { state.settings.dominant = d; save(); }

// ------------------------------------------------------------------ analytics
export function calibration(module?: ModuleId) {
  const bins = [1, 2, 3, 4, 5].map(c => ({ confidence: c, n: 0, correct: 0 }));
  for (const a of state.attempts) {
    if (module && a.module !== module) continue;
    const b = bins[Math.min(5, Math.max(1, Math.round(a.confidence))) - 1];
    b.n++; if (a.correct) b.correct++;
  }
  return bins;
}

export function moduleStats(module: ModuleId) {
  const at = state.attempts.filter(a => a.module === module);
  const recent = at.slice(-40);
  const acc = recent.length ? recent.filter(a => a.correct).length / recent.length : null;
  const overconf = recent.filter(a => !a.correct && a.confidence >= 4).length;
  return { attempts: at.length, accuracy: acc, overconfident: overconf };
}

export function resetAll() { state = fresh(); save(); }
export function exportState(): string { return JSON.stringify(state); }
export function importState(json: string): boolean {
  try { const s = JSON.parse(json); if (s.v !== 1) return false; state = { ...fresh(), ...s }; save(); return true; } catch { return false; }
}
