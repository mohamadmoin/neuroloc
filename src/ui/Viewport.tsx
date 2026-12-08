import { useEffect, useRef, useState } from 'react';
import { NeuroScene, PickInfo } from '../three/Scene';
import type { Model } from '../model/world';
import type { Mode } from '../App';
import { IconButton, Kbd } from '../design/ui';

const VIEWS: [Parameters<NeuroScene['view']>[0], string][] = [
  ['left', 'Left side'], ['right', 'Right side'], ['top', 'From above'], ['bottom', 'From below (base)'], ['back', 'From behind'], ['medial', 'Medial surface'], ['brainstem', 'Brainstem'], ['cord', 'Spinal cord'], ['full', 'Whole CNS'],
];

export function Viewport({ model, onScene, mode }: { model: Model; onScene: (s: NeuroScene) => void; mode: Mode }) {
  const ref = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<NeuroScene | null>(null);
  const [hover, setHover] = useState<{ info: PickInfo; x: number; y: number } | null>(null);
  const [names, setNames] = useState(true);
  const [flow, setFlow] = useState(true);

  useEffect(() => {
    if (!ref.current || sceneRef.current) return;
    const s = new NeuroScene(ref.current, model);
    sceneRef.current = s;
    (window as unknown as { __scene: NeuroScene }).__scene = s;
    s.hoverCb = (info, ev) => {
      if (!info) return setHover(null);
      const r = ref.current!.getBoundingClientRect();
      setHover({ info, x: ev.clientX - r.left, y: ev.clientY - r.top });
    };
    onScene(s);
    s.view('left');
    return () => { s.dispose(); sceneRef.current = null; };
  }, [model]);

  useEffect(() => { sceneRef.current?.resize(); }, [mode]);

  return (
    <div className="viewport">
      <div className="canvas-host" ref={ref} />
      <div className="views">
        <div className="ds-toolbar" role="toolbar" aria-label="3D view">
          <IconButton icon="tag" label={names ? 'Hide names' : 'Show names'} pressed={names} onClick={() => { const n = !names; setNames(n); sceneRef.current?.setLayer('labels', n); }} />
          <IconButton icon={flow ? 'pause' : 'play'} label={flow ? 'Pause signal flow' : 'Play signal flow'} pressed={flow} onClick={() => { const n = !flow; setFlow(n); sceneRef.current?.setFlow(n); }} />
          <span className="ds-toolbar__sep" />
          <select aria-label="Camera view" value="" onChange={e => { const v = e.target.value as typeof VIEWS[number][0]; if (v) sceneRef.current?.view(v); }}>
            <option value="" disabled>View</option>
            {VIEWS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
          </select>
          <IconButton icon="reset" label="Reset view" onClick={() => sceneRef.current?.view('left')} />
        </div>
      </div>
      {hover && (
        <div className="tip" style={{ left: Math.min(hover.x + 14, (ref.current?.clientWidth ?? 600) - 300), top: hover.y + 14 }}>
          <b>{hover.info.name}</b>
          {hover.info.detail && <span>{hover.info.detail}</span>}
        </div>
      )}
      <div className="hint"><span><Kbd>Drag</Kbd> rotate</span><span><Kbd>Right-drag</Kbd> pan</span><span><Kbd>Scroll</Kbd> zoom</span><span><Kbd>Hover</Kbd> name</span></div>
    </div>
  );
}
