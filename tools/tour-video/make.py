import argparse
import fcntl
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
import tempfile
import time
from concurrent.futures import ProcessPoolExecutor, ThreadPoolExecutor
from contextlib import contextmanager
from pathlib import Path
from types import SimpleNamespace

import numpy as np
from PIL import Image, ImageDraw

KIT = Path(__file__).resolve().parent
SITE = KIT.parent.parent
APP = Path(os.environ.get('CAPY_APP', Path.home() / 'code/capycanvas'))
APPROVED = KIT / 'approved.json'
FOOTAGE = SITE / 'site/src/data/clips.json'
QUICK_BUILD = {'CARGO_PROFILE_RELEASE_LTO': 'off', 'CARGO_PROFILE_RELEASE_CODEGEN_UNITS': '64', 'CARGO_PROFILE_RELEASE_INCREMENTAL': 'true', 'CARGO_PROFILE_RELEASE_DEBUG': '0'}
FPS = 30
SHOWN = 1280, 720
HOLD_S = 0.15
PHONE_X = (240, 1680)
CAPTION_Y = 648
sys.path.insert(0, str(KIT))
from film import WORK, Film, Refused, pixels, shots, stamp_dots  # noqa: E402
from motion import LEAD_S, Recording, check, late  # noqa: E402
from shrink import alike, shrink  # noqa: E402
from words import Words, languages  # noqa: E402
FADE_S = LEAD_S - HOLD_S
WHITE_NITS, SCREEN_NITS, PEAK_NITS = 203, 1000, 10000
SRGB_TO_WIDE = np.array([[0.627403896, 0.329283038, 0.043313066], [0.069097289, 0.919540395, 0.011362316], [0.016391439, 0.088013308, 0.895595253]], dtype=np.float32).T
SDR_SOURCE, SDR_CODING = 'rgb24', ['-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709']
HDR_SOURCE, HDR_CODING = 'rgb48le', ['-vf', 'scale=in_range=pc:out_range=tv:out_color_matrix=bt2020,format=yuv420p10le,'
                                     'setparams=range=tv:colorspace=bt2020nc:color_primaries=bt2020:color_trc=smpte2084']


def programs():
    if built := os.environ.get('TOUR_VIDEO_BIN'):
        folder = Path(built)
    else:
        target = Path(os.environ.get('CARGO_TARGET_DIR', APP / 'target'))
        subprocess.run(['cargo', 'build', '--locked', '--release', '-p', 'layer-bench', '--bin', 'gpu-bench', '-p', 'layer-ui-driver', '--bin', 'capy-film'],
                       cwd=APP, check=True, env={**os.environ, **QUICK_BUILD, 'CARGO_TARGET_DIR': str(target)})
        folder = target / 'release'
    revision = subprocess.run(['git', 'describe', '--always', '--dirty'], cwd=APP, capture_output=True, text=True).stdout.strip()
    listed = subprocess.run([APP / 'tools/gpu-pick', 'list'], capture_output=True, text=True).stdout
    gpus = '\n'.join(sorted('\t'.join(line.split('\t')[:3]) for line in listed.splitlines()))
    digest = lambda name: hashlib.sha256((folder / name).read_bytes()).hexdigest()[:16]
    return SimpleNamespace(engine=folder / 'gpu-bench', app=folder / 'capy-film', revision=revision, engine_build=digest('gpu-bench'),
                           app_build=digest('capy-film'), gpus=hashlib.sha256(gpus.encode()).hexdigest()[:16], picker=APP / 'tools/gpu-pick')


def replay(scene, tool):
    text = json.dumps(scene, sort_keys=True)
    recorded = hashlib.sha256(Path(scene['recording']).read_bytes()).hexdigest() if 'recording' in scene else ''
    out = WORK / 'cache' / hashlib.sha256((text + recorded + tool.engine_build + tool.gpus).encode()).hexdigest()[:20]
    if not out.exists():
        partial = out.with_name(f'{out.name}.{os.getpid()}')
        shutil.rmtree(partial, ignore_errors=True)
        partial.mkdir(parents=True)
        (partial / 'scene.json').write_text(text)
        subprocess.run([tool.picker, 'run', 'test', '--', tool.engine, '--replay', partial / 'scene.json', partial], check=True, stdout=subprocess.DEVNULL)
        try:
            partial.rename(out)
        except OSError:
            if not out.exists():
                raise
            shutil.rmtree(partial)
    return out


