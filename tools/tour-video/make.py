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
from PIL import Image, ImageDraw

KIT = Path(__file__).resolve().parent
SITE = KIT.parent.parent
APP = Path(os.environ.get('CAPY_APP', Path.home() / 'code/capycanvas'))
WORK = Path(os.environ.get('TOUR_VIDEO_WORK', '/mnt/localssd/tour-video'))
APPROVED = KIT / 'approved.json'
FPS = 30
HOLD_S = 0.15
PHONE_X = (240, 1680)
CAPTION_Y = 648
sys.path.insert(0, str(KIT))
from motion import LEAD_S, Recording, check, late  # noqa: E402
FADE_S = LEAD_S - HOLD_S


def bench():
    target = Path(os.environ.get('CARGO_TARGET_DIR', APP / 'target'))
    subprocess.run(['cargo', 'build', '--locked', '--release', '-p', 'layer-bench', '--bin', 'gpu-bench'], cwd=APP, check=True,
                   env={**os.environ, 'CARGO_TARGET_DIR': str(target)})
    binary = target / 'release/gpu-bench'
    revision = subprocess.run(['git', 'describe', '--always', '--dirty'], cwd=APP, capture_output=True, text=True).stdout.strip()
    listed = subprocess.run([APP / 'tools/gpu-pick', 'list'], capture_output=True, text=True).stdout
    gpus = '\n'.join(sorted('\t'.join(line.split('\t')[:3]) for line in listed.splitlines()))
    return binary, revision, hashlib.sha256(binary.read_bytes()).hexdigest()[:16], hashlib.sha256(gpus.encode()).hexdigest()[:16]


def replay(scene, tool):
    binary, _, build, gpus = tool
    text = json.dumps(scene, sort_keys=True)
    recorded = hashlib.sha256(Path(scene['recording']).read_bytes()).hexdigest() if 'recording' in scene else ''
    out = WORK / 'cache' / hashlib.sha256((text + recorded + build + gpus).encode()).hexdigest()[:20]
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


def laid(end, paper):
    return np.abs(rgb(end) - rgb(paper)).sum(axis=2) > 30


def framing(mask):
    ys, xs = np.nonzero(mask)
    if not len(xs):
        return 'nothing was painted', ['nothing was painted']
    under = (ys >= CAPTION_Y).mean()
    summary = f'paint spans x {xs.min()}–{xs.max()}, y {ys.min()}–{ys.max()}, {under:.0%} of it under the caption from y {CAPTION_Y}'
    problems = []
    if xs.min() < PHONE_X[0] or xs.max() > PHONE_X[1]:
        problems.append(f'paint reaches x {xs.min()}–{xs.max()}; phones show only x {PHONE_X[0]}–{PHONE_X[1]}')
    if under > 0.35:
        problems.append(f'{under:.0%} of the paint is under the caption; keep the main mass above y {CAPTION_Y}')
    return summary, problems


def build(module, plan, tool):
    scene = module.build(plan, None)
    if isinstance(scene, Recording):
        out = replay({**scene.json(), 'capture_fps': None, 'until_s': 0.0, 'snapshots_s': []}, tool)
        return scene.measured(json.loads((out / 'recording.json').read_text()))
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


def guides(image):
    d = ImageDraw.Draw(image)
    for x in PHONE_X:
        d.line([(x, 0), (x, image.height)], fill=(150, 150, 150), width=3)
    d.line([(0, CAPTION_Y), (image.width, CAPTION_Y)], fill=(200, 120, 120), width=3)
    return image


def row(files, ends_s, path):
    picks = [guides(Image.open(files[-1]).convert('RGB'))] + [Image.open(files[min(round(ends_s * f * FPS), len(files) - 1)]).convert('RGB') for f in (0.2, 0.4, 0.6, 0.8)]
    out = Image.new('RGB', (384 * 5 + 16, 216), 'white')
    for k, image in enumerate(picks):
        out.paste(image.resize((384, 216), Image.Resampling.LANCZOS), (k * 388, 0))
    out.save(path)


def table(rows):
    head = 'stroke  brush                start   secs  length  peak px/s  fastest turn  sharpest/30px  pressure   swells/400px'
    lines = [f"{r['stroke']:>6}  {r['brush']:<19} {r['start_s']:6.2f} {r['seconds']:6.2f} {r['length_px']:7.0f} {r['peak_px_s']:10.0f} {r['fastest_turn']:9.0f}°/s"
             f" {r['sharpest_30px']:12.0f}°  {r['pressure'][0]:.2f}–{r['pressure'][1]:.2f}  {'' if r['swells'] is None else format(r['swells'], '12.1f')}" for r in rows]
    return '\n'.join([head] + lines)


def render(args):
    if args.name and len(args.scenes) > 1:
        raise SystemExit('--name needs a single scene')
    tool = bench()
    refused = [problem for path in args.scenes if (problem := render_one(Path(path), args, tool))]
    if refused:
        raise SystemExit('\n'.join(refused))


