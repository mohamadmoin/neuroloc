# Third-party data and notices

NeuroLoc is a free, non-commercial teaching tool. It is **not** a medical device and must not be used for clinical decisions.

The two data files the app loads, `public/assets/brain.dat` and `public/assets/mri.dat` (plus their `.json` manifests), are **modified derivatives** of the datasets below. They were converted, resampled, decimated and re-encoded by `tools/*.py`. Each source keeps its own licence, and the derived files are distributed under the same terms.

| Data in NeuroLoc | Source | Licence / terms |
|---|---|---|
| Cortical surface (pial, sulcal depth) and gyral labels | FreeSurfer **fsaverage6** with the **Destrieux** `aparc.a2009s` parcellation (Fischl 2012; Destrieux et al. 2010) | FreeSurfer Software License v1.0. Part B is reproduced in [`licenses/FreeSurfer-PartB.txt`](licenses/FreeSurfer-PartB.txt) as the licence requires. |
| Subcortical structures (caudate, putamen, pallidum, thalamus, hippocampus, amygdala, ventricles, brainstem) | **Harvard–Oxford subcortical atlas**, distributed with FSL (Desikan et al. 2006; Frazier et al. 2005; Makris et al. 2006; Goldstein et al. 2007) | CC BY-SA 4.0 (https://creativecommons.org/licenses/by-sa/4.0/), per the current FSL licence page. The derived meshes are shared under the same licence. |
| Thalamic nuclei, red nucleus, substantia nigra, cerebellum; MRI region labels | **AAL3 v2** (Rolls, Huang, Lin, Feng & Joliot 2020, NeuroImage 206:116189), Neurofunctional Imaging Group (GIN), Bordeaux | GNU General Public Licence (stated by the authors since release 3v2, April 2024). The GPL text is in [`licenses/GPL-3.0.txt`](licenses/GPL-3.0.txt). The derived label data is shared under the GPL. |
| MRI slices | **ICBM 2009a nonlinear symmetric T1 template (MNI152)** (Fonov et al. 2009, 2011), via nilearn | Notice below. |

### ICBM 2009 template notice
Copyright (C) 1993–2009 Louis Collins, McConnell Brain Imaging Centre, Montreal Neurological Institute, McGill University.
Permission to use, copy, modify, and distribute this software and its documentation for any purpose and without fee is hereby granted, provided that the above copyright notice appear in all copies. The authors and McGill University make no representations about the suitability of this software for any purpose. It is provided "as is" without express or implied warranty.

### Software bundled in the web app
- React and React DOM: MIT, © Meta Platforms, Inc. and affiliates.
- three.js: MIT, © 2010–2026 three.js authors.
- IBM Plex Sans font: SIL Open Font License 1.1, loaded from Google Fonts.

### Clinical content
All explanations, cases, flashcards and syndrome notes were written for this project in our own words. They cite their sources (textbooks, UpToDate topics, journal articles) by title for further reading. No text, figures or tables are reproduced from those sources. Trademarks and titles are used only to identify the works cited, which do not endorse this project. MGH, McGill, Oxford and GIN do not endorse it either.
