import { useEffect } from 'react';
import type { NeuroScene } from '../three/Scene';
import { MriView } from './MriView';
import { PanelHeader } from '../design/ui';

export function MriPanel({ scene }: { scene: NeuroScene }) {
  useEffect(() => {
    scene.setLayer('labels', false); scene.setOpacity('cortex', 1);
    scene.flyTo([0, -18, 8], [-0.9, -0.55, 0.75], 360);
    return () => { scene.setSlicePlane(null); scene.setClip(null); };
  }, []);
  return (
    <aside className="panel left wide">
      <PanelHeader eyebrow="MRI" title="Scroll through the brain" subtitle="A real T1 template (MNI152) aligned with the 3D model. Overlay names, arterial territories and tracts; the same slice cuts the 3D brain beside it." />
      <MriView scene={scene} />
    </aside>
  );
}
