import { useEffect } from 'react';
import type { NeuroScene } from '../three/Scene';
import { MriView } from './MriView';

export function MriPanel({ scene }: { scene: NeuroScene }) {
  useEffect(() => {
    scene.setLayer('labels', false); scene.setOpacity('cortex', 1);
    scene.flyTo([0, -18, 8], [-0.9, -0.55, 0.75], 360);
    return () => { scene.setSlicePlane(null); scene.setClip(null); };
  }, []);
  return (
    <aside className="panel left wide">
      <h2>MRI slices</h2>
      <p className="small muted">A real MNI152 T1 template, aligned with the 3D model. Scroll through it like a scan: names, arterial territories and tracts can be overlaid, and the same slice cuts the 3D brain beside it.</p>
      <MriView scene={scene} />
    </aside>
  );
}
