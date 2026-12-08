import { useState } from 'react';
import { CATEGORY, Icon, ICON_NAMES } from '../design/Icon';
import { Badge, Button, Callout, Card, Chip, EmptyState, GroupHeader, IconButton, Kbd, ListItem, PanelHeader, Progress, SearchInput, Section, Segmented, Slider, Stepper, Swatch, Switch, Tabs, Tag } from '../design/ui';
import { APP_VERSION, DS_VERSION } from '../design/version';

const NEUTRALS = ['--color-bg', '--surface-1', '--surface-2', '--surface-3', '--border', '--border-strong', '--text-1', '--text-2', '--text-3'];
const ROLES: [string, string][] = [
  ['--accent', 'Interaction: links, selection, focus, primary action'],
  ['--lesion', 'Damage only: lesions, cuts, deficits, errors'],
  ['--success', 'Correct answers, mastery'],
  ['--warning', 'Caution, partial answers, irritative lesions'],
  ['--highlight', 'The current step and its 3D marker'],
];
const RULES: [boolean, string][] = [
  [true, 'One primary (filled) button per view. Everything else is secondary, ghost or a link.'],
  [true, 'Accent means "you can act on this". Never use it for decoration.'],
  [true, 'Lesion red means damage. Never use it for a button that is not about a lesion.'],
  [true, 'A clinical category always has the same colour and icon, everywhere.'],
  [true, 'Pictures first (3D, body map, eyes, fields), short labels second, explanations on demand.'],
  [true, 'Every icon-only button has a label (tooltip and screen reader).'],
  [false, 'No emoji, text arrows or symbols as icons. Use <Icon>.'],
  [false, 'No raw hex colours in components. Use tokens.'],
  [false, 'No more than two levels of nesting (card inside panel is fine; card inside card is not).'],
];

