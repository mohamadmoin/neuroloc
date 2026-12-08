import { useState } from 'react';
import type { ClinicalPicture, Finding } from '../model/findings';
import { BodyMap } from './BodyMap';
import { EyeGrid } from './EyeGrid';
import { VisualFields } from './VisualFields';
import { CATEGORY, Icon } from '../design/Icon';
import type { CSSProperties } from 'react';

const short = (t: string) => t.split(' — ')[0].replace(/\s*\(.*?\)\s*$/, '');

/** A visual summary of what the patient has: pictures first, short chips, details on demand. */
export function PatientCard({ pic, onHover }: { pic: ClinicalPicture; onHover?: (f: Finding | null) => void }) {
  const [open, setOpen] = useState<string | null>(null);
  const main = pic.findings.filter(f => !f.minor);
  const hasBody = pic.body.umn.L.size + pic.body.umn.R.size + pic.body.lmn.L.size + pic.body.lmn.R.size + pic.body.pt.L.size + pic.body.pt.R.size + pic.body.dc.L.size + pic.body.dc.R.size + pic.body.ataxia.L.size + pic.body.ataxia.R.size > 0;
  const hasEye = main.some(f => f.category === 'eye' || /Horner/.test(f.text));
  const hasVis = pic.visual.lost.L.length + pic.visual.lost.R.length > 0;
  return (
    <div className="pcard-sum">
      {!main.length && <p className="ds-meta">No deficit: this lesion misses every modeled pathway (a clinically silent area).</p>}
      <div className="pics">
        {hasBody && <div className="pic"><BodyMap map={pic.body} /></div>}
        {hasEye && <div className="pic"><h5>Eyes · 9 gaze positions</h5><EyeGrid st={pic.eye} /></div>}
        {hasVis && <div className="pic"><h5>Visual fields</h5><VisualFields v={pic.visual} /></div>}
      </div>
      <div className="fchips">
        {main.map(f => (
          <div key={f.id} className={`fchip ${open === f.id ? 'open' : ''}`} style={{ '--cat': (CATEGORY[f.category] ?? CATEGORY.other).color } as CSSProperties} onMouseEnter={() => onHover?.(f)} onMouseLeave={() => onHover?.(null)}>
            <button aria-expanded={open === f.id} title={(CATEGORY[f.category] ?? CATEGORY.other).label} onClick={() => setOpen(open === f.id ? null : f.id)}><span className="ic" aria-hidden><Icon name={(CATEGORY[f.category] ?? CATEGORY.other).icon} size={15} /></span>{short(f.text)}</button>
            {open === f.id && <div className="fx"><p>{f.text}</p><p className="why"><b>Why:</b> {f.why}</p></div>}
          </div>
        ))}
      </div>
      {main.length > 0 && <p className="tiny-note">Tap a finding to see why it happens. Hover to light up the structure.</p>}
    </div>
  );
}
