/**
 * NDS icon set — drawn for NeuroLoc on a 24 × 24 grid, 1.75 px stroke, round caps and joins.
 * Icons inherit currentColor. Use <Icon name="…" /> with an aria-label only when the icon is the sole content.
 */
import type { SVGProps } from 'react';

const P: Record<string, JSX.Element> = {
  // ---------- navigation / product areas
  pathway: <><circle cx="5" cy="5" r="2" /><circle cx="19" cy="19" r="2" /><path d="M7 5h6a4 4 0 0 1 0 8h-2a4 4 0 0 0 0 8h6" /></>,
  vessel: <><path d="M12 3v6" /><path d="M12 9c-4 1-6 4-6.5 8" /><path d="M12 9c4 1 6 4 6.5 8" /><path d="M12 9v12" /><path d="M8.6 13.6 6 15" /><path d="M15.4 13.6 18 15" /></>,
  mri: <><rect x="3.5" y="3.5" width="17" height="17" rx="3" /><ellipse cx="12" cy="12" rx="5.5" ry="6.5" /><path d="M12 5.5v13" /><path d="M8.5 10c1 .7 2.2.7 3.5 0M15.5 10c-1 .7-2.2.7-3.5 0" /></>,
  lesion: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="3.5" /><path d="M12 1.5v3M12 19.5v3M1.5 12h3M19.5 12h3" /></>,
  practice: <><rect x="3.5" y="6.5" width="13" height="14" rx="2" /><path d="M7.5 6.5V5a1.5 1.5 0 0 1 1.5-1.5h10A1.5 1.5 0 0 1 20.5 5v11A1.5 1.5 0 0 1 19 17.5h-2.5" /><path d="m7 13.5 2 2 4-4" /></>,
  course: <><path d="M3.5 5.5c3-1.3 5.8-1.3 8.5.5 2.7-1.8 5.5-1.8 8.5-.5v13c-3-1.3-5.8-1.3-8.5.5-2.7-1.8-5.5-1.8-8.5-.5z" /><path d="M12 6v13" /></>,
  brain: <><path d="M9 4.5a3 3 0 0 0-3 3 3 3 0 0 0-2 5 3 3 0 0 0 2 5 3 3 0 0 0 3 2.5 3 3 0 0 0 3-3V7.5a3 3 0 0 0-3-3z" /><path d="M15 4.5a3 3 0 0 1 3 3 3 3 0 0 1 2 5 3 3 0 0 1-2 5 3 3 0 0 1-3 2.5 3 3 0 0 1-3-3" /><path d="M8 10.5c1 .5 2 .5 3-.5M16 10.5c-1 .5-2 .5-3-.5M8 15c1-.4 2-.2 3 .5M16 15c-1-.4-2-.2-3 .5" /></>,
  atlas: <><path d="M12 3 4 7.5v9L12 21l8-4.5v-9z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></>,
  library: <><path d="M5 4.5h3v15H5zM10 4.5h3v15h-3z" /><path d="m15.2 5.3 2.9-.8 3.6 14.4-2.9.8z" /></>,
  roadmap: <><path d="M9 4.5 3.5 6.5v13L9 17.5l6 2 5.5-2v-13L15 6.5z" /><path d="M9 4.5v13M15 6.5v13" /></>,
  flashcard: <><rect x="3.5" y="5.5" width="17" height="13" rx="2" /><path d="M7.5 10h9M7.5 14h5" /></>,
  case: <><rect x="3.5" y="7" width="17" height="12.5" rx="2" /><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" /><path d="M12 11v5M9.5 13.5h5" /></>,

  // ---------- actions
  play: <path d="M8 5.5v13l10-6.5z" />,
  pause: <><path d="M8.5 5.5v13M15.5 5.5v13" /></>,
  cut: <><circle cx="6.5" cy="6.5" r="2.5" /><circle cx="6.5" cy="17.5" r="2.5" /><path d="M8.6 8 20 18M8.6 16 20 6" /></>,
  undo: <><path d="M9 14 4.5 9.5 9 5" /><path d="M4.5 9.5H14a5.5 5.5 0 0 1 0 11h-3" /></>,
  reset: <><path d="M4.5 12a7.5 7.5 0 1 0 2.2-5.3" /><path d="M4.5 4.5v4h4" /></>,
  search: <><circle cx="10.5" cy="10.5" r="6" /><path d="m15 15 5 5" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  check: <path d="m5 12.5 4.5 4.5L19 7.5" />,
  plus: <path d="M12 5v14M5 12h14" />,
  minus: <path d="M5 12h14" />,
  external: <><path d="M14 4.5h5.5V10" /><path d="M19.5 4.5 11 13" /><path d="M18 14v4.5a1 1 0 0 1-1 1H5.5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1H10" /></>,
  download: <><path d="M12 4v11M7.5 10.5 12 15l4.5-4.5" /><path d="M4.5 19.5h15" /></>,
  upload: <><path d="M12 15V4M7.5 8.5 12 4l4.5 4.5" /><path d="M4.5 19.5h15" /></>,
  'chevron-left': <path d="m14.5 6-6 6 6 6" />,
  'chevron-right': <path d="m9.5 6 6 6-6 6" />,
  'chevron-up': <path d="m6 14.5 6-6 6 6" />,
  'chevron-down': <path d="m6 9.5 6 6 6-6" />,
  'arrow-right': <><path d="M4.5 12h15" /><path d="m13.5 6 6 6-6 6" /></>,
  'arrow-left': <><path d="M19.5 12h-15" /><path d="m10.5 6-6 6 6 6" /></>,

  // ---------- status / meta
  help: <><circle cx="12" cy="12" r="8.5" /><path d="M9.7 9.5a2.4 2.4 0 1 1 3.3 2.2c-.7.3-1 .9-1 1.6v.4" /><circle cx="12" cy="16.8" r=".6" fill="currentColor" /></>,
  info: <><circle cx="12" cy="12" r="8.5" /><path d="M12 11v5.5" /><circle cx="12" cy="7.8" r=".6" fill="currentColor" /></>,
  alert: <><path d="M12 4 2.8 19.5h18.4z" /><path d="M12 10v4.5" /><circle cx="12" cy="17" r=".6" fill="currentColor" /></>,
  bolt: <path d="M13 3 5.5 13.5H12L11 21l7.5-10.5H12z" />,
  target: <><circle cx="12" cy="12" r="8.5" /><circle cx="12" cy="12" r="4.5" /><circle cx="12" cy="12" r="1" fill="currentColor" /></>,
  sun: <><circle cx="12" cy="12" r="4" /><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4" /></>,
  moon: <path d="M19.5 14.5A8 8 0 0 1 9.5 4.5a8 8 0 1 0 10 10z" />,
  auto: <><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5v17" /><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor" stroke="none" /></>,
  tag: <><path d="M3.5 12.5V4.5a1 1 0 0 1 1-1h8l8 8-9 9z" /><circle cx="8" cy="8" r="1.3" /></>,
  layers: <><path d="m12 3.5 8.5 4.5-8.5 4.5L3.5 8z" /><path d="m3.5 12 8.5 4.5 8.5-4.5" /><path d="m3.5 16 8.5 4.5 8.5-4.5" /></>,
  cube: <><path d="M12 3 4 7.5v9L12 21l8-4.5v-9z" /><path d="M4 7.5 12 12l8-4.5M12 12v9" /></>,
  sliders: <><path d="M4.5 7h9M17.5 7h2M4.5 17h3M11.5 17h8" /><circle cx="15.5" cy="7" r="2" /><circle cx="9.5" cy="17" r="2" /></>,
  palette: <><path d="M12 3.5a8.5 8.5 0 1 0 0 17c1.2 0 1.8-.8 1.8-1.7 0-1.4-1.3-1.8-1.3-3 0-1 .8-1.8 1.8-1.8H17a3.5 3.5 0 0 0 3.5-3.5c0-4-3.8-7-8.5-7z" /><circle cx="7.8" cy="11" r="1" fill="currentColor" /><circle cx="10.5" cy="7.3" r="1" fill="currentColor" /><circle cx="15" cy="7.8" r="1" fill="currentColor" /></>,
  clock: <><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>,
  chart: <><path d="M4.5 19.5h15" /><path d="M7 16v-5M12 16V6.5M17 16v-8" /></>,

  // ---------- clinical categories
  motor: <><path d="M5 14.5c0-3 2-5 4.5-5.5L12 4.5l2 1-1.5 4c3 .3 5.5 2.6 5.5 5.6 0 2.6-2 4.4-4.6 4.4H9.4C7 19.5 5 17.4 5 14.5z" /><path d="M9.5 13.5c1.2-.8 2.8-.9 4.2-.2" /></>,
  sensory: <><path d="M8 11V5.8a1.3 1.3 0 0 1 2.6 0V10" /><path d="M10.6 10V4.8a1.3 1.3 0 0 1 2.6 0V10" /><path d="M13.2 10V5.8a1.3 1.3 0 0 1 2.6 0V11" /><path d="M15.8 9.5a1.3 1.3 0 0 1 2.6 0V14a6 6 0 0 1-6 6h-.6a5.5 5.5 0 0 1-4.6-2.5L5 14.2a1.3 1.3 0 0 1 2-1.6l1 1.2" /></>,
  cranial: <><circle cx="12" cy="11" r="7.5" /><circle cx="9.3" cy="9.8" r=".7" fill="currentColor" /><circle cx="14.7" cy="9.8" r=".7" fill="currentColor" /><path d="M9 14c1.8 1.2 4.2 1.2 6 0" /><path d="M10 18.3V21h4v-2.7" /></>,
  eye: <><path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z" /><circle cx="12" cy="12" r="3" /></>,
  visual: <><circle cx="12" cy="12" r="8.5" /><path d="M12 3.5a8.5 8.5 0 0 0 0 17z" fill="currentColor" stroke="none" opacity=".85" /></>,
  coord: <><path d="M12 4v15.5" /><path d="M6 19.5h12" /><path d="M4.5 8h15" /><path d="M4.5 8 2.5 13a2.2 2.2 0 0 0 4 0zM19.5 8l-2 5a2.2 2.2 0 0 0 4 0z" /></>,
  movement: <path d="M2.5 12c1.6-3.5 3.2-3.5 4.8 0s3.2 3.5 4.8 0 3.2-3.5 4.8 0 3.2 3.5 4.6 0" />,
  cognitive: <><path d="M4.5 6.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H11l-4 3.5v-3.5h-.5a2 2 0 0 1-2-2z" /><path d="M8.5 9h7M8.5 12h4" /></>,
  autonomic: <><path d="M3 12.5h3.5l2-4.5 3 8 2.5-6 1.5 2.5H21" /></>,
  dot: <circle cx="12" cy="12" r="3" fill="currentColor" stroke="none" />,
};

