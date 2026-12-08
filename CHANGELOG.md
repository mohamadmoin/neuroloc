# Changelog

All notable changes. Versions follow [semver](https://semver.org); each version has a git tag and a GitHub Release.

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
