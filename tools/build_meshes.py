"""Build NeuroLoc 3D brain assets from open atlases.

Sources (all in MNI space):
  * fsaverage6 pial surfaces (FreeSurfer; Fischl 1999) + sulcal depth
  * Destrieux 2009 gyral/sulcal parcellation (fsaverage5 -> fsaverage6 by exact vertex nesting + NN)
  * Harvard-Oxford subcortical atlas (FSL), 1 mm, maxprob thr25
  * AAL3v1 1 mm (Rolls et al. 2020): cerebellum, thalamic nuclei, red nucleus, substantia nigra

Output: public/assets/brain.dat + public/assets/brain.json
Run:   .venv-assets/Scripts/python tools/build_meshes.py
"""
import glob, json, os
import numpy as np
import nibabel as nib
import trimesh
import fast_simplification
from scipy import ndimage
from scipy.spatial import cKDTree
from skimage import measure
from nilearn import datasets, surface

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CACHE = os.path.join(ROOT, '_asset_cache')
OUT = os.path.join(ROOT, 'public', 'assets')
os.makedirs(OUT, exist_ok=True)

blob = bytearray()
manifest = {'meshes': [], 'sources': [
    'fsaverage6 (FreeSurfer, Fischl et al. 1999)',
    'Destrieux et al. 2010 sulco-gyral parcellation',
    'Harvard-Oxford subcortical atlas (FSL; Makris, Kennedy et al.)',
    'AAL3 (Rolls, Huang, Lin, Feng, Joliot 2020, NeuroImage 206:116189)']}


def align4():
    while len(blob) % 4:
        blob.append(0)


def add_array(arr):
    align4()
    off = len(blob)
    blob.extend(np.ascontiguousarray(arr).tobytes())
    return off


def add_mesh(name, verts, faces, group, side='M', attrs=None, meta=None):
    verts = np.asarray(verts, np.float32)
    faces = np.asarray(faces, np.uint32)
    entry = {'name': name, 'group': group, 'side': side,
             'vertexCount': int(len(verts)), 'indexCount': int(faces.size),
             'position': add_array(verts), 'index': add_array(faces.ravel()), 'attrs': {}}
    for k, (arr, dtype) in (attrs or {}).items():
        entry['attrs'][k] = {'offset': add_array(np.asarray(arr, dtype)), 'type': np.dtype(dtype).name}
    if meta:
        entry.update(meta)
    manifest['meshes'].append(entry)
    print(f'{name:28s} v={len(verts):6d} f={len(faces):6d}')


# ------------------------------------------------------------------ cortex
f5 = datasets.fetch_surf_fsaverage('fsaverage5', data_dir=CACHE)
f6 = datasets.fetch_surf_fsaverage('fsaverage6', data_dir=CACHE)
des = datasets.fetch_atlas_surf_destrieux(data_dir=CACHE)
manifest['destrieuxLabels'] = [l.decode() if isinstance(l, bytes) else str(l) for l in des['labels']]

for hemi, side in (('left', 'L'), ('right', 'R')):
    pial = surface.load_surf_mesh(f6[f'pial_{hemi}'])
    sph6 = surface.load_surf_mesh(f6[f'sphere_{hemi}']).coordinates
    sph5 = surface.load_surf_mesh(f5[f'sphere_{hemi}']).coordinates
    lab5 = np.asarray(des[f'map_{hemi}']).astype(np.int32)
    _, nn = cKDTree(sph5).query(sph6)
    lab6 = lab5[nn]
    lab6[:len(lab5)] = lab5
    sulc = np.asarray(surface.load_surf_data(f6[f'sulc_{hemi}']), np.float32)
    sulc_u8 = np.clip((sulc + 2.0) / 4.0 * 255, 0, 255).astype(np.uint8)  # 0 = gyral crown, 255 = deep sulcus
    add_mesh(f'cortex_{side}', pial.coordinates, pial.faces, 'cortex', side,
             attrs={'label': (lab6, np.uint8), 'sulc': (sulc_u8, np.uint8)})

# ------------------------------------------------------------------ volumes
ho = nib.load(glob.glob(os.path.join(CACHE, 'fsl', '**', 'HarvardOxford-sub-maxprob-thr25-1mm.nii.gz'), recursive=True)[0])
aal = nib.load(os.path.join(CACHE, 'aal_3v2', 'AAL3', 'AAL3v1_1mm.nii'))
H = np.asarray(ho.dataobj).astype(np.int32)
A = np.asarray(aal.dataobj).astype(np.int32)