def render_one(path, args, tool):
    module, plan = load(path, args.set)
    name = args.name or module.CLIP
    scene = build(module, plan, tool)
    if problem := late(scene):
        return f'{path}: {problem}'
    data = scene.json()
    rows, problems = check(data)
    out = replay(data, tool)
    shot = frames(out)
    files = shot[round(scene.rolls_s * FPS):]
    dest = WORK / name
    dest.mkdir(parents=True, exist_ok=True)
    text = json.dumps(data, sort_keys=True)
    (dest / 'scene.json').write_text(text)
    summary, framed = framing(laid(files[-1], shot[0]))
    report = table(rows) + f'\n\n{summary}\n' + ''.join(f'\nCHECK: {p}' for p in problems + framed)
    (dest / 'check.txt').write_text(report + '\n')
    meta = {'tab': module.TAB, 'clip': module.CLIP, 'chip': module.CHIP, 'shows': module.SHOWS, 'scene': str(path.resolve().relative_to(SITE)),
            'set': dict(item.split('=', 1) for item in args.set), 'note': args.note, 'app': tool[1], 'build': tool[2],
            'scene_sha256': hashlib.sha256(text.encode()).hexdigest(), 'painting_ends_s': round(scene.painting_ends() - scene.rolls_s, 2)}
    (dest / 'meta.json').write_text(json.dumps(meta, indent=1))
    cut(files, scene.loop_s, str(dest / f'{name}.webm'), dest / 'poster.webp')
    sheet(files, dest / 'sheet.png')
    row(files, scene.painting_ends() - scene.rolls_s, dest / 'row.png')
    Image.open(files[-1]).convert('RGB').save(dest / 'end.png')
    approved = json.loads(APPROVED.read_text()).get(module.CLIP) if APPROVED.exists() else None
    print(f'{name}\n{report}')
    if approved and approved['set'] == meta['set']:
        if approved['scene_sha256'] != meta['scene_sha256']:
            print('\nNOTE: the pen input differs from the approved video; check the motion before installing.')
        elif approved['build'] != meta['build']:
            print('\nNOTE: the pen input matches the approved video but another app build painted it; compare the look before installing.')
    print(f"\n{dest}: {meta['painting_ends_s']} s of painting, WebM {os.path.getsize(dest / f'{name}.webm') / 1e6:.2f} MB, "
          f"poster {os.path.getsize(dest / 'poster.webp') / 1e3:.0f} KB, app {tool[1]}\n")


def peek(args):
    tool = bench()
    tiles = []
    for path in args.scenes:
        module, plan = load(Path(path), args.set)
        scene = build(module, plan, tool)
        data = scene.json()
        start, end = round(scene.rolls_s + 0.05, 2), round(scene.painting_ends() + 0.3, 2)
        out = replay({**data, 'capture_fps': None, 'until_s': end, 'snapshots_s': [0.0, start, end]}, tool)
        paper, first, last = sorted(glob.glob(str(out / '*_t*.png')), key=lambda f: float(f.rsplit('_t', 1)[1][:-4]))
        problems = ([late(scene)] if late(scene) else []) + check(data)[1] + framing(laid(last, paper))[1]
        tiles.append((module.CLIP, Image.open(first).convert('RGB'), guides(Image.open(last).convert('RGB')), problems))
    out = Image.new('RGB', (960 * 2 + 8, len(tiles) * 568), 'white')
    d = ImageDraw.Draw(out)
    for k, (clip, first, last, problems) in enumerate(tiles):
        out.paste(first.resize((960, 540), Image.Resampling.LANCZOS), (0, k * 568 + 28))
        out.paste(last.resize((960, 540), Image.Resampling.LANCZOS), (968, k * 568 + 28))
        d.text((8, k * 568 + 8), f"{clip}: {'; '.join(problems) or 'no CHECK lines'}", fill=(0, 0, 0))
    path = WORK / 'peek.png'
    out.save(path)
    print(path)


def stack(names, path):
    rows = [Image.open(WORK / n / 'row.png') for n in names]
    out = Image.new('RGB', (rows[0].width, sum(r.height + 8 for r in rows)), 'white')
    for k, image in enumerate(rows):
        out.paste(image, (0, k * (image.height + 8)))
    out.save(path)


def contact(args):
    path = WORK / 'contact.png'
    stack(args.names, path)
    print(path)


def tab_content(tab):
    items = json.loads(subprocess.run(['node', '--input-type=module', '-e', "import('./site/src/data/landing-content.mjs')"
                                       ".then(m => console.log(JSON.stringify(m.landingContent.en.engines.items)))"],
                                      cwd=SITE, capture_output=True, text=True, check=True).stdout)
    return items[tab]


def scenes(tab):
    return sorted((KIT / 'scenes' / tab).glob('*.py'), key=lambda p: int(p.name.split('-', 1)[0]))


