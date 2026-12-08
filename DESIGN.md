# NeuroLoc Design System (NDS) — playbook

**Version 1.0.0** · app 2.0.0 · see `CHANGELOG.md` for releases

NeuroLoc should feel like a precise clinical instrument: calm, legible, and quick to understand without a tutorial. This playbook covers how the interface looks and behaves, and why. The living version, with every component rendered from the real code, is in the app under **Course → Design system** (`#design`).

---

## 1. Principles

1. **Anatomy first.** The 3D specimen, body map, eye grid and visual fields carry the explanation. Text annotates them and never replaces them.
2. **One thing at a time.** Each view has one primary action, one highlighted step and one lesion. Everything else is revealed on demand (tabs, "why?", collapsible details).
3. **Colour is meaning.** Accent means "you can act on this". Red means damage. Category colours mean clinical systems. No colour is decorative.
4. **Same job, same component.** A list of choices is always a `ListItem`, a mutually exclusive view switch is always a `Segmented` control, and so on. People learn the interface once.
5. **Accessible by default.** Text meets WCAG AA (4.5:1) in both themes, focus rings are always visible, every icon-only button has a label, and touch targets are at least 36 px (44 px on phones).

## 2. Voice

- Clinical, precise and calm. Write the way a good attending teaches at the bedside.
- Lead with the answer ("Right hemiparesis"), then the reason ("corticospinal fibers cut above the decussation").
- Use sentence case and short labels. No exclamation marks, emoji or marketing words.
- Say sides from the **patient's** point of view ("patient's right"). Name the convention wherever a picture could be read either way (body map, MRI).

## 3. Tokens (`src/design/tokens.css`)

Every colour, size and duration comes from a token. Components never use raw values. The only exceptions are the always-dark 3D stage and anatomical drawings.

| Group | Tokens | Notes |
|---|---|---|
| Surfaces | `--color-bg`, `--surface-1/2/3`, `--surface-overlay` | 1 = panels, 2 = cards and inputs, 3 = hover, tracks, insets |
| Borders | `--border`, `--border-strong` | |
| Text | `--text-1` (primary), `--text-2` (secondary), `--text-3` (captions) | All ≥ 4.5:1 on every surface in both themes |
| Interaction | `--accent`, `--accent-hover`, `--accent-ink`, `--accent-soft`, `--accent-line`, `--focus-ring` | |
| Status | `--lesion`, `--success`, `--warning`, `--highlight` (+ `-soft`) | `--lesion` is reserved for damage |
| Clinical categories | `--c-motor`, `--c-sensory`, `--c-cranial`, `--c-eye`, `--c-visual`, `--c-coord`, `--c-movement`, `--c-cognitive`, `--c-autonomic` | Always paired with the category icon (`CATEGORY` in `Icon.tsx`) |
| Type | `--font-sans` (IBM Plex Sans), `--fs-caption … --fs-h1`, weights, `--lh-*` | Tabular figures for numbers |
| Space | `--s-1 … --s-10` (4 px grid) | |
| Shape | `--r-xs … --r-pill`, `--control-sm/md/lg` | |
| Elevation | `--e-1/2/3` | Cards are flat; only overlays and floating toolbars lift |
| Motion | `--t-fast` 120 ms, `--t-base` 200 ms, `--t-slow` 320 ms, `--ease` | Set to 0 when the OS asks for reduced motion |

**Themes.** Light is the default. The top-bar button cycles light → dark → follow the device; the choice is stored per device only after the user clicks it. The 3D stage stays dark in every theme, so anatomy reads the same everywhere. Light-theme accent, status and category colours are darker, so they keep AA contrast on white.

## 4. Iconography (`src/design/Icon.tsx`)

- Custom set drawn on a 24 px grid with a 1.75 px stroke, round caps and joins, and `currentColor`.
- Icons are never replaced with emoji, text arrows (← → ▲ ▼) or symbols (✂ ×).
- An icon that is the only content of a button needs a label (`IconButton label=…`).
- Clinical category icons: motor (flexed arm), sensory (hand), cranial (face), eye, visual (half-field disc), coordination (balance), movement (wave), cognitive (speech), autonomic (pulse).

## 5. Components (`src/design/ui.tsx`)

| Need | Use | Rules |
|---|---|---|
| An action | `Button` primary / secondary / ghost / danger / link | One primary per view. `danger` only for lesion actions (Cut here). |
| An icon-only action | `IconButton` (ghost, secondary, glass) | Always has `label`. `glass` and `.ds-toolbar` go on the 3D stage. |
| Switch between views of one thing | `Segmented` | 2–4 options, short labels |
| Sections of one object | `Tabs` | Underline style; icons optional |
| Filters / overlays | `Chip` | Toggle state uses `aria-pressed` |
| Status labels | `Tag`, `Badge` | `Badge` only for counts |
| Panel title | `PanelHeader` | Eyebrow (area) + title + one-sentence subtitle; optional back and colour bar |
| Group inside a panel | `Section` | Overline title |
| Choosing from a list | `ListItem` (+ `GroupHeader`) | Colour bar = category or system; `compact` for dense lists |
| Contained content | `Card` | Tone `lesion` for damage; no card inside a card |
| Explanations and rules | `Callout` info / clinical / warning / lesion / success | Short |
| Settings | `Switch`, `Slider`, `Field`, `SearchInput` | Labels are always visible |
| Steps | `Stepper` | Current step uses `--highlight`, matching the 3D marker |
| Nothing selected yet | `EmptyState` | Says what to do next |
| Dialogs | `.ds-scrim` + `.ds-dialog` | Close button, click outside to close |

## 6. Layout

- **3D areas** (Pathways, Vessels, MRI, Lesion Lab): left control panel (340 px), the 3D stage, and an optional right results panel (420 px). Below 980 px they stack as stage, then controls, then results, with the stage pinned at the top.
- **Reading areas** (Practice, Course): centred page, max 1180 px.
- The top bar has a logo, six areas with icons (icons only on phones, except the active one), theme and help.

## 7. Clinical visual conventions

- **Body map:** the figure faces the viewer, so the patient's right is on your left. It is labelled **R / L** and summarised in words ("Weak: patient's RIGHT side").
- **MRI:** radiological convention, so the patient's right is on screen left. The R / L markers are always shown.
- **Eye grid:** examiner's view of the nine gaze positions.
- **3D:** lesion = red, the interrupted segment beyond a cut = dark grey, the current station = yellow marker.

## 8. Do and don't

- **Do:** show the picture before the paragraph; use the category colour with its icon; keep one primary button per view; write sides from the patient's point of view.
- **Don't:** use colour for decoration; use red for anything but damage; nest cards; add emoji; hard-code colours in components.

## 9. Versioning

- **App version:** `package.json` uses semver. Major = navigation or design-language change, minor = new feature or content, patch = fix. It is shown in the help dialog and on the design page.
- **Design system version:** `DS_VERSION` in `src/design/version.ts` and the header of this file. Bump it whenever tokens or component APIs change.
- **Each release:** add a `CHANGELOG.md` entry, tag `vX.Y.Z` on `main`, and publish a GitHub Release. Every tag is a restorable backup (`git checkout vX.Y.Z`).
- **Checks before a release:** `npx tsc --noEmit -p .`, `npx vitest run` (syndromes, laterality), and a contrast audit across all views in both themes.