export type IconName = keyof typeof P;
export const ICON_NAMES = Object.keys(P) as IconName[];

export function Icon({ name, size = 18, label, ...rest }: { name: IconName; size?: number; label?: string } & Omit<SVGProps<SVGSVGElement>, 'name'>) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round"
      className="ds-icon" role={label ? 'img' : undefined} aria-label={label} aria-hidden={label ? undefined : true} focusable="false" {...rest}>
      {P[name]}
    </svg>
  );
}

/** Clinical finding category → icon + token colour. One mapping used everywhere (chips, legends, lists). */
export const CATEGORY: Record<string, { icon: IconName; color: string; label: string }> = {
  motor: { icon: 'motor', color: 'var(--c-motor)', label: 'Motor' },
  sensory: { icon: 'sensory', color: 'var(--c-sensory)', label: 'Sensory' },
  cranial: { icon: 'cranial', color: 'var(--c-cranial)', label: 'Cranial nerves' },
  eye: { icon: 'eye', color: 'var(--c-eye)', label: 'Eye movements & pupils' },
  visual: { icon: 'visual', color: 'var(--c-visual)', label: 'Vision' },
  cerebellar: { icon: 'coord', color: 'var(--c-coord)', label: 'Coordination' },
  movement: { icon: 'movement', color: 'var(--c-movement)', label: 'Movement disorder' },
  cognitive: { icon: 'cognitive', color: 'var(--c-cognitive)', label: 'Higher function' },
  autonomic: { icon: 'autonomic', color: 'var(--c-autonomic)', label: 'Autonomic' },
  other: { icon: 'dot', color: 'var(--text-3)', label: 'Other' },
};
