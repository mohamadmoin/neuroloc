import { useEffect, useMemo, useState } from 'react';
import type { NeuroScene } from '../three/Scene';
import type { AppApi } from '../App';
import { ARTERIES, Artery } from '../three/arteries';
import { presetById } from '../model/presets';
import { synthesize } from '../model/findings';
import { PatientCard } from './PatientCard';

const GROUPS: Artery['group'][] = ['Anterior circulation', 'Posterior circulation', 'Spinal cord'];

export function VesselsPanel({ scene, api }: { scene: NeuroScene; api: AppApi }) {
  const [sel, setSel] = useState<string | null>(null);
  const [occlude, setOcclude] = useState(true);
  const art = ARTERIES.find(a => a.id === sel) ?? null;
  const preset = art?.preset ? presetById(art.preset) : undefined;

  useEffect(() => {
    scene.setLayer('arteries', true); scene.setLayer('labels', true); scene.setLayer('pathways', false); scene.setLayer('nuclei', false);
    scene.setCortexMode('territories'); scene.setOpacity('cortex', 0.55); scene.setOpacity('brainstem', 0.3);
    scene.view('bottom');
    scene.pickCb = info => { if (info?.arteryId) setSel(info.arteryId); };
    return () => { scene.setLayer('arteries', false); scene.setLayer('pathways', true); scene.setLayer('nuclei', true); scene.setCortexMode('anatomy'); scene.setOpacity('cortex', 1); scene.highlightArtery(null); scene.showLesion(null, null); scene.pickCb = undefined; };
  }, []);

  const pic = useMemo(() => {
    if (!preset?.lesion || !occlude) return null;
    const res = scene.model.engine.evaluate(preset.lesion);
    return { res, pic: synthesize(res, scene.model.visualGrid) };
  }, [preset, occlude]);

  useEffect(() => {
    scene.highlightArtery(sel);
    if (pic && preset?.lesion) { scene.showLesion(preset.lesion, pic.res); scene.setCortexMode('anatomy'); }
    else { scene.showLesion(null, null); scene.setCortexMode('territories'); }
    if (art) { const p = art.pts[Math.floor(art.pts.length / 2)]; scene.flyTo(p, p[2] < -60 ? [-1, 0.6, 0.1] : [-0.75, -0.15, -0.6], p[2] < -60 ? 340 : 330); }
  }, [sel, pic]);

  return (
    <aside className="panel left">
      <h2>Blood supply</h2>
      <p className="small">The brain surface is colored by arterial territory. Tap an artery (in the list or on the 3D model) to see what it feeds — and the stroke pattern if it is blocked. Ischemic strokes respect these territories; that is why the pattern of deficits points to the vessel.</p>
      <div className="legend small"><span><i style={{ background: '#3fa7ff' }} />ACA</span><span><i style={{ background: '#ffb03a' }} />MCA superior</span><span><i style={{ background: '#f06d4f' }} />MCA inferior</span><span><i style={{ background: '#9b6bff' }} />PCA</span></div>
      {art && (
        <div className="card vcard">
          <div className="row between"><b>{art.name}</b><button className="x" onClick={() => setSel(null)}>×</button></div>
          <p className="small"><b>Supplies:</b> {art.supplies}</p>
          <p className="small clue">{art.clue}</p>
          {preset && <label className="toggle small"><input type="checkbox" checked={occlude} onChange={e => setOcclude(e.target.checked)} /> Show what happens if it is blocked</label>}
          {pic && <PatientCard pic={pic.pic} onHover={f => scene.highlight(f ? f.els : [])} />}
          {preset && <button className="link" onClick={() => api.openPreset(preset.id)}>Full analysis in the Lesion Lab →</button>}
        </div>
      )}
      {GROUPS.map(g => (
        <div key={g}>
          <h3>{g}</h3>
          <div className="list">
            {ARTERIES.filter(a => a.group === g && a.side !== 'R').map(a => (
              <button key={a.id} className={`item small ${sel === a.id ? 'on' : ''}`} onClick={() => setSel(a.id)}>
                <i className="dot" style={{ background: a.color ?? '#e23b3b' }} /><span><b>{a.name.replace(/^Left /, '')}</b><span className="muted">{a.supplies}</span></span>
              </button>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}
