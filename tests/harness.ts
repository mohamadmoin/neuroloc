import { readFileSync } from 'node:fs';
import { buildModel, Model } from '../src/model/world';
let cached: Model | null = null;
export function loadModel(): Model {
  if (cached) return cached;
  const man = JSON.parse(readFileSync('public/assets/brain.json', 'utf8'));
  const b = readFileSync('public/assets/brain.bin');
  const buf = b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
  cached = buildModel(man, buf);
  return cached;
}