def chosen(names):
    clips = {re.search(r"^CLIP = '(.+)'", path.read_text(), re.M).group(1): path for path in sorted((KIT / 'scenes').glob('*/*.py'))}
    paths = []
    for name in names:
        if (KIT / 'scenes' / name).is_dir():
            paths += sorted((KIT / 'scenes' / name).glob('*.py'))
        elif name in clips:
            paths.append(clips[name])
        elif Path(name).is_file():
            paths.append(Path(name))
        else:
            raise SystemExit(f'{name} is not a tab, a clip or a scene file')
    return paths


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
    return np.abs(pixels(end) - pixels(paper)).sum(axis=2) > 30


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


def plain(image):
    return np.clip(image, 0, 255).round().astype(np.uint8)


def bright(image):
    code = np.abs(image) / 255
    light = np.sign(image) * np.where(code <= 0.04045, code / 12.92, ((code + 0.055) / 1.055) ** 2.4)
    wide = np.clip(light @ SRGB_TO_WIDE, 0, None)
    top = SCREEN_NITS / WHITE_NITS
    knee, peak = top * 0.75, np.maximum(wide.max(axis=2, keepdims=True), 1e-6)
    shown = np.where(peak <= knee, peak, top - (top - knee) ** 2 / np.maximum(peak + top - 2 * knee, 1e-6))
    power = (wide * shown / peak * WHITE_NITS / PEAK_NITS) ** 0.1593017578125
    return (np.clip((0.8359375 + 18.8515625 * power) / (1 + 18.6875 * power), 0, 1) ** 78.84375 * 65535).round().astype('<u2')


def cut(files, loop_s, webm, module):
    take = f'{webm}.mkv'
    record(files, loop_s, take)
    quality, _ = shrink(take, webm, getattr(module, 'SHOWN', SHOWN), most=getattr(module, 'MOST', 0))
    os.unlink(take)
    return quality


def cut_alike(take, webm, module, quality):
    alike(take, webm, quality, getattr(module, 'SHOWN', SHOWN), most=getattr(module, 'MOST', 0))
    os.unlink(take)


def record(files, loop_s, take):
    painting = files[:round((loop_s - LEAD_S) * FPS)]
    finished, blank = pixels(files[len(painting)]), pixels(files[0])
    height, width = finished.shape[:2]
    source, coding, encoded = (HDR_SOURCE, HDR_CODING, bright) if files[0].endswith('.npy') else (SDR_SOURCE, SDR_CODING, plain)
    ff = subprocess.Popen(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', source, '-s', f'{width}x{height}', '-r', str(FPS), '-i', '-',
                           '-c:v', 'ffv1', '-level', '3', '-slices', '16', '-g', '1', *coding, '-an', take], stdin=subprocess.PIPE)
    put = lambda image: ff.stdin.write(encoded(image))
    fade = round(FADE_S * FPS)
    with ThreadPoolExecutor(8) as reading:
        for image in reading.map(lambda file: encoded(pixels(file)), painting, buffersize=24):
            ff.stdin.write(image)
    for _ in range(round(loop_s * FPS) - fade - len(painting)):
        put(finished)
    for k in range(1, fade + 1):
        a = k / fade
        a = a * a * (3 - 2 * a)
        put(finished * (1 - a) + blank * a)
    ff.stdin.close()
    if ff.wait():
        raise SystemExit('ffmpeg failed')


def still(file, poster):
    Image.open(file).convert('RGB').resize(SHOWN, Image.Resampling.LANCZOS).save(poster, quality=84, method=6)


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
    paths = chosen(args.scenes)
    if args.name and len(paths) > 1:
        raise SystemExit('--name needs a single scene')
    tool, refused = programs(), []
    with ProcessPoolExecutor(min(args.jobs, len(paths))) as pool:
        for report, problem in pool.map(render_one, paths, [args] * len(paths), [tool] * len(paths)):
            print(report, flush=True)
            refused += [problem] if problem else []
    if refused:
        raise SystemExit('\n'.join(refused))


