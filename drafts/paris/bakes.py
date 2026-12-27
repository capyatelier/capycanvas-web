import sys; sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from paris import *; import bake
w = {k: laid(v) for k, v in WASHES.items()}; near4 = [laid(BOAT, SKIFF), laid(GARDEN, YARD), laid(ISLAND, ISLE)]
sets = {'city-river': [w['rose'], w['green'], w['ochre'], laid(RIVER)], 'city-rose': [w['rose']], 'city-two': [w['rose'], w['green']], 'city-three': [w['rose'], w['green'], w['ochre']], 'city-near-rose': [*near4, w['rose']], 'city-near-two': [*near4, w['rose'], w['green']]}
s = {k: laid(v) for k, v in SEINE.items()}; sets.update({'seine-rose': [s['rose']], 'seine-two': [s['rose'], s['green']], 'seine-three': [s['rose'], s['green'], s['ochre']]})
for name in sys.argv[1:]: bake.washed(name, sets[name])
