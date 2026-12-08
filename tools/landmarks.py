import numpy as np, nibabel as nib, glob
ho = nib.load(glob.glob('_asset_cache/fsl/**/HarvardOxford-sub-maxprob-thr25-1mm.nii.gz', recursive=True)[0])
aal = nib.load('_asset_cache/aal_3v2/AAL3/AAL3v1.nii')
def vox2mni(img, ijk): return nib.affines.apply_affine(img.affine, ijk)
H = np.asarray(ho.dataobj); A = np.asarray(aal.dataobj)
print('HO shape', H.shape, 'AAL shape', A.shape, aal.affine.diagonal())
bs = np.argwhere(H == 8); P = vox2mni(ho, bs)
print('brainstem bbox', P.min(0), P.max(0))
for z in range(int(P[:,2].max()), int(P[:,2].min())-1, -4):
    s = P[np.abs(P[:,2]-z) < 0.6]
    if len(s): print(f'z={z:4d} x[{s[:,0].min():6.1f},{s[:,0].max():6.1f}] y[{s[:,1].min():6.1f},{s[:,1].max():6.1f}] n={len(s)}')
names = {165:'RedN_L',161:'SNpc_L',129:'VPL_L',139:'LGN_L',141:'MGN_L',121:'AV_L',127:'VL_L',135:'MDm_L',47:'Calcarine_L',83:'Heschl_L',167:'LC_L',75:'Caudate_L',77:'Putamen_L',79:'Pallidum_L',41:'Hippo_L',45:'Amyg_L'}
for v,n in names.items():
    q = vox2mni(aal, np.argwhere(A == v)); print(n, q.mean(0).round(1), q.min(0).round(0), q.max(0).round(0))
cb = vox2mni(aal, np.argwhere((A >= 95) & (A <= 120))); print('cerebellum bbox', cb.min(0), cb.max(0))
for v in (3, 14):
    q = vox2mni(ho, np.argwhere(H == v)); print('HO lat vent', v, q.mean(0).round(1), q.min(0), q.max(0))
