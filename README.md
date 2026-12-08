# NeuroLoc — learn neurological localization in 3D

## Run it
```
npm install
npm run dev          # http://localhost:5173 on this PC
```
To open it on a phone or tablet on the same Wi-Fi, use `http://<this PC's IP>:5173`
(the server listens on every network interface). If Windows Firewall asks, allow Node.js on **Private** networks.

## Sections
- **Pathways**: pick a tract and step through its stations. **Cut here** shows the patient's findings and why each one happens.
- **Vessels**: arteries and their territories. Tap one to see the stroke it causes.
- **MRI**: scroll through slices of the MNI152 T1 template, with names, territories and tracts. The same slice cuts the 3D model.
- **Lesion Lab**: named syndromes, or place your own lesion. Shows the body map, eye movements, visual fields and the MRI.
- **Practice / Course**: cases, spaced-repetition review, the 12-week plan and the reading list.

Tests: `npx vitest run` (syndrome regression suite).
Assets are rebuilt with `tools/*.py` and are already built into `public/assets`.

## Online
Every push to `main` builds the site and deploys it to GitHub Pages: https://mohamadmoin.github.io/neuroloc/

## Data and credits
- Cortical surface: FreeSurfer fsaverage6, with the Destrieux 2009 parcellation.
- Subcortical structures: Harvard–Oxford atlas (FSL) and AAL3.
- MRI: ICBM 2009 / MNI152 T1 template (© McConnell Brain Imaging Centre, McGill University).
- Clinical content is written in our own words, with citations to standard texts (Harrison's, Merritt's, UpToDate) and the primary literature.
- For education only. It is not a clinical decision tool.
