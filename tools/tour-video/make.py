import argparse
import glob
import hashlib
import html
import importlib.util
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path

import numpy as np
from PIL import Image

KIT = Path(__file__).resolve().parent
SITE = KIT.parent.parent
APP = Path(os.environ.get('CAPY_APP', Path.home() / 'code/capycanvas'))
WORK = Path(os.environ.get('TOUR_VIDEO_WORK', '/mnt/localssd/tour-video'))
APPROVED = KIT / 'approved.json'
FPS = 30
HOLD_S = 0.15
sys.path.insert(0, str(KIT))
from motion import LEAD_S, check, late  # noqa: E402
FADE_S = LEAD_S - HOLD_S


def bench():
    target = Path(os.environ.get('CARGO_TARGET_DIR', APP / 'target'))
    subprocess.run(['cargo', 'build', '--locked', '--release', '-p', 'layer-bench', '--bin', 'gpu-bench'], cwd=APP, check=True,
                   env={**os.environ, 'CARGO_TARGET_DIR': str(target)})
    binary = target / 'release/gpu-bench'
    revision = subprocess.run(['git', 'describe', '--always', '--dirty'], cwd=APP, capture_output=True, text=True).stdout.strip()
    gpus = subprocess.run([APP / 'tools/gpu-pick', 'list'], capture_output=True, text=True).stdout
    return binary, revision, hashlib.sha256(binary.read_bytes()).hexdigest()[:16], hashlib.sha256(gpus.encode()).hexdigest()[:16]


def replay(scene, tool):
    binary, _, build, gpus = tool
    text = json.dumps(scene, sort_keys=True)
    out = WORK / 'cache' / hashlib.sha256((text + build + gpus).encode()).hexdigest()[:20]
    if not out.exists():
        partial = out.with_name(f'{out.name}.{os.getpid()}')
        shutil.rmtree(partial, ignore_errors=True)
        partial.mkdir(parents=True)
        (partial / 'scene.json').write_text(text)
        subprocess.run([APP / 'tools/gpu-pick', 'run', 'bench', '--', binary, '--replay', partial / 'scene.json', partial], check=True)
        try:
            partial.rename(out)
        except OSError:
            if not out.exists():
                raise
            shutil.rmtree(partial)
    return out


def load(path, sets):
    spec = importlib.util.spec_from_file_location('scene', path)
    module = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(module)
    plan = {**module.PLAN, **{k: json.loads(v) for k, v in (item.split('=', 1) for item in sets)}}
    return module, plan


def painted(png):
    pixels = np.asarray(Image.open(png).convert('RGB')).astype(float)
    return np.abs(pixels - pixels[4, 4]).sum(axis=2) > 30


def build(module, plan, tool):
    scene = module.build(plan, None)
    if scene.masked_from is not None and scene.masked_from < len(scene.strokes):
        before = scene.strokes[:scene.masked_from]
        at = round(scene.strokes[scene.masked_from]['start_s'] - 0.05, 3)
        out = replay({**scene.json(), 'capture_fps': None, 'until_s': at, 'snapshots_s': [at], 'strokes': before}, tool)
        scene = module.build(plan, painted(glob.glob(str(out / '*_t*.png'))[0]))
    return scene


def frames(out):
    return sorted(glob.glob(str(out / 'frames/*.png')))


def rgb(path):
    return np.asarray(Image.open(path).convert('RGB'), dtype=np.float32)


def cut(files, loop_s, webm, poster):
    painting = files[:round((loop_s - LEAD_S) * FPS)]
    finished, blank = rgb(files[len(painting)]), rgb(files[0])
    height, width = finished.shape[:2]
    ff = subprocess.Popen(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{width}x{height}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'libvpx-vp9', '-crf', '30', '-b:v', '1400k', '-deadline', 'good', '-cpu-used', '2', '-row-mt', '1', '-g', '9999',
                           '-pix_fmt', 'yuv420p', '-an', webm], stdin=subprocess.PIPE)
    put = lambda image: ff.stdin.write(np.clip(image, 0, 255).round().astype(np.uint8).tobytes())
    for _ in range(round(HOLD_S * FPS)):
        put(finished)
    fade = round(FADE_S * FPS)
    for k in range(1, fade + 1):
        a = k / fade
        a = a * a * (3 - 2 * a)
        put(finished * (1 - a) + blank * a)
    for path in painting:
        put(rgb(path))
    for _ in range(round(loop_s * FPS) - round(HOLD_S * FPS) - fade - len(painting)):
        put(finished)
    ff.stdin.close()
    if ff.wait():
        raise SystemExit('ffmpeg failed')
    Image.fromarray(finished.astype(np.uint8)).resize((1600, 900), Image.Resampling.LANCZOS).save(poster, quality=84, method=6)


