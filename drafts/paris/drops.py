import json, shutil
from pathlib import Path
import shoot, make
tool = make.programs(); module, plan = make.load(Path(make.__file__).parent / 'scenes/watercolor/1-wet-in-wet.py', [])
s = make.build(module, plan, tool); files = make.frames(make.replay(s.json(), tool))
if s.rolls_s: files = files[1:]
dest = Path('/mnt/localssd/speed/frames/drops'); shutil.rmtree(dest, ignore_errors=True); dest.mkdir()
for k, f in enumerate(files): shutil.copy(f, dest / f'{k:04}.png')
(dest / 'pen.json').write_text(json.dumps([[st['start_s'] - s.rolls_s, [p[:4] for p in st['samples']], 1] for st in s.strokes]))
print(len(files), [(round(st['start_s'], 2), round(st['samples'][0][1]), st['brush']['preset']) for st in s.strokes])
