/**
 * NDS components. Small, dependency-free, accessible building blocks.
 * Rules (see DESIGN.md): one primary action per view; accent = interactive; --lesion only for damage;
 * clinical categories always use CATEGORY colours and icons; icons come only from <Icon>.
 */
import { ButtonHTMLAttributes, CSSProperties, ReactNode, useId } from 'react';
import { Icon, IconName } from './Icon';

const cx = (...c: (string | false | null | undefined)[]) => c.filter(Boolean).join(' ');

/* ------------------------------------------------------------------ Button */
type BtnVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'link';
export function Button({ variant = 'secondary', size = 'md', icon, iconRight, block, className, children, ...rest }:
  { variant?: BtnVariant; size?: 'sm' | 'md' | 'lg'; icon?: IconName; iconRight?: IconName; block?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cx('ds-btn', `ds-btn--${variant}`, `ds-btn--${size}`, block && 'ds-btn--block', className)} {...rest}>
      {icon && <Icon name={icon} size={size === 'sm' ? 15 : 17} />}
      {children != null && <span>{children}</span>}
      {iconRight && <Icon name={iconRight} size={size === 'sm' ? 15 : 17} />}
    </button>
  );
}

/** Square button with only an icon. `label` is required: it becomes the tooltip and the accessible name. */
export function IconButton({ icon, label, variant = 'ghost', size = 'md', pressed, className, ...rest }:
  { icon: IconName; label: string; variant?: 'ghost' | 'secondary' | 'glass'; size?: 'sm' | 'md'; pressed?: boolean } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cx('ds-iconbtn', `ds-iconbtn--${variant}`, `ds-iconbtn--${size}`, pressed && 'is-on', className)}
      aria-label={label} title={label} aria-pressed={pressed} {...rest}>
      <Icon name={icon} size={size === 'sm' ? 16 : 18} />
    </button>
  );
}