def render_one(path, args, tool):
    module, plan = load(path, args.set)
    name = args.name or module.CLIP
    dest = WORK / name
    dest.mkdir(parents=True, exist_ok=True)
    try:
        clip = (filmed if hasattr(module, 'film') else painted_by_engine)(module, plan, tool, dest)
    except (Refused, subprocess.CalledProcessError) as problem:
        return '', f'{path}: {problem}'
    if clip.problem:
        return '', f'{path}: {clip.problem}'
    (dest / 'check.txt').write_text(clip.report + '\n')
    meta = {'tab': module.TAB, 'clip': module.CLIP, 'chip': module.CHIP, 'shows': module.SHOWS, 'scene': str(path.resolve().relative_to(SITE)),
            'set': dict(item.split('=', 1) for item in args.set), 'note': args.note, 'app': tool.revision, 'build': clip.build,
            'scene_sha256': clip.sha256, 'painting_ends_s': round(clip.ends_s, 2), 'seconds': clip.loop_s}
    meta['quality'] = {'webm': cut(clip.files, clip.loop_s, str(dest / f'{name}.webm'), module)}
    still(clip.files[clip.still], dest / 'poster.webp')
    if getattr(module, 'HDR', False):
        meta['quality']['hdr'] = cut(filmed(module, plan, tool, dest, hdr=True).files, clip.loop_s, str(dest / f'{name}-hdr.webm'), module)
    (dest / 'meta.json').write_text(json.dumps(meta, indent=1))
    sheet(clip.files, dest / 'sheet.png')
    row(clip.files, clip.ends_s, dest / 'row.png')
    Image.open(clip.files[-1]).convert('RGB').save(dest / 'end.png')
    approved = json.loads(APPROVED.read_text()).get(module.CLIP) if APPROVED.exists() else None
    lines = [name, clip.report]
    if approved and approved['set'] == meta['set']:
        if approved['scene_sha256'] != meta['scene_sha256']:
            lines.append('\nNOTE: the input differs from the approved video; check the motion before installing.')
        elif approved['build'] != meta['build']:
            lines.append('\nNOTE: the input matches the approved video but another app build painted it; compare the look before installing.')
    lines.append(f"\n{dest}: {meta['painting_ends_s']} s of action, WebM {os.path.getsize(dest / f'{name}.webm') / 1e6:.2f} MB, "
                 f"poster {os.path.getsize(dest / 'poster.webp') / 1e3:.0f} KB, app {tool.revision}\n")
    return '\n'.join(lines), None


def painted_by_engine(module, plan, tool, dest):
    scene = build(module, plan, tool)
    if problem := late(scene):
        return SimpleNamespace(problem=problem)
    data = scene.json()
    rows, problems = check(data, scene.rolls_s)
    shot = frames(replay(data, tool))
    files = shot[1:] if scene.rolls_s else shot
    text = json.dumps({k: v for k, v in data.items() if k != 'capture_from_s'}, sort_keys=True)
    (dest / 'scene.json').write_text(json.dumps(data, sort_keys=True))
    summary, framed = framing(laid(files[-1], shot[0]))
    report = table(rows) + f'\n\n{summary}\n' + ''.join(f'\nCHECK: {p}' for p in problems + framed)
    return SimpleNamespace(problem=None, files=files, still=-1, loop_s=scene.loop_s, report=report, ends_s=scene.painting_ends() - scene.rolls_s,
                           sha256=hashlib.sha256(text.encode()).hexdigest(), build=tool.engine_build)


