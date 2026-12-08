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

## Licence and credits
- **Code:** MIT (see `LICENSE`).
- **Brain data:** derived from FreeSurfer fsaverage6 + Destrieux, the Harvard–Oxford atlas, AAL3 and the ICBM 2009 MNI152 template. Each keeps its own licence; see [`THIRD_PARTY_NOTICES.md`](THIRD_PARTY_NOTICES.md).
- **Clinical text:** written for this project in our own words, with citations for further reading. Nothing is copied from the cited books or UpToDate.
- **Use:** free and non-commercial. For education only; it is not a clinical decision tool.
