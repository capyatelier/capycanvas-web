import argparse
import json
import os
import re
import subprocess
import tempfile
from functools import cache
from pathlib import Path

import numpy as np

QUALITY, WORST_TENTH, GRAIN, CRF = 91.5, 88, .8, (28, 42)
BUSY_RATE, BUSY_CRF = 800_000, 48
BLOCK = 24
SEARCH, FINISH = 5, 1


def ffmpeg(*args):
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', *map(str, args)], check=True)


def facts(path):
    probe = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height,pix_fmt', '-of', 'json', path], check=True, capture_output=True, text=True)
    return json.loads(probe.stdout)['streams'][0]


def rate(webm):
    probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=bit_rate', '-of', 'csv=p=0', webm], check=True, capture_output=True, text=True)
    return int(probe.stdout)


def encode(source, webm, crf, size=None, threads=4, speed=1, most=0, stats=None):
    hdr = facts(source)['pix_fmt'] == 'yuv420p10le'
    color = ('bt2020nc', 'bt2020', 'smpte2084') if hdr else ('bt709', 'bt709', 'bt709')
    scale = ['-vf', f'scale={size[0]}:{size[1]}:flags=lanczos'] if size else []
    for number in (1, 2) if stats and not os.path.exists(f'{stats}-0.log') else (2,) if stats else (0,):
        ffmpeg('-i', source, *scale, '-c:v', 'libvpx-vp9', '-profile:v', 2 if hdr else 0, '-pix_fmt', 'yuv420p10le' if hdr else 'yuv420p',
               '-crf', crf, '-b:v', most, '-deadline', 'good', '-cpu-used', 4 if number == 1 else speed, '-aq-mode', 0,
               '-row-mt', 1, '-tile-columns', 0 if threads == 1 else 1, '-threads', threads, '-g', 9999,
               '-colorspace', color[0], '-color_primaries', color[1], '-color_trc', color[2], '-color_range', 'tv',
               *(['-auto-alt-ref', 1, '-lag-in-frames', 25, '-passlogfile', stats, '-pass', number] if number else []),
               '-an', *(['-f', 'null', '-'] if number == 1 else [webm]))


def score(source, webm, size=None, threads=4):
    with tempfile.TemporaryDirectory() as folder:
        log = f'{folder}/vmaf.json'
        plain = (f'scale={size[0]}:{size[1]}:flags=lanczos,' if size else '') + 'format=yuv420p,setpts=PTS-STARTPTS'
        ffmpeg('-i', webm, '-i', source, '-lavfi', f'[0]{plain}[a];[1]{plain}[b];[a][b]libvmaf=n_threads={threads}:n_subsample=3:log_fmt=json:log_path={log}', '-f', 'null', '-')
        frames = sorted(frame['metrics']['vmaf'] for frame in json.loads(Path(log).read_text())['frames'])
    return sum(frames) / len(frames), frames[len(frames) // 10]


@cache
def texture(path, size):
    width, height = size
    raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', path, '-vf', f"select='not(mod(n-15,40))',scale={width}:{height}:flags=lanczos,format=gray",
                          '-fps_mode', 'passthrough', '-f', 'rawvideo', '-'], check=True, capture_output=True).stdout
    frames = np.frombuffer(raw, np.uint8).reshape(-1, height, width).astype(float)
    sums = np.pad(np.pad(frames, ((0, 0), (3, 2), (3, 2)), 'edge').cumsum(1).cumsum(2), ((0, 0), (1, 0), (1, 0)))
    smooth = (sums[:, 5:, 5:] - sums[:, :-5, 5:] - sums[:, 5:, :-5] + sums[:, :-5, :-5])[:, :height, :width] / 25
    rows, columns = height // BLOCK, width // BLOCK
    return (frames - smooth)[:, :rows * BLOCK, :columns * BLOCK].reshape(-1, rows, BLOCK, columns, BLOCK).std((2, 4))


def grain(source, webm, size=None):
    size = size or (facts(source)['width'], facts(source)['height'])
    texture_kept = texture.__wrapped__(webm, size)
    drawn = texture(source, size)
    faint = (drawn > .7) & (drawn < 5)
    return float(np.median(texture_kept[faint] / drawn[faint])) if faint.any() else 1.0


def search(source, take, size, quality, worst, least, threads, stats):
    def passes(crf):
        encode(source, take, crf, size, threads, SEARCH, stats=stats)
        tried[crf] = os.path.getsize(take)
        if grain(source, take, size) < least:
            return False
        mean, tenth = score(source, take, size, threads)
        return mean >= quality and tenth >= worst

    tried, (low, high) = {}, CRF
    best = low
    if not passes(high):
        high -= 2
    elif rate(take) > BUSY_RATE:
        best, low, high = high, high + 2, BUSY_CRF
    else:
        best, low = high, high + 2
    while low <= high:
        crf = 2 * ((low + high) // 4)
        if passes(crf):
            best, low = crf, crf + 2
        else:
            high = crf - 2
    if best not in tried:
        passes(best)
    return tried[best], best


def shrink(source, webm, size=None, quality=QUALITY, worst=WORST_TENTH, least=GRAIN, threads=4, most=0):
    with tempfile.TemporaryDirectory(dir=Path(webm).parent) as folder:
        stats, take = f'{folder}/stats', f'{folder}/take.webm'
        if most:
            crf = CRF[1]
        else:
            _, crf, stats = min((*search(source, take, size, quality, worst, least, threads, way), way) for way in ('', stats))
        encode(source, webm, crf, size, threads, FINISH, most, stats)
    return f"{crf}{'x2' if stats else ''}", (*score(source, webm, size, threads), grain(source, webm, size))


def alike(source, webm, quality, size=None, threads=4, most=0):
    crf, passes = re.fullmatch(r'(\d+)(x2)?', quality).groups()
    with tempfile.TemporaryDirectory(dir=Path(webm).parent) as folder:
        encode(source, webm, crf, size, threads, FINISH, most, f'{folder}/stats' if passes else None)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description='Encode a lossless take as the smallest WebM that still looks like it.')
    parser.add_argument('source')
    parser.add_argument('webm')
    parser.add_argument('--size', help='WIDTHxHEIGHT; the size of the take by default')
    parser.add_argument('--quality', type=float, default=QUALITY, help='lowest mean VMAF')
    parser.add_argument('--worst', type=float, default=WORST_TENTH, help='lowest VMAF of the worst tenth of the frames')
    parser.add_argument('--grain', type=float, default=GRAIN, help='smallest share of the faint texture to keep')
    parser.add_argument('--most', type=int, default=0, help='highest bits per second, for clips that move all over the frame')
    parser.add_argument('--threads', type=int, default=4)
    parser.add_argument('--like', help='the crf another take of this video ended up with, such as 38 or 38x2, instead of a search')
    args = parser.parse_args()
    size = tuple(map(int, args.size.split('x'))) if args.size else None
    if args.like:
        alike(args.source, args.webm, args.like, size, args.threads, args.most)
        raise SystemExit
    crf, (mean, tenth, kept) = shrink(args.source, args.webm, size, args.quality, args.worst, args.grain, args.threads, args.most)
    print(f'{args.webm}: {os.path.getsize(args.webm) / 1000:.0f} KB, crf {crf}, VMAF {mean:.1f}, worst tenth {tenth:.1f}, grain {kept:.0%}')
