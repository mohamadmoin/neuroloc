/**
 * Peripheral localization engine: a lesion at a root, plexus element or a site along a nerve
 * -> weak muscles (with why), spared discriminating muscles, sensory territory and reflexes.
 */
import { muscles, nerves, plexus, roots as rootInfo, reflexes } from '../content/pns';
import type { Muscle, Root } from '../content/types';

export type PnsLesion =
  | { kind: 'root'; root: Root; side: 'L' | 'R' }
  | { kind: 'plexus'; graph: 'brachial' | 'lumbosacral'; node: string | string[]; side: 'L' | 'R' }
  | { kind: 'nerve'; nerve: string; site: string; side: 'L' | 'R' };

export interface PnsResult {
  title: string;
  weak: { muscle: Muscle; why: string }[];
  spared: { muscle: Muscle; why: string }[];   // nearby muscles that discriminate
  sensory: string[];
  reflexes: string[];
  notes: string[];
}

const muscleById = new Map(muscles.map(m => [m.id, m]));
const nerveById = new Map(nerves.map(n => [n.id, n]));

function downstream(graph: 'brachial' | 'lumbosacral', node: string): Set<string> {
  const g = plexus[graph];
  const byId = new Map(g.nodes.map(n => [n.id, n]));
  const seen = new Set<string>([node]);
  const stack = [node];
  while (stack.length) { const n = byId.get(stack.pop()!); if (!n) continue; for (const t of n.to) if (!seen.has(t)) { seen.add(t); stack.push(t); } }
  return seen;
}

export function siteIndex(nerveId: string, keyword: string): number {
  const n = nerveById.get(nerveId);
  if (!n) return 0;
  const i = n.course.findIndex(c => c.site.toLowerCase().includes(keyword.toLowerCase()));
  return i < 0 ? 0 : i;
}

