# Changelog

All notable changes. Versions follow [semver](https://semver.org); each version has a git tag and a GitHub Release.

## 2.0.2 — Light by default

### Changed
- **Light theme is the default.** The theme button cycles light → dark → follow the device, and the choice is saved only when the user clicks it. Before, every visit saved "follow device", which overrode any default.
- **The 3D stage stays dark in both themes, by design.** Tested against a light background: the see-through brain, the moving signals and the lesion markers lose contrast.

### Fixed
- **Body map summary:** spinal levels ("below T8") are used only for spinal cord and root lesions; brain lesions are described by limb ("RIGHT leg").
- **`npm run audit:contrast`** failed to start (wrong module path).

## 2.0.1 — Accuracy pass and loading fix

### Fixed
- **Loading bar showed "5.1 / 2.8 MB":** GitHub Pages compresses the brain file, so the server's size was the compressed one. The real size is now stored in `brain.json`, and the bar never shows more than 100%.
- **Pure motor lacune:** it also reached the VL thalamus and listed ataxia. It is now an elongated capsular lesion that gives face, arm and leg weakness only.
- **Hemiballismus (subthalamic nucleus):** the lesion grazed the corticobulbar fibers and added facial weakness. It now gives pure hemiballismus.
- **Gait ataxia** is no longer reported as a finding when the legs are weak (paraplegia, hemisection). It is marked as not assessable.
- **Body map summary:** describes each side precisely: crossed face and body signs, sensory levels ("RIGHT leg, below T9"), limbs for brain lesions, and ataxia masked by weakness.
- **Four more text corrections** from a systematic sweep of the same error types: thoracic watershed level, azygos ACA wording, P1 vs P2 thalamic branches, and abducens fascicle vs nucleus.

### Added
- **Purity test:** every named syndrome is checked against its own textbook note, and any extra sign fails the test unless it was reviewed (reasons are listed in `tests/purity.test.ts`).
- **Side-summary tests** for Wallenberg, Brown-Séquard, left MCA and ACA.

## 2.0.0 — Design system and redesign

### Added
- **NeuroLoc Design System 1.0:**
  - tokens for colour, type, space, shape, elevation and motion;
  - a custom icon set;
  - components: Button, IconButton, Segmented, Tabs, Chip, Tag, Badge, PanelHeader, Section, Card, ListItem, GroupHeader, Callout, Switch, Slider, SearchInput, Stepper, Progress, EmptyState and dialog;
  - the `DESIGN.md` playbook;
  - a living style guide in the app (Course → Design system).
- **Light/dark theme switch** (follows the device by default).
- **Laterality audit** (`tests/laterality.test.ts`): every one-sided syndrome is checked against the textbook side rules.
- **Body map side summary** ("Weak: patient's RIGHT side") with large R/L markers.
- **Version** shown in the help dialog.

### Changed
- **Emoji and text-glyph icons replaced** with drawn icons. Finding chips now use the category icon and colour.
- **Top bar:** icon navigation, theme and help buttons.
- **3D toolbar:** name and signal toggles, view menu, reset.
- **Panels:** Pathways, Vessels, MRI, Lesion Lab and results rebuilt on the components (panel headers, list rows, stepper, cards, tabs, switches, sliders).
- **Contrast:** every view meets WCAG AA (4.5:1) in both themes, checked automatically; light-theme accent, status and category colours are darker; 3D name labels are more opaque.
- **Help:** redesigned dialog with five clickable steps.

### Fixed
- **Scientific review of all teaching text.** Ten corrections:
  - Cold-caloric flashcard: the adducting eye was mislabelled.
  - PPRF vs abducens nucleus: only a nuclear lesion resists vestibular reflexes.
  - Thalamogeniculate arteries arise from P2, not P1.
  - Azygos ACA definition.
  - Mid-thoracic (not upper thoracic) cord watershed.
  - Stapedius is supplied by the facial motor root, not the nervus intermedius.
  - Central-cord sacral sparing is explained by spinothalamic lamination only.
  - The GCS total in the coma case now adds up.
  - Wording of the optic-tract hemianopia.
  - Wording of the brainstem crossed-signs card.
- **Body map data:** bulbar muscles with bilateral cortical supply (palate, pharynx, larynx, jaw) are marked as upper-motor-neuron weak only in pseudobulbar palsy (bilateral lesions), not after a one-sided lesion.

## 1.0.0 — First public version
- Pathways with stations and "Cut here".
- Vessels with territories and occlusion preview.
- MRI slices with names, territories, tracts and lesion overlay.
- Lesion Lab with 119 syndromes, free lesion placement and the peripheral nervous system.
- Cases, spaced-repetition flashcards, roadmap and syndrome library.
- GitHub Pages deployment; MIT code licence and third-party data notices.