def tour(args):
    approved = json.loads(APPROVED.read_text()) if APPROVED.exists() else {}
    page = WORK / 'tour' / args.tab
    shutil.rmtree(page, ignore_errors=True)
    page.mkdir(parents=True)
    cards, clips = [], []
    for path in scenes(args.tab):
        module, _ = load(path, [])
        dest = WORK / module.CLIP
        if not (dest / 'meta.json').exists():
            raise SystemExit(f'render {path.relative_to(SITE)} first')
        meta = json.loads((dest / 'meta.json').read_text())
        clips.append(module.CLIP)
        shutil.copy(dest / f'{module.CLIP}.webm', page / f'{module.CLIP}.webm')
        shutil.copy(dest / 'poster.webp', page / f'{module.CLIP}.webp')
        done = approved.get(module.CLIP, {}).get('scene_sha256') == meta['scene_sha256']
        changed = f'<p class="note">{html.escape(meta["note"])}</p>' if meta['note'] and not done else ''
        cards.append(f'<figure><div class="frame"><video src="{module.CLIP}.webm" poster="{module.CLIP}.webp" autoplay muted loop playsinline></video></div>'
                     f'<figcaption><h2>{html.escape(module.CHIP)}<span class="{"done" if done else "draft"}">{"Approved" if done else "Draft"}</span></h2>'
                     f'<p>{html.escape(module.SHOWS)}</p>{changed}</figcaption></figure>')
    stack(clips, page / 'contact.webp')
    label = tab_content(args.tab)['label']
    intro = f'<p class="lede">{html.escape(args.intro)}</p>' if args.intro else ''
    fill = {'TITLE': html.escape(f'{label} tour videos'), 'LABEL': html.escape(label), 'INTRO': intro, 'CARDS': '\n'.join(cards)}
    (page / 'index.html').write_text(re.sub(r'\{\{(\w+)\}\}', lambda m: fill[m.group(1)], (KIT / 'tour.html').read_text()))
    print(page)


def review(args):
    names = args.names
    page = WORK / 'review' / names[0]
    shutil.rmtree(page, ignore_errors=True)
    page.mkdir(parents=True)
    metas = [json.loads((WORK / n / 'meta.json').read_text()) for n in names]
    content = tab_content(metas[0]['tab'])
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
    for name in args.names:
        meta = json.loads((WORK / name / 'meta.json').read_text())
        shutil.copy(WORK / name / f'{name}.webm', SITE / f"site/public/assets/landing/{meta['clip']}.webm")
        shutil.copy(WORK / name / 'poster.webp', SITE / f"site/public/assets/landing/{meta['clip']}.webp")
        approved = json.loads(APPROVED.read_text()) if APPROVED.exists() else {}
        approved[meta['clip']] = {k: meta[k] for k in ('scene', 'set', 'app', 'build', 'scene_sha256')}
        APPROVED.write_text(json.dumps(approved, indent=1, sort_keys=True) + '\n')
        print(f"site/public/assets/landing/{meta['clip']}.webm and .webp, recorded in {APPROVED.relative_to(SITE)}")


def main():
    parser = argparse.ArgumentParser(description='Make a landing tour video from a scene with the app engine.')
    commands = parser.add_subparsers(required=True)
    p = commands.add_parser('render', help='render scenes, check their motion and framing, cut the loops')
    p.add_argument('scenes', nargs='+')
    p.add_argument('--set', action='append', default=[], metavar='KEY=JSON', help='override a PLAN value')
    p.add_argument('--name', help='work folder for a variant; defaults to the scene\'s CLIP')
    p.add_argument('--note', default='', help='what changed, shown on the review page')
    p.set_defaults(run=render)
    p = commands.add_parser('peek', help='render only the first and finished frames of scenes, side by side, for a quick look')
    p.add_argument('scenes', nargs='+')
    p.add_argument('--set', action='append', default=[], metavar='KEY=JSON', help='override a PLAN value')
    p.set_defaults(run=peek)
    p = commands.add_parser('review', help='build a review page; the first name is the main video, the rest are options')
    p.add_argument('names', nargs='+')
    p.set_defaults(run=review)
    p = commands.add_parser('contact', help='stack the renders\' rows (finished frame with guides, then the painting at 20–80%%) for a self-check')
    p.add_argument('names', nargs='+')
    p.set_defaults(run=contact)
    p = commands.add_parser('tour', help='build a page of every clip of a tab in chip order, for the owner')
    p.add_argument('tab')
    p.add_argument('--intro', default='', help='a paragraph under the title, such as why these chips')
    p.set_defaults(run=tour)
    p = commands.add_parser('install', help='copy approved videos into the site and record them')
    p.add_argument('names', nargs='+')
    p.set_defaults(run=install)
    args = parser.parse_args()
    args.run(args)


if __name__ == '__main__':
    main()
