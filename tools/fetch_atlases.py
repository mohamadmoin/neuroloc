import os, sys
from nilearn import datasets
d = os.path.abspath('_asset_cache')
fs6 = datasets.fetch_surf_fsaverage('fsaverage6', data_dir=d); print('fs6', {k: v for k, v in fs6.items() if 'pial' in k or 'sphere' in k or 'infl' in k})
fs5 = datasets.fetch_surf_fsaverage('fsaverage5', data_dir=d); print('fs5 keys', list(fs5.keys()))
des = datasets.fetch_atlas_surf_destrieux(data_dir=d); print('destrieux', len(des['labels']), des['map_left'].shape)
ho = datasets.fetch_atlas_harvard_oxford('sub-maxprob-thr25-1mm', data_dir=d); print('HO', ho['labels'])
hoc = datasets.fetch_atlas_harvard_oxford('cort-maxprob-thr25-1mm', data_dir=d); print('HOc', len(hoc['labels']))
aal = datasets.fetch_atlas_aal(data_dir=d); print('AAL', len(aal['labels']), aal['labels'][-30:])