def volume_mesh(mask, affine, sigma=1.0, target_faces=6000, taubin=12):
    if mask.sum() < 4:
        raise ValueError('empty mask')
    m = np.pad(mask.astype(np.float32), 3)
    m = ndimage.gaussian_filter(m, sigma)
    v, f, _, _ = measure.marching_cubes(m, 0.5)
    v -= 3
    v = nib.affines.apply_affine(affine, v)
    mesh = trimesh.Trimesh(v, f, process=True)
    # keep the largest components (drop specks)
    comps = mesh.split(only_watertight=False)
    comps = sorted(comps, key=lambda c: -len(c.faces))
    keep = [c for c in comps if len(c.faces) > 0.05 * len(comps[0].faces)]
    mesh = trimesh.util.concatenate(keep)
    trimesh.smoothing.filter_taubin(mesh, lamb=0.5, nu=-0.53, iterations=taubin)
    if len(mesh.faces) > target_faces:
        vv, ff = fast_simplification.simplify(mesh.vertices.astype(np.float32), mesh.faces.astype(np.int64),
                                              target_reduction=1 - target_faces / len(mesh.faces))
        mesh = trimesh.Trimesh(vv, ff, process=True)
    # marching cubes in a negative-determinant affine flips winding; fix orientation
    if np.linalg.det(affine[:3, :3]) < 0:
        mesh.faces = mesh.faces[:, ::-1]
    mesh.fix_normals()
    return mesh.vertices, mesh.faces


HO_STRUCT = {  # name: (left label, right label)
    'thalamus': (4, 15), 'caudate': (5, 16), 'putamen': (6, 17), 'pallidum': (7, 18),
    'hippocampus': (9, 19), 'amygdala': (10, 20), 'accumbens': (11, 21), 'lateral_ventricle': (3, 14)}
for name, (l, r) in HO_STRUCT.items():
    for lab, side in ((l, 'L'), (r, 'R')):
        tf = 5000 if name in ('lateral_ventricle', 'thalamus', 'caudate', 'putamen') else 3000
        v, f = volume_mesh(H == lab, ho.affine, sigma=1.0, target_faces=tf)
        add_mesh(f'{name}_{side}', v, f, 'subcortical', side)

# brainstem reference (not normally shown; used to calibrate the procedural brainstem)
v, f = volume_mesh(H == 8, ho.affine, sigma=1.2, target_faces=6000)
add_mesh('brainstem_atlas', v, f, 'reference', 'M')

# cerebellum from AAL3
cb_L = np.isin(A, list(range(95, 112, 2)))
cb_R = np.isin(A, list(range(96, 113, 2)))
verm = np.isin(A, list(range(113, 121)))
for nm, mask, side in (('cerebellum_L', cb_L, 'L'), ('cerebellum_R', cb_R, 'R'), ('vermis', verm, 'M')):
    v, f = volume_mesh(mask, aal.affine, sigma=1.0, target_faces=9000 if side != 'M' else 4000, taubin=8)
    add_mesh(nm, v, f, 'cerebellum', side)

# deep nuclei & thalamic nuclei from AAL3
AAL_NUC = {
    'thal_AV': (121, 122), 'thal_LP': (123, 124), 'thal_VA': (125, 126), 'thal_VL': (127, 128),
    'thal_VPL': (129, 130), 'thal_IL': (131, 132), 'thal_MD': ((135, 137), (136, 138)),
    'thal_LGN': (139, 140), 'thal_MGN': (141, 142), 'thal_pulvinar': ((143, 145, 147, 149), (144, 146, 148, 150)),
    'red_nucleus': (165, 166), 'substantia_nigra': ((161, 163), (162, 164))}
for name, (l, r) in AAL_NUC.items():
    for lab, side in ((l, 'L'), (r, 'R')):
        labs = lab if isinstance(lab, tuple) else (lab,)
        try:
            v, f = volume_mesh(np.isin(A, labs), aal.affine, sigma=0.7, target_faces=1200, taubin=6)
        except Exception as e:
            print('skip', name, side, e)
            continue
        add_mesh(f'{name}_{side}', v, f, 'nuclei', side)

with open(os.path.join(OUT, 'brain.dat'), 'wb') as fh:
    fh.write(blob)
# uncompressed size: servers may gzip brain.dat, so Content-Length cannot be used for the loading progress bar
manifest['bytes'] = len(blob)
with open(os.path.join(OUT, 'brain.json'), 'w') as fh:
    json.dump(manifest, fh)
print('total MB', len(blob) / 1e6)