def filmed(module, plan, tool, dest, hdr=False, locale='en'):
    folder = dest / ('frames-hdr' if hdr else 'frames')
    shutil.rmtree(folder, ignore_errors=True)
    window = {**getattr(module, 'WINDOW', {}), **getattr(module, 'WINDOWS', {}).get(locale, {})}
    film = Film(tool.app, tool.picker, Words(APP, locale), hdr=hdr, live=getattr(module, 'LIVE', False), **window)
    film.frames = folder
    try:
        module.film(film, plan)
        ends_s = film.finish()
    finally:
        film.close()
    files = shots(folder)
    stamp_dots(files, film.dots, film.seen)
    if ends_s > film.loop_s - LEAD_S:
        return SimpleNamespace(problem=f'the action ends at {ends_s:.2f} s, but the {film.loop_s} s loop holds the finished picture from {film.loop_s - LEAD_S:.2f} s')
    used = {str(f): hashlib.sha256(Path(f).read_bytes()).hexdigest() for entry in film.log for f in entry.get('files', [])}
    text = json.dumps(film.log, sort_keys=True)
    for file, digest in used.items():
        text = text.replace(json.dumps(file), json.dumps(digest))
    return SimpleNamespace(problem=None, files=files, still=film.still, loop_s=film.loop_s, report=f'{film.shown} frames of the app' + ''.join(f'\nCHECK: {check}' for check in film.checks), ends_s=ends_s,
                           sha256=hashlib.sha256(text.encode()).hexdigest(), build=tool.app_build)


def translate(args):
    tool, approved = programs(), json.loads(APPROVED.read_text())
    paths = [path for path in chosen(args.scenes) if hasattr(load(path, [])[0], 'film')]
    refused, encoded = [], []
    with ThreadPoolExecutor(args.jobs) as encoding:
        for path in paths:
            for locale in args.languages or languages(APP):
                try:
                    encoded += translated(path, locale, tool, approved, encoding, args.look)
                except (Refused, StopIteration, TimeoutError) as problem:
                    refused.append(f'{path.stem} {locale}: {type(problem).__name__} {problem}')
                    print(refused[-1], flush=True)
    refused += [str(problem) for video in encoded if (problem := video.exception())]
    if refused:
        raise SystemExit('\n'.join(refused))


def translated(path, locale, tool, approved, encoding, look):
    module, _ = load(path, [])
    before = approved[module.CLIP]
    module, plan = load(path, [f'{key}={value}' for key, value in before['set'].items()])
    dest = WORK / 'languages' / module.CLIP / locale
    dest.mkdir(parents=True, exist_ok=True)
    takes = {'webm': f'{module.CLIP}.webm', **({'hdr': f'{module.CLIP}-hdr.webm'} if getattr(module, 'HDR', False) and not look else {})}
    encoded = []
    for kind, name in takes.items():
        with turn():
            started = time.monotonic()
            clip = filmed(module, plan, tool, dest, hdr=kind == 'hdr', locale=locale)
        if clip.problem:
            raise Refused(clip.problem)
        if kind == 'webm':
            still(clip.files[clip.still], dest / f'{module.CLIP}.webp')
            sheet(clip.files, dest / 'sheet.png')
        if not look:
            record(clip.files, clip.loop_s, str(dest / f'{name}.mkv'))
            encoded.append(encoding.submit(cut_alike, str(dest / f'{name}.mkv'), str(dest / name), module, before['quality'][kind]))
        shutil.rmtree(Path(clip.files[0]).parent)
        shutil.rmtree(dest / 'takes', ignore_errors=True)
        print(f'{name} {locale}: {time.monotonic() - started:.0f} s, {clip.report}', flush=True)
    return encoded


@contextmanager
def turn():
    with open(os.environ.get('CAPTURE_LOCK', WORK / 'lock'), 'a') as lock:
        fcntl.flock(lock, fcntl.LOCK_EX)
        yield


def peek(args):
    tool = programs()
    tiles = []
    for path in chosen(args.scenes):
        module, plan = load(path, args.set)
        if hasattr(module, 'film'):
            raise SystemExit(f'{path} films the app; render it')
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
    rows = [Image.open(WORK / n / 'row.png').convert('RGB') for n in names]
    out = Image.new('RGB', (rows[0].width, sum(r.height + 24 for r in rows)), 'white')
    d, y = ImageDraw.Draw(out), 0
    for name, row in zip(names, rows):
        d.text((8, y + 6), name, fill=(0, 0, 0))
        out.paste(row, (0, y + 24))
        y += row.height + 24
    out.save(path)


def contact(args):
    path = WORK / 'contact.png'
    stack(args.names, path)
    print(path)


