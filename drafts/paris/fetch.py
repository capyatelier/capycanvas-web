import json, shutil, sys, time, urllib.parse, urllib.request
from pathlib import Path
UA = {'User-Agent': 'art-research-script/1.0'}
folder = Path(sys.argv[1])
for name in sys.argv[2:]:
    q = {'action': 'query', 'format': 'json', 'titles': 'File:' + name, 'prop': 'imageinfo', 'iiprop': 'url|size'}
    with urllib.request.urlopen(urllib.request.Request('https://commons.wikimedia.org/w/api.php?' + urllib.parse.urlencode(q), headers=UA), timeout=60) as r:
        info = next(iter(json.load(r)['query']['pages'].values()))['imageinfo'][0]
    to = folder / name.split('Project-')[-1].replace(' ', '_')
    if not to.exists() or to.stat().st_size != info['size']:
        with urllib.request.urlopen(urllib.request.Request(info['url'], headers=UA), timeout=600) as r, open(to, 'wb') as f:
            shutil.copyfileobj(r, f, 1 << 20)
    print(to, info['width'], info['height'], to.stat().st_size, flush=True)
    time.sleep(3)
