import html, json, shutil, sys
from pathlib import Path
from PIL import Image
sys.path.insert(0, '/mnt/localssd/speed'); sys.dont_write_bytecode = True
from cut import CUTS, frames
HERE = Path('/mnt/localssd/speed'); OUT = HERE / 'page'; esc = html.escape
source = (HERE / 'page.py').read_text(); space = {}; exec(source[:source.index('esc = ')], space); IDEAS, DESK, MOBILE = space['IDEAS'], space['DESK'], space['MOBILE']
SCRIPTS = json.loads((HERE / 'scripts.json').read_text())
def video(name, label, poster=None, extra=''): return f'<video {extra} muted loop playsinline preload="none" poster="v/{poster or name + ".webp"}" src="v/{name}.webm" width="1280" height="720" aria-label="{esc(label)}"></video>'
blocks = ''
for s in SCRIPTS:
    files = frames(s['id']); Image.open(files[round(s['poster'] * 30)]).convert('RGB').resize((1280, 720), Image.LANCZOS).save(OUT / f"v/{s['id']}.webp", quality=80)
    beats = ''
    for i, (t, end, text) in enumerate(s['beats']):
        Image.open(files[min(len(files) - 1, round(t * 30))]).convert('RGB').resize((640, 360), Image.LANCZOS).save(OUT / f"v/{s['id']}-{i}.webp", quality=74)
        beats += f'<li><img src="v/{s["id"]}-{i}.webp" alt="" width="640" height="360" loading="lazy"><span class="time">{end}</span><p>{esc(text)}</p></li>'
    if s['id'] == 'paris': loop = f'<ol class="beats">{beats}</ol>'; continue
    if s['id'] == 'script-1': continue
    blocks += f'''<article class="script" id="{s['id']}"><div class="head"><h3>{esc(s['title'])}</h3><p>{esc(s['idea'])}</p></div>
<div class="frame">{video(s['id'], 'Draft: ' + s['title'], extra='controls')}</div><ol class="beats">{beats}</ol>
<dl><div><dt>Why it impresses</dt><dd>{esc(s['why'])}</dd></div><div><dt>Watch out for</dt><dd>{esc(s['risk'])}</dd></div></dl></article>'''
rest = ''.join(f'<li><div class="frame">{video(n, "Mock-up: " + title)}</div><strong>{esc(title)}</strong><p>{esc(what)}</p></li>' for n, title, who, proves, what, *_ in IDEAS if n not in ('paris', 'scroll'))
chips = ''.join(f'<li>{i}</li>' for i in DESK + MOBILE); best = SCRIPTS[0]
page = (HERE / 'page2.html').read_text()
for key, value in dict(HERO=video(best['id'], 'The new loop in place', extra='id="hero" controls'), LOOP=loop, SCRIPTS=blocks, CHIPS=chips, SCROLL=video('scroll', 'Mock-up: a scroll in your pocket'), REST=rest).items(): page = page.replace('{{' + key + '}}', value)
assert '{{' not in page; (OUT / 'index.html').write_text(page); print(len(page), sum(f.stat().st_size for f in OUT.rglob('*') if f.is_file()) // 1024, 'KB', len(list(OUT.rglob('*'))), 'files')