def tab_contents():
    return json.loads(subprocess.run(['node', '--input-type=module', '-e', "import('./site/src/data/landing-content.mjs')"
                                      ".then(m => console.log(JSON.stringify(m.landingContent.en.engines.items)))"],
                                     cwd=SITE, capture_output=True, text=True, check=True).stdout)


def scenes(tab, chips):
    found = {}
    for path in sorted((KIT / 'scenes' / tab).glob('*.py')):
        module, _ = load(path, [])
        found[module.CHIP] = module
    missing = [chip for chip in chips if chip not in found]
    if missing:
        raise SystemExit(f"scenes/{tab} has no scene for {', '.join(missing)}")
    return [found[chip] for chip in chips]


def rendered(clip):
    work, live = WORK / clip, SITE / 'site/public/assets/landing'
    return (work / f'{clip}.webm', work / 'poster.webp') if (work / f'{clip}.webm').exists() else (live / f'{clip}.webm', live / f'{clip}.webp')


def tour(args):
    page = WORK / 'tour'
    shutil.rmtree(page, ignore_errors=True)
    page.mkdir(parents=True)
    content = tab_contents()
    nav, sections = [], []
    for tab in args.tabs or content:
        label, cards = html.escape(content[tab]['label']), []
        for module in scenes(tab, content[tab]['chips']):
            clip = module.CLIP
            for source, kind in zip(rendered(clip), ('webm', 'webp')):
                shutil.copy(source, page / f'{clip}.{kind}')
            tag = f'<span>{html.escape(args.tag)}</span>' if clip in args.tagged else ''
            cards.append(f'<figure id="{clip}"><button type="button" aria-label="Pause {html.escape(module.CHIP)}"><video data-clip="{clip}" poster="{clip}.webp" muted loop playsinline></video></button>'
                         f'<figcaption><h3>{html.escape(module.CHIP)}{tag}</h3><p>{html.escape(module.SHOWS)}</p></figcaption></figure>')
        nav.append(f'<a href="#{tab}">{label}</a>')
        sections.append(f'<section id="{tab}"><h2>{label}</h2><p class="title">{html.escape(content[tab]["title"])}</p><div class="grid">{"".join(cards)}</div></section>')
    fill = {'TITLE': html.escape(args.title), 'INTRO': ''.join(f'<p class="lede">{html.escape(line)}</p>' for line in args.intro), 'NAV': ''.join(nav), 'SECTIONS': '\n'.join(sections)}
    (page / 'index.html').write_text(re.sub(r'\{\{(\w+)\}\}', lambda m: fill[m.group(1)], (KIT / 'tour.html').read_text()))
    print(page)


def review(args):
    names = args.names
    page = WORK / 'review' / names[0]
    shutil.rmtree(page, ignore_errors=True)
    page.mkdir(parents=True)
    metas = [json.loads((WORK / n / 'meta.json').read_text()) for n in names]
    content = tab_contents()[metas[0]['tab']]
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


def trace(args):
    module, plan = load(chosen([args.scene])[0], [])
    t, x, y, pressure, altitude, azimuth = np.array(module.build(plan, None).strokes[args.stroke]['samples']).T[:, ::2]
    unit = max(np.ptp(x), np.ptp(y)) / 2
    lean = 1 / np.tan(np.radians(altitude))
    tilt = [np.degrees(np.arctan(lean * axis(np.radians(azimuth)))) for axis in (np.cos, np.sin)]
    rows = np.column_stack([(x - (x.min() + x.max()) / 2) / unit, (y - (y.min() + y.max()) / 2) / unit, pressure, *tilt])
    samples = ',\n'.join(f'  {json.dumps([round(v, n) for v, n in zip(row, (4, 4, 4, 1, 1))])}' for row in rows.tolist())
    Path(args.out).write_text(f'{{\n "clip": "{module.CLIP}", "seconds": {t[-1]:.3f},\n "samples": [\n{samples}\n ]\n}}\n')
    print(f'{args.out}: {len(rows)} samples over {t[-1]:.2f} s')