def sheet(files, path):
    picks = [files[int(len(files) * k / 9)] for k in range(1, 9)] + [files[-1]]
    out = Image.new('RGB', (640 * 3 + 12, 360 * 3 + 12), 'gray')
    for k, file in enumerate(picks):
        out.paste(Image.open(file).convert('RGB').resize((640, 360)), ((k % 3) * 646, (k // 3) * 366))
    out.save(path)


def table(rows):
    head = 'stroke  brush                start   secs  length  peak px/s  fastest turn  sharpest/30px  pressure'
    lines = [f"{r['stroke']:>6}  {r['brush']:<19} {r['start_s']:6.2f} {r['seconds']:6.2f} {r['length_px']:7.0f} {r['peak_px_s']:10.0f} {r['fastest_turn']:9.0f}°/s"
             f" {r['sharpest_30px']:12.0f}°  {r['pressure'][0]:.2f}–{r['pressure'][1]:.2f}" for r in rows]
    return '\n'.join([head] + lines)


def render(args):
    module, plan = load(args.scene, args.set)
    name = args.name or Path(args.scene).stem
    tool = bench()
    scene = build(module, plan, tool)
    if problem := late(scene):
        raise SystemExit(problem)
    data = scene.json()
    rows, problems = check(data)
    out = replay(data, tool)
    files = frames(out)
    dest = WORK / name
    dest.mkdir(parents=True, exist_ok=True)
    text = json.dumps(data, sort_keys=True)
    (dest / 'scene.json').write_text(text)
    report = table(rows) + '\n' + ''.join(f'\nCHECK: {p}' for p in problems)
    (dest / 'check.txt').write_text(report + '\n')
    source = Path(args.scene).read_bytes() + (KIT / 'motion.py').read_bytes() + json.dumps(plan, sort_keys=True).encode()
    meta = {'tab': module.TAB, 'scene': str(Path(args.scene).resolve().relative_to(SITE)), 'set': dict(item.split('=', 1) for item in args.set),
            'note': args.note, 'app': tool[1], 'build': tool[2], 'source_sha256': hashlib.sha256(source).hexdigest(), 'painting_ends_s': round(scene.painting_ends(), 2)}
    (dest / 'meta.json').write_text(json.dumps(meta, indent=1))
    cut(files, scene.loop_s, str(dest / f'{name}.webm'), dest / 'poster.webp')
    sheet(files, dest / 'sheet.png')
    Image.open(files[-1]).convert('RGB').save(dest / 'end.png')
    approved = json.loads(APPROVED.read_text()).get(module.TAB, {}) if APPROVED.exists() else {}
    print(report)
    if approved and approved['scene'] == meta['scene'] and approved['set'] == meta['set'] and approved['source_sha256'] != meta['source_sha256']:
        print('\nNOTE: the scene, its PLAN or motion.py changed since the approved video; check the motion before installing.')
    print(f"\n{dest}: {meta['painting_ends_s']} s of painting, WebM {os.path.getsize(dest / f'{name}.webm') / 1e6:.2f} MB, "
          f"poster {os.path.getsize(dest / 'poster.webp') / 1e3:.0f} KB, app {tool[1]}")


def review(args):
    names = args.names
    page = WORK / 'review' / names[0]
    shutil.rmtree(page, ignore_errors=True)
    page.mkdir(parents=True)
    metas = [json.loads((WORK / n / 'meta.json').read_text()) for n in names]
    content = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import('./site/src/data/landing-content.mjs')"
                                         ".then(m => console.log(JSON.stringify(m.landingContent.en.engines.items)))"],
                                        cwd=SITE, capture_output=True, text=True, check=True).stdout)[metas[0]['tab']]
    fade = re.search(r'\.stage-media::after\s*\{([^}]*)\}', (SITE / 'site/src/styles/landing.css').read_text()).group(1)
    cards = []
    for n, meta in zip(names, metas):
        shutil.copy(WORK / n / f'{n}.webm', page / f'{n}.webm')
        shutil.copy(WORK / n / 'poster.webp', page / f'{n}.webp')
        end = Image.open(WORK / n / 'end.png')
        ys, xs = np.nonzero(painted(WORK / n / 'end.png'))
        x, y = int(np.clip(xs.mean() - 300, 0, end.width - 600)), int(np.clip(ys.mean() - 170, 0, end.height - 340))
        end.crop((x, y, x + 600, y + 340)).save(page / f'{n}-detail.jpg', quality=92)
        label = ', '.join(f'{k} {v}' for k, v in meta['set'].items()) or 'as planned'
        cards.append(f'<figure><video src="{n}.webm" poster="{n}.webp" muted loop playsinline controls></video>'
                     f'<img src="{n}-detail.jpg" alt="Close-up of {html.escape(n)} at full size"><figcaption><b>{html.escape(n)}</b> {html.escape(label)}. '
                     f'{meta["painting_ends_s"]} s of painting, {os.path.getsize(WORK / n / f"{n}.webm") / 1e6:.1f} MB. {html.escape(meta["note"] or "")}</figcaption></figure>')
    shutil.copy(WORK / names[0] / 'sheet.png', page / 'sheet.png')
    template = (KIT / 'review.html').read_text()
    fill = {'TITLE': html.escape(f"{content['label']} video, {names[0]}"), 'MAIN': names[0], 'FADE': fade, 'STAGE_TITLE': html.escape(content['title']),
            'CHIPS': ''.join(f'<li>{html.escape(c)}</li>' for c in content['chips']), 'NOTE': html.escape(metas[0]['note'] or ''),
            'CHECK': html.escape((WORK / names[0] / 'check.txt').read_text()), 'CARDS': '\n'.join(cards[1:]), 'APP': html.escape(metas[0]['app'])}
    (page / 'index.html').write_text(re.sub(r'\{\{(\w+)\}\}', lambda m: fill[m.group(1)], template))
    print(page)