/* ------------------------------------------------------------------ Segmented control (mutually exclusive views) */
export function Segmented<T extends string>({ value, onChange, options, size = 'md', label, block = true }:
  { value: T; onChange: (v: T) => void; options: { value: T; label: string; icon?: IconName }[]; size?: 'sm' | 'md'; label: string; block?: boolean }) {
  return (
    <div className={cx('ds-seg', `ds-seg--${size}`, block && 'ds-seg--block')} role="radiogroup" aria-label={label}>
      {options.map(o => (
        <button key={o.value} type="button" role="radio" aria-checked={value === o.value} className={cx(value === o.value && 'is-on')} onClick={() => onChange(o.value)}>
          {o.icon && <Icon name={o.icon} size={15} />}<span>{o.label}</span>
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Tabs (sections of one object) */
export function Tabs<T extends string>({ value, onChange, items, label }: { value: T; onChange: (v: T) => void; items: { value: T; label: string; icon?: IconName; count?: number }[]; label: string }) {
  return (
    <div className="ds-tabs" role="tablist" aria-label={label}>
      {items.map(i => (
        <button key={i.value} type="button" role="tab" aria-selected={value === i.value} className={cx(value === i.value && 'is-on')} onClick={() => onChange(i.value)}>
          {i.icon && <Icon name={i.icon} size={15} />}<span>{i.label}</span>{i.count != null && <span className="ds-tabs__count">{i.count}</span>}
        </button>
      ))}
    </div>
  );
}

/* ------------------------------------------------------------------ Chip (filters / toggles) and Tag (static label) */
export function Chip({ selected, icon, color, children, className, ...rest }: { selected?: boolean; icon?: IconName; color?: string } & ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button type="button" className={cx('ds-chip', selected && 'is-on', className)} aria-pressed={selected} style={color ? { '--chip-c': color } as CSSProperties : undefined} {...rest}>
      {color && !icon && <i className="ds-swatch" />}
      {icon && <Icon name={icon} size={14} />}
      <span>{children}</span>
    </button>
  );
}
export function Tag({ tone = 'neutral', icon, children }: { tone?: 'neutral' | 'accent' | 'lesion' | 'success' | 'warning'; icon?: IconName; children: ReactNode }) {
  return <span className={cx('ds-tag', `ds-tag--${tone}`)}>{icon && <Icon name={icon} size={13} />}{children}</span>;
}
export function Badge({ children, tone = 'lesion' }: { children: ReactNode; tone?: 'lesion' | 'accent' }) {
  return <span className={cx('ds-badge', `ds-badge--${tone}`)}>{children}</span>;
}
export function Swatch({ color, shape = 'square' }: { color: string; shape?: 'square' | 'dot' | 'bar' }) {
  return <i className={cx('ds-swatch', `ds-swatch--${shape}`)} style={{ '--chip-c': color } as CSSProperties} aria-hidden />;
}

/* ------------------------------------------------------------------ Layout: panel header, section, card */
export function PanelHeader({ eyebrow, title, subtitle, back, color, actions }:
  { eyebrow?: string; title: ReactNode; subtitle?: ReactNode; back?: { label: string; onClick: () => void }; color?: string; actions?: ReactNode }) {
  return (
    <header className="ds-phead" style={color ? { '--phead-c': color } as CSSProperties : undefined}>
      {back && <Button variant="ghost" size="sm" icon="chevron-left" className="ds-phead__back" onClick={back.onClick}>{back.label}</Button>}
      <div className="ds-phead__row">
        <div className="ds-phead__text">
          {eyebrow && <div className="ds-overline">{eyebrow}</div>}
          <h2 className={cx('ds-phead__title', color && 'has-color')}>{title}</h2>
        </div>
        {actions && <div className="ds-phead__actions">{actions}</div>}
      </div>
      {subtitle && <p className="ds-phead__sub">{subtitle}</p>}
    </header>
  );
}

export function Section({ title, aside, children, className }: { title?: ReactNode; aside?: ReactNode; children: ReactNode; className?: string }) {
  return (
    <section className={cx('ds-section', className)}>
      {(title || aside) && <div className="ds-section__head">{title && <h3 className="ds-overline">{title}</h3>}{aside}</div>}
      {children}
    </section>
  );
}

export function Card({ title, eyebrow, icon, tone, actions, children, className, onClose }:
  { title?: ReactNode; eyebrow?: string; icon?: IconName; tone?: 'accent' | 'lesion' | 'success' | 'warning'; actions?: ReactNode; children?: ReactNode; className?: string; onClose?: () => void }) {
  return (
    <div className={cx('ds-card', tone && `ds-card--${tone}`, className)}>
      {(title || eyebrow || onClose) && (
        <div className="ds-card__head">
          {icon && <span className="ds-card__icon"><Icon name={icon} size={17} /></span>}
          <div className="ds-card__titles">{eyebrow && <div className="ds-overline">{eyebrow}</div>}{title && <div className="ds-card__title">{title}</div>}</div>
          {actions}
          {onClose && <IconButton icon="close" label="Close" size="sm" onClick={onClose} />}
        </div>
      )}
      {children}
    </div>
  );
}

/* ------------------------------------------------------------------ Selectable list row */
export function ListItem({ title, meta, color, icon, selected, onClick, trailing = 'chevron', compact }:
  { title: ReactNode; meta?: ReactNode; color?: string; icon?: IconName; selected?: boolean; onClick?: () => void; trailing?: 'chevron' | 'none' | ReactNode; compact?: boolean }) {
  return (
    <button type="button" className={cx('ds-row', selected && 'is-on', compact && 'ds-row--compact')} onClick={onClick} aria-current={selected || undefined}
      style={color ? { '--row-c': color } as CSSProperties : undefined}>
      {color && !icon && <span className="ds-row__bar" aria-hidden />}
      {icon && <span className="ds-row__icon"><Icon name={icon} size={18} /></span>}
      <span className="ds-row__text"><span className="ds-row__title">{title}</span>{meta && <span className="ds-row__meta">{meta}</span>}</span>
      {trailing === 'chevron' ? <Icon name="chevron-right" size={16} className="ds-icon ds-row__chev" /> : trailing === 'none' ? null : trailing}
    </button>
  );
}

/** Collapsible group header used above lists. */
export function GroupHeader({ title, count, open, onClick }: { title: string; count?: number; open: boolean; onClick: () => void }) {
  return (
    <button type="button" className={cx('ds-group', open && 'is-open')} onClick={onClick} aria-expanded={open}>
      <Icon name="chevron-right" size={15} className="ds-icon ds-group__chev" />
      <span className="ds-group__title">{title}</span>
      {count != null && <span className="ds-group__count">{count}</span>}
    </button>
  );
}

/* ------------------------------------------------------------------ Callout */
const CALLOUT_ICON: Record<string, IconName> = { info: 'info', clinical: 'bolt', warning: 'alert', lesion: 'lesion', success: 'check' };
export function Callout({ tone = 'info', title, children, icon }: { tone?: 'info' | 'clinical' | 'warning' | 'lesion' | 'success'; title?: ReactNode; children?: ReactNode; icon?: IconName }) {
  return (
    <div className={cx('ds-callout', `ds-callout--${tone}`)} role={tone === 'warning' ? 'note' : undefined}>
      <Icon name={icon ?? CALLOUT_ICON[tone]} size={17} />
      <div>{title && <div className="ds-callout__title">{title}</div>}{children}</div>
    </div>
  );
}

/* ------------------------------------------------------------------ Form controls */
export function Switch({ checked, onChange, label, disabled, hint }: { checked: boolean; onChange: (v: boolean) => void; label: ReactNode; disabled?: boolean; hint?: string }) {
  const id = useId();
  return (
    <label className={cx('ds-switch', disabled && 'is-disabled')} htmlFor={id} title={hint}>
      <input id={id} type="checkbox" role="switch" checked={checked} disabled={disabled} onChange={e => onChange(e.target.checked)} />
      <span className="ds-switch__track" aria-hidden><span className="ds-switch__thumb" /></span>
      <span className="ds-switch__label">{label}</span>
    </label>
  );
}

export function Slider({ label, value, min, max, step = 1, onChange, format }: { label: string; value: number; min: number; max: number; step?: number; onChange: (v: number) => void; format?: (v: number) => string }) {
  const id = useId();
  return (
    <div className="ds-field">
      <div className="ds-field__row"><label htmlFor={id} className="ds-field__label">{label}</label><output className="ds-field__value" htmlFor={id}>{format ? format(value) : value}</output></div>
      <input id={id} className="ds-range" type="range" min={min} max={max} step={step} value={value} onChange={e => onChange(+e.target.value)}
        style={{ '--fill': `${((value - min) / (max - min)) * 100}%` } as CSSProperties} />
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return <label className="ds-field"><span className="ds-field__label">{label}</span>{children}{hint && <span className="ds-field__hint">{hint}</span>}</label>;
}

export function SearchInput({ value, onChange, placeholder }: { value: string; onChange: (v: string) => void; placeholder: string }) {
  return (
    <div className="ds-search">
      <Icon name="search" size={16} />
      <input type="search" value={value} placeholder={placeholder} aria-label={placeholder} onChange={e => onChange(e.target.value)} />
      {value && <IconButton icon="close" label="Clear search" size="sm" onClick={() => onChange('')} />}
    </div>
  );
}

/* ------------------------------------------------------------------ Stepper (numbered stations) */
export function Stepper({ count, index, onChange, labels }: { count: number; index: number; onChange: (i: number) => void; labels?: string[] }) {
  return (
    <ol className="ds-stepper" aria-label="Stations">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className={cx(i === index && 'is-on', i < index && 'is-past')}>
          <button type="button" onClick={() => onChange(i)} aria-current={i === index ? 'step' : undefined} aria-label={labels?.[i] ?? `Step ${i + 1}`} title={labels?.[i]}>{i + 1}</button>
        </li>
      ))}
    </ol>
  );
}

/* ------------------------------------------------------------------ Misc */
export function Progress({ value, label }: { value: number; label?: string }) {
  return <div className="ds-progress" role="progressbar" aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} aria-label={label}><i style={{ width: `${Math.max(0, Math.min(100, value))}%` }} /></div>;
}
export function EmptyState({ icon, title, children, action }: { icon: IconName; title: string; children?: ReactNode; action?: ReactNode }) {
  return <div className="ds-empty"><span className="ds-empty__icon"><Icon name={icon} size={26} /></span><h3>{title}</h3>{children && <div className="ds-empty__body">{children}</div>}{action}</div>;
}
export function Kbd({ children }: { children: ReactNode }) { return <kbd className="ds-kbd">{children}</kbd>; }
export function Overline({ children }: { children: ReactNode }) { return <div className="ds-overline">{children}</div>; }