export function StyleGuide() {
  const [seg, setSeg] = useState<'a' | 'b' | 'c'>('a');
  const [tab, setTab] = useState<'x' | 'y' | 'z'>('x');
  const [sw, setSw] = useState(true);
  const [sl, setSl] = useState(4);
  const [step, setStep] = useState(2);
  const [chip, setChip] = useState(true);
  const [q, setQ] = useState('');
  const [grp, setGrp] = useState(true);
  return (
    <div className="sg">
      <PanelHeader eyebrow={`NeuroLoc Design System · v${DS_VERSION} · app v${APP_VERSION}`} title="Design language"
        subtitle="A calm, precise clinical instrument. The 3D specimen is the hero; panels support it. This page renders the real components and tokens, so it is always in sync with the app. The written playbook is DESIGN.md in the repository." />

      <h2>Principles</h2>
      <div className="sg-cols">
        <Card icon="brain" title="Anatomy first">The picture explains; text annotates. Every screen leads with something to look at.</Card>
        <Card icon="target" title="One thing at a time">One primary action, one highlighted step, one lesion. Progressive disclosure for the rest.</Card>
        <Card icon="palette" title="Colour is meaning">Accent = interactive. Red = damage. Category colours = clinical systems. Nothing decorative.</Card>
        <Card icon="check" title="Consistent and accessible">Same component for the same job. Keyboard focus rings, labels on icons, 44 px touch targets on phones.</Card>
      </div>
      <div className="sg-demo" style={{ marginTop: 'var(--s-4)' }}>
        {RULES.map(([ok, t]) => <div key={t} className={`sg-rule ${ok ? 'do' : 'dont'}`}><Icon name={ok ? 'check' : 'close'} size={16} /><span>{t}</span></div>)}
      </div>

      <h2>Colour</h2>
      <Section title="Neutrals (follow light / dark theme)">
        <div className="sg-grid">{NEUTRALS.map(v => <div key={v} className="sg-swatch"><i style={{ background: `var(${v})` }} /><div><b>{v.replace('--', '')}</b><code>var({v})</code></div></div>)}</div>
      </Section>
      <Section title="Roles">
        <div className="sg-grid">{ROLES.map(([v, d]) => <div key={v} className="sg-swatch"><i style={{ background: `var(${v})` }} /><div><b>{v.replace('--', '')}</b><span className="ds-meta">{d}</span></div></div>)}</div>
      </Section>
      <Section title="Clinical categories (always paired with their icon)">
        <div className="sg-grid">{Object.entries(CATEGORY).map(([k, c]) => <div key={k} className="sg-swatch"><i style={{ background: c.color, display: 'grid', placeItems: 'center', color: 'var(--surface-1)' }}><Icon name={c.icon} size={22} /></i><div><b>{c.label}</b><code>{k}</code></div></div>)}</div>
      </Section>

      <h2>Typography</h2>
      <div className="sg-demo sg-type">
        <div className="ds-overline">Overline · 11.5 / semibold / uppercase</div>
        <h1>Heading 1 · page titles</h1>
        <h2 style={{ margin: 0, padding: 0, border: 0 }}>Heading 2 · panel titles</h2>
        <h3 style={{ margin: 0 }}>Heading 3 · card and station titles</h3>
        <p style={{ fontSize: 'var(--fs-md)' }}>Body 14.5 · IBM Plex Sans. Lateral medullary infarction spares the pyramids, so there is no weakness.</p>
        <p className="ds-meta">Meta 12.5 · captions, sources, secondary facts</p>
        <p>Numbers use tabular figures: <b style={{ fontVariantNumeric: 'tabular-nums' }}>12 · 345 · 6,789 mm</b> · keyboard <Kbd>Scroll</Kbd></p>
      </div>

      <h2>Iconography</h2>
      <p className="ds-lead">Drawn for NeuroLoc: 24 px grid, 1.75 px stroke, round caps. Icons inherit the text colour.</p>
      <div className="sg-icons">{ICON_NAMES.map(n => <div key={n}><Icon name={n} size={22} /><span>{n}</span></div>)}</div>

      <h2>Components</h2>
      <div className="sg-cols">
        <Section title="Buttons">
          <div className="sg-demo">
            <div className="sg-row"><Button variant="primary" iconRight="arrow-right">Primary</Button><Button>Secondary</Button><Button variant="ghost">Ghost</Button></div>
            <div className="sg-row"><Button variant="danger" icon="cut">Cut here</Button><Button variant="link" iconRight="arrow-right">Link action</Button><Button size="sm" icon="plus">Small</Button></div>
            <div className="sg-row"><IconButton icon="help" label="Help" /><IconButton icon="tag" label="Names" pressed /><IconButton icon="sun" label="Theme" variant="secondary" /></div>
          </div>
        </Section>
        <Section title="Selection">
          <div className="sg-demo">
            <Segmented label="Demo" value={seg} onChange={setSeg} options={[{ value: 'a', label: 'Syndromes' }, { value: 'b', label: 'Place' }, { value: 'c', label: 'Peripheral' }]} />
            <Tabs label="Demo tabs" value={tab} onChange={setTab} items={[{ value: 'x', label: 'The patient' }, { value: 'y', label: 'On MRI' }, { value: 'z', label: 'Notes', count: 3 }]} />
            <div className="ds-chips"><Chip selected={chip} onClick={() => setChip(!chip)}>Toggle chip</Chip><Chip color="var(--c-sensory)" selected>Sensory</Chip><Chip icon="eye" color="var(--c-eye)">Eyes</Chip></div>
          </div>
        </Section>
        <Section title="Inputs">
          <div className="sg-demo">
            <SearchInput value={q} onChange={setQ} placeholder="Search syndromes…" />
            <Slider label="Radius" value={sl} min={1} max={20} step={0.5} onChange={setSl} format={v => `${v.toFixed(1)} mm`} />
            <Switch checked={sw} onChange={setSw} label="Predict first" />
          </div>
        </Section>
        <Section title="Status">
          <div className="sg-demo">
            <div className="sg-row"><Tag>Neutral</Tag><Tag tone="accent">Ischemic</Tag><Tag tone="lesion" icon="lesion">Lesion</Tag><Tag tone="success" icon="check">Mastered</Tag><Tag tone="warning">Irritative</Tag><Badge>4</Badge></div>
            <Progress value={62} label="Demo" />
            <div className="sg-row"><Swatch color="var(--c-motor)" /><Swatch color="var(--c-sensory)" shape="dot" /><Swatch color="var(--c-coord)" shape="bar" /></div>
          </div>
        </Section>
        <Section title="Stepper">
          <div className="sg-demo"><Stepper count={7} index={step} onChange={setStep} /></div>
        </Section>
        <Section title="Callouts">
          <Callout title="Info">Neutral explanation or tip.</Callout>
          <Callout tone="clinical" title="Clinical rule">Crossed findings localize to the brainstem.</Callout>
          <Callout tone="warning" title="Caution">Schematic model; correlate with imaging.</Callout>
        </Section>
        <Section title="Lists">
          <div className="sg-demo" style={{ gap: 4 }}>
            <GroupHeader title="Brainstem" count={19} open={grp} onClick={() => setGrp(!grp)} />
            {grp && <><ListItem title="Corticospinal tract" meta="Voluntary movement of limbs and trunk" color="var(--c-motor)" /><ListItem title="Lateral medulla" meta="Wallenberg" icon="lesion" color="var(--lesion)" selected /><ListItem title="Compact row" compact /></>}
          </div>
        </Section>
        <Section title="Cards and empty states">
          <Card icon="lesion" tone="lesion" eyebrow="Lesion" title="Left lateral medulla">Card with a tone, icon and eyebrow.</Card>
          <EmptyState icon="lesion" title="Choose a syndrome">Empty states explain what to do next.</EmptyState>
        </Section>
        <Section title="3D toolbar (on the dark stage)">
          <div className="stage-sample"><div className="ds-toolbar" style={{ display: 'inline-flex' }}><IconButton icon="tag" label="Names" pressed /><IconButton icon="pause" label="Pause" /><span className="ds-toolbar__sep" /><select aria-label="View demo" defaultValue=""><option value="" disabled>View</option><option>Left side</option></select><IconButton icon="reset" label="Reset" /></div></div>
        </Section>
      </div>

      <h2>Spacing, shape and motion</h2>
      <div className="sg-demo">
        <div className="sg-row">{[1, 2, 3, 4, 5, 6, 8, 10].map(n => <div key={n} style={{ display: 'grid', gap: 4, justifyItems: 'center' }}><i style={{ display: 'block', width: `var(--s-${n})`, height: `var(--s-${n})`, background: 'var(--accent)', borderRadius: 2 }} /><code className="ds-meta">s-{n}</code></div>)}</div>
        <div className="sg-row">{['xs', 'sm', 'md', 'lg', 'xl', 'pill'].map(r => <div key={r} style={{ width: 64, height: 40, border: '1px solid var(--border-strong)', borderRadius: `var(--r-${r})`, display: 'grid', placeItems: 'center' }} className="ds-meta">{r}</div>)}</div>
        <p className="ds-meta">Motion: 120 ms (hover), 200 ms (state change), 320 ms (enter); ease-out curve; all motion off when the device asks for reduced motion.</p>
      </div>
    </div>
  );
}