def install(args):
    meta = json.loads((WORK / args.name / 'meta.json').read_text())
    shutil.copy(WORK / args.name / f'{args.name}.webm', SITE / f"site/public/assets/landing/{meta['tab']}.webm")
    shutil.copy(WORK / args.name / 'poster.webp', SITE / f"site/public/assets/landing/{meta['tab']}.webp")
    approved = json.loads(APPROVED.read_text()) if APPROVED.exists() else {}
    approved[meta['tab']] = {k: meta[k] for k in ('scene', 'set', 'app', 'build', 'source_sha256')}
    APPROVED.write_text(json.dumps(approved, indent=1, sort_keys=True) + '\n')
    print(f"site/public/assets/landing/{meta['tab']}.webm and .webp, recorded in {APPROVED.relative_to(SITE)}")


parser = argparse.ArgumentParser(description='Make a landing tour video from a scene with the app engine.')
commands = parser.add_subparsers(required=True)
p = commands.add_parser('render', help='render a scene, check its motion, cut the loop')
p.add_argument('scene')
p.add_argument('--set', action='append', default=[], metavar='KEY=JSON', help='override a PLAN value')
p.add_argument('--name')
p.add_argument('--note', default='', help='what changed, shown on the review page')
p.set_defaults(run=render)
p = commands.add_parser('review', help='build a review page; the first name is the main video, the rest are options')
p.add_argument('names', nargs='+')
p.set_defaults(run=review)
p = commands.add_parser('install', help='copy an approved video into the site and record it')
p.add_argument('name')
p.set_defaults(run=install)
args = parser.parse_args()
args.run(args)