export function evaluatePns(les: PnsLesion): PnsResult {
  const weak: PnsResult['weak'] = [], spared: PnsResult['spared'] = [], sensory: string[] = [], refl: string[] = [], notes: string[] = [];
  let title = '';
  if (les.kind === 'root') {
    const info = rootInfo.find(r => r.root === les.root);
    title = `${les.root} radiculopathy`;
    for (const m of muscles) {
      if (m.primaryRoots.includes(les.root)) weak.push({ muscle: m, why: `${les.root} is a main root of ${m.name} (${m.roots.join(', ')}).` });
      else if (m.roots.includes(les.root)) spared.push({ muscle: m, why: `Minor ${les.root} contribution — usually only mildly weak.` });
    }
    if (info) { sensory.push(`${les.root} dermatome: ${info.dermatome}`); if (info.painPattern) notes.push(`Pain: ${info.painPattern}`); if (info.commonCause) notes.push(`Common cause: ${info.commonCause}`); }
    for (const r of reflexes) if (r.roots.includes(les.root)) refl.push(`${r.name} reflex reduced/absent`);
    notes.push('Paraspinal muscles (posterior primary ramus) are involved in root lesions but spared in plexus/nerve lesions — useful on EMG.');
    notes.push('Sensory nerve action potentials are PRESERVED in radiculopathy (lesion proximal to the DRG) but reduced in plexopathy/neuropathy.');
  } else if (les.kind === 'plexus') {
    const g = plexus[les.graph];
    const nodesIds = Array.isArray(les.node) ? les.node : [les.node];
    const nodesF = g.nodes.filter(n => nodesIds.includes(n.id));
    const node = nodesF[0];
    title = `${nodesF.map(n => n.name).join(' + ')} lesion`;
    const down = new Set<string>(); nodesIds.forEach(id => downstream(les.graph, id).forEach(x => down.add(x)));
    const nodeRoots = new Set(nodesF.flatMap(n => n.roots ?? []));
    const downNerves = new Set(g.nodes.filter(n => down.has(n.id) && n.nerveId).map(n => n.nerveId!));
    for (const m of muscles) {
      const viaPath = nodesIds.some(id => m.plexusPath?.includes(id));
      const viaNerve = !m.plexusPath && downNerves.has(m.nerve) && m.roots.some(r => nodeRoots.has(r));
      if (viaPath || viaNerve) weak.push({ muscle: m, why: viaPath ? `Its fibers pass through the ${node?.name}.` : `Supplied by the ${nerveById.get(m.nerve)?.name ?? m.nerve}, which arises distal to this element.` });
      else if (m.roots.some(r => nodeRoots.has(r))) spared.push({ muscle: m, why: m.plexusPath?.includes('root-direct') ? 'Supplied directly from the roots, PROXIMAL to the plexus element — sparing points away from a root lesion.' : 'Shares roots but its fibers take another route through the plexus.' });
    }
    for (const nid of downNerves) { const n = nerveById.get(nid); if (n) sensory.push(`${n.name}: ${n.sensoryTerritory}`); }
    for (const r of reflexes) if (r.roots.some(x => nodeRoots.has(x)) && downNerves.has(r.nerve)) refl.push(`${r.name} reflex may be reduced`);
    if (node?.note) notes.push(node.note);
  } else {
    const n = nerveById.get(les.nerve);
    if (!n) return { title: les.nerve, weak, spared, sensory, reflexes: refl, notes };
    const k = siteIndex(les.nerve, les.site);
    title = `${n.name} — lesion at: ${n.course[k].site}`;
    n.course.forEach((c, i) => {
      for (const mid of c.muscles) {
        const m = muscleById.get(mid);
        if (!m) continue;
        if (i >= k) { if (!weak.some(w => w.muscle.id === mid)) weak.push({ muscle: m, why: `Branch arises at or distal to the lesion (${c.site}).` }); }
        else if (!spared.some(w => w.muscle.id === mid)) spared.push({ muscle: m, why: `Branch leaves PROXIMAL to the lesion (${c.site}) — sparing localizes the lesion distal to this point.` });
      }
    });
    // nerves arising distal to this one in the plexus graph (e.g. sciatic -> tibial & common peroneal)
    for (const gname of ['brachial', 'lumbosacral'] as const) {
      const g = plexus[gname];
      const start = g.nodes.find(nd => nd.nerveId === n.id && nd.kind === 'nerve');
      if (!start) continue;
      for (const id of downstream(gname, start.id)) {
        const nd = g.nodes.find(x => x.id === id);
        if (!nd?.nerveId || nd.nerveId === n.id) continue;
        const sub = nerveById.get(nd.nerveId);
        sub?.course.forEach(c => c.muscles.forEach(mid => { const m = muscleById.get(mid); if (m && !weak.some(w => w.muscle.id === mid)) weak.push({ muscle: m, why: `Supplied by the ${sub.name}, a continuation of the ${n.name.split(' (')[0]} distal to the lesion.` }); }));
        if (sub) sensory.push(sub.sensoryTerritory);
      }
    }
    // remove spared duplicates that are also weak (muscles innervated at several sites)
    for (let i = spared.length - 1; i >= 0; i--) if (weak.some(w => w.muscle.id === spared[i].muscle.id)) spared.splice(i, 1);
    sensory.push(n.sensoryTerritory);
    const site = n.commonLesionSites.find(s => n.course[k].site.toLowerCase().includes(s.site.toLowerCase().split(/[ (]/)[0]) || s.site.toLowerCase().includes(les.site.toLowerCase()));
    if (site) { notes.push(`Clues: ${site.clues}`); notes.push(`Causes: ${site.causes}`); }
    for (const r of reflexes) if (r.nerve === n.id) {
      const rm = weak.length ? 'may be reduced' : 'normal';
      refl.push(`${r.name} reflex ${rm}`);
    }
  }
  return { title, weak, spared, sensory, reflexes: refl, notes };
}
