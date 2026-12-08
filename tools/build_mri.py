"""Export the MNI152 T1 template (2 mm) + AAL3 labels resampled to the same grid -> public/assets/mri.dat/.json"""
import json, os
import numpy as np, nibabel as nib
from nilearn import datasets, image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, '_asset_cache'); OUT = os.path.join(ROOT, 'public', 'assets')
t1 = datasets.load_mni152_template(resolution=2)
aal = datasets.fetch_atlas_aal(data_dir=CACHE)
lab = image.resample_to_img(aal['maps'], t1, interpolation='nearest')
T = np.asarray(t1.dataobj, dtype=np.float32)
lo, hi = np.percentile(T[T > 0], [1, 99.5])
T8 = np.clip((T - lo) / (hi - lo) * 255, 0, 255).astype(np.uint8)
L = np.asarray(lab.dataobj).astype(np.int32)
idx = [int(i) for i in aal['indices']]
remap = np.zeros(L.max() + 1, np.uint8)
names = ['']
for k, (i, n) in enumerate(zip(idx, aal['labels'])):
    if i == 0: continue
    if i <= L.max(): remap[i] = len(names)
    names.append(n)
L8 = remap[L]
# store x-fastest (C order on (z,y,x) -> transpose)
blob = np.ascontiguousarray(T8.transpose(2, 1, 0)).tobytes() + np.ascontiguousarray(L8.transpose(2, 1, 0)).tobytes()
open(os.path.join(OUT, 'mri.dat'), 'wb').write(blob)
json.dump({'shape': list(T8.shape), 'affine': t1.affine.tolist(), 'labels': names}, open(os.path.join(OUT, 'mri.json'), 'w'))
print('shape', T8.shape, 'affine', t1.affine.tolist(), 'labels', len(names), 'bytes', len(blob))
