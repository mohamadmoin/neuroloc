import { useEffect, useRef, useState } from 'react';
import { NeuroScene, PickInfo } from '../three/Scene';
import type { Model } from '../model/world';
import type { Mode } from '../App';

const VIEWS: [Parameters<NeuroScene['view']>[0], string][] = [
  ['left', 'Left'], ['right', 'Right'], ['top', 'Top'], ['bottom', 'Base'], ['back', 'Back'], ['medial', 'Medial'], ['brainstem', 'Brainstem'], ['cord', 'Cord'], ['full', 'Whole CNS'],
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
      <div className="views scroll">
        <button className={names ? 'on' : ''} onClick={() => { const n = !names; setNames(n); sceneRef.current?.setLayer('labels', n); }}>Names</button>
        <button className={flow ? 'on' : ''} onClick={() => { const n = !flow; setFlow(n); sceneRef.current?.setFlow(n); }}>{flow ? 'Pause' : 'Play'} signals</button>
        {VIEWS.map(([v, l]) => <button key={v} onClick={() => sceneRef.current?.view(v)}>{l}</button>)}
      </div>
      {hover && (
        <div className="tip" style={{ left: Math.min(hover.x + 14, (ref.current?.clientWidth ?? 600) - 300), top: hover.y + 14 }}>
          <b>{hover.info.name}</b>
          {hover.info.detail && <span>{hover.info.detail}</span>}
        </div>
      )}
      <div className="hint muted small">Drag to rotate · right-drag to pan · scroll to zoom · hover to identify</div>
    </div>
  );
}