def install(args):
    for name in args.names:
        meta = json.loads((WORK / name / 'meta.json').read_text())
        shutil.copy(WORK / name / f'{name}.webm', SITE / f"site/public/assets/landing/{meta['clip']}.webm")
        shutil.copy(WORK / name / 'poster.webp', SITE / f"site/public/assets/landing/{meta['clip']}.webp")
        bright_take = WORK / name / f'{name}-hdr.webm'
        if bright_take.exists():
            shutil.copy(bright_take, SITE / f"site/public/assets/landing/{meta['clip']}-hdr.webm")
        approved = json.loads(APPROVED.read_text()) if APPROVED.exists() else {}
        approved[meta['clip']] = {k: meta[k] for k in ('scene', 'set', 'app', 'build', 'scene_sha256', 'quality')}
        APPROVED.write_text(json.dumps(approved, indent=1, sort_keys=True) + '\n')
        footage = json.loads(FOOTAGE.read_text())
        footage[f"landing/{meta['clip']}"] = {'seconds': int(meta['seconds']) if meta['seconds'] % 1 == 0 else meta['seconds'], 'fade': FADE_S, **({'hdr': True} if bright_take.exists() else {})}
        FOOTAGE.write_text('{\n' + ',\n'.join(f' {json.dumps(clip)}: {json.dumps(facts)}' for clip, facts in sorted(footage.items())) + '\n}\n')
        print(f"site/public/assets/landing/{meta['clip']}.webm and .webp, recorded in {APPROVED.relative_to(SITE)} and {FOOTAGE.relative_to(SITE)}")


def main():
    parser = argparse.ArgumentParser(description='Make a landing tour video from a scene with the app engine.')
    commands = parser.add_subparsers(required=True)
    p = commands.add_parser('render', help='render scenes, check their motion and framing, cut the loops')
    p.add_argument('scenes', nargs='+', help='tabs, clips or scene files')
    p.add_argument('--set', action='append', default=[], metavar='KEY=JSON', help='override a PLAN value')
    p.add_argument('--name', help='work folder for a variant; defaults to the scene\'s CLIP')
    p.add_argument('--note', default='', help='what changed, shown on the review page')
    p.add_argument('--jobs', type=int, default=6, help='clips to render at once')
    p.set_defaults(run=render)
    p = commands.add_parser('translate', help='film approved app clips again with the app in other languages, at the quality of the approved video')
    p.add_argument('scenes', nargs='+', help='tabs, clips or scene files')
    p.add_argument('--languages', nargs='+', help='site languages; every one but English by default')
    p.add_argument('--look', action='store_true', help='only the poster and the contact sheet, without a video')
    p.add_argument('--jobs', type=int, default=2, help='videos to encode at once while the next one is filmed')
    p.set_defaults(run=translate)
    p = commands.add_parser('peek', help='render only the first and finished frames of scenes, side by side, for a quick look')
    p.add_argument('scenes', nargs='+', help='tabs, clips or scene files')
    p.add_argument('--set', action='append', default=[], metavar='KEY=JSON', help='override a PLAN value')
    p.set_defaults(run=peek)
    p = commands.add_parser('review', help='build a review page; the first name is the main video, the rest are options')
    p.add_argument('names', nargs='+')
    p.set_defaults(run=review)
    p = commands.add_parser('contact', help='stack the renders\' rows (finished frame with guides, then the painting at 20–80%%) for a self-check')
    p.add_argument('names', nargs='+')
    p.set_defaults(run=contact)
    p = commands.add_parser('tour', help='build a page of every clip in chip order, for the owner')
    p.add_argument('tabs', nargs='*', help='tabs to show; all of them by default')
    p.add_argument('--title', default='Brush tab videos')
    p.add_argument('--intro', action='append', default=[], help='a line above the clips')
    p.add_argument('--tag', default='Not released yet')
    p.add_argument('--tagged', nargs='+', default=[], metavar='CLIP', help='clips that carry the tag')
    p.set_defaults(run=tour)
    p = commands.add_parser('trace', help='write the pen path of one stroke, so an app recording can play it')
    p.add_argument('scene', help='a clip or scene file of the engine')
    p.add_argument('out')
    p.add_argument('--stroke', type=int, default=0)
    p.set_defaults(run=trace)
    p = commands.add_parser('install', help='copy approved videos into the site and record them')
    p.add_argument('names', nargs='+')
    p.set_defaults(run=install)
    args = parser.parse_args()
    args.run(args)


if __name__ == '__main__':
    main()
