import io
import struct
import subprocess
import sys
from pathlib import Path

import numpy
from PIL import Image

CLIPS = Path(__file__).parents[3] / 'public/assets/landing'
TAKES, OUT = Path(sys.argv[1]), Path(sys.argv[2])
FADE = 0.25
CORNER = 20
KEY_FRAME_EVERY = 60
TAIL = 6
MATERIALS = [
    ('graphite-pencil-shading', 0.5, 2.9),
    ('watercolor', 2.8, 3.0),
    ('paint-pigment-mixing', 0.1, 2.8),
    ('paint-alla-prima', 2.8, 2.7),
    ('effects-live-halftone', 2.0, 3.0),
]
VIDEOS = {
    'sketch': ([(TAKES / 'together.mp4', 0.2, 14.4)], 1280, 800, 30, 80, 0.5, 13.2),
    'paint': ([(CLIPS / f'{name}.webm', start, length) for name, start, length in MATERIALS] + [(TAKES / 'mandala.mp4', 1.35, 6.5)], 1152, 720, 24, 83, 0.25, 18.72),
    'photo': ([(TAKES / 'gallery.mp4', 0.1, 15.3)], 1280, 800, 24, 78, 0.5, 10.0),
}


def read_frames(parts, width, height, rate, loop):
    command = ['ffmpeg', '-v', 'error']
    for path, start, length in parts:
        command += ['-ss', str(start), '-t', str(length), '-i', str(path)]
    chains = [f'[{i}:v]fps={rate},scale={width}:{height}:force_original_aspect_ratio=increase:flags=lanczos,crop={width}:{height},setsar=1,settb=1/{rate},format=rgb24[v{i}]' for i in range(len(parts))]
    last, clock = 'v0', 0
    for i in range(1, len(parts)):
        clock += parts[i - 1][2] - FADE
        chains.append(f'[{last}][v{i}]xfade=transition=fade:duration={FADE}:offset={clock:.3f}[x{i}]')
        last = f'x{i}'
    command += ['-filter_complex', ';'.join(chains), '-map', f'[{last}]', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-']
    raw = subprocess.run(command, capture_output=True, check=True, stdin=subprocess.DEVNULL).stdout
    frames = numpy.frombuffer(raw, numpy.uint8).reshape(-1, height, width, 3)
    count = round(loop * rate)
    share = ((numpy.arange(count) + 1) / (count + 1))[:, None, None, None]
    closing = frames[-count:] * (1 - share) + frames[:count] * share
    return numpy.concatenate([frames[count:-count], numpy.rint(closing).astype(numpy.uint8)])


def corner_mask(width, height):
    scale = 4
    size = CORNER * scale
    edge = (size - numpy.arange(size) - .5) / size
    corner = numpy.where(edge[:, None] ** 3 + edge[None, :] ** 3 > 1, 0, 255).astype(numpy.uint8)
    mask = numpy.full((height * scale, width * scale), 255, numpy.uint8)
    mask[:size, :size] = corner
    mask[:size, -size:] = corner[:, ::-1]
    mask[-size:, :size] = corner[::-1]
    mask[-size:, -size:] = corner[::-1, ::-1]
    return Image.fromarray(mask).resize((width, height), Image.LANCZOS)


def scene_starts(frames):
    small = frames[:, ::4, ::4].astype(numpy.int16)
    changed = [(numpy.abs(small[i] - small[i - 1]).max(axis=2) > 2).mean() > .3 for i in range(1, len(small))]
    starts = [0]
    for i in range(1, len(frames)):
        settled = i > 1 and changed[i - 2] and not changed[i - 1]
        if settled or i - starts[-1] >= KEY_FRAME_EVERY:
            starts.append(i)
    if (numpy.abs(small[-1] - small[-TAIL]).max(axis=2) > 2).mean() > .3:
        starts = [i for i in starts if i <= len(frames) - TAIL] + list(range(len(frames) - TAIL + 1, len(frames)))
    return starts


def chunks(data):
    at = 12
    while at < len(data):
        size = struct.unpack('<I', data[at + 4:at + 8])[0]
        yield data[at:at + 4], data[at + 8:at + 8 + size]
        at += 8 + size + (size & 1)


def chunk(name, payload):
    return name + struct.pack('<I', len(payload)) + payload + b'\0' * (len(payload) & 1)


def u24(value):
    return struct.pack('<I', value)[:3]


def animate(pictures, quality, rate):
    buffer = io.BytesIO()
    pictures[0].save(buffer, 'WEBP', save_all=True, append_images=pictures[1:], duration=1000 / rate, loop=0,
                     quality=quality, method=4, allow_mixed=False, kmin=99999, kmax=100000)
    return buffer.getvalue()


def read_u24(payload, at):
    return int.from_bytes(payload[at:at + 3], 'little')


def still(picture, quality):
    buffer = io.BytesIO()
    picture.save(buffer, 'WEBP', quality=quality, method=4, exact=True)
    return b''.join(chunk(name, data) for name, data in chunks(buffer.getvalue()) if name in (b'ALPH', b'VP8 ', b'VP8L'))


def exact_corners(payload, picture, mask, quality):
    x, y = read_u24(payload, 0) * 2, read_u24(payload, 3) * 2
    width, height = read_u24(payload, 6) + 1, read_u24(payload, 9) + 1
    box = (x, y, x + width, y + height)
    blends = not payload[15] & 2
    if not blends or mask.crop(box).getextrema()[0] == 255:
        return payload
    return payload[:15] + bytes([payload[15] | 2]) + still(picture.crop(box), quality)


def encode(name):
    parts, width, height, rate, quality, loop, still_at = VIDEOS[name]
    frames = read_frames(parts, width, height, rate, loop)
    mask = corner_mask(width, height)
    pictures = []
    for frame in frames:
        picture = Image.fromarray(frame)
        picture.putalpha(mask)
        pictures.append(picture)
    pictures[round(still_at * rate)].save(OUT / f'{name}-still.webp', quality=88, method=6)
    starts = scene_starts(frames)
    body = b''
    for start, end in zip(starts, starts[1:] + [len(pictures)]):
        clock, stop = 0, round(end * 1000 / rate) - round(start * 1000 / rate)
        if end - start == 1:
            place = u24(0) * 2 + u24(width - 1) + u24(height - 1) + u24(stop) + b'\2'
            body += chunk(b'ANMF', place + still(pictures[start], quality))
            continue
        animated = [payload for kind, payload in chunks(animate(pictures[start:end], quality, rate)) if kind == b'ANMF']
        for payload in animated:
            if clock >= stop:
                break
            index = min(end - 1, start + round(clock * rate / 1000))
            duration = min(read_u24(payload, 12), stop - clock)
            clock += duration
            shown = min(end - 1, start + round(clock * rate / 1000) - 1)
            payload = payload[:12] + u24(duration) + payload[15:]
            body += chunk(b'ANMF', exact_corners(payload, pictures[max(index, shown)], mask, quality))
    head = chunk(b'VP8X', bytes([0x12, 0, 0, 0]) + u24(width - 1) + u24(height - 1)) + chunk(b'ANIM', b'\0\0\0\0\0\0')
    data = b'WEBP' + head + body
    target = OUT / f'{name}.webp'
    target.write_bytes(b'RIFF' + struct.pack('<I', len(data)) + data)
    check(target, frames, mask, rate)


def check(target, frames, mask, rate):
    image = Image.open(target)
    clock, corners, errors = 0, 0, []
    expected = numpy.asarray(mask).astype(numpy.int16)
    for i in range(image.n_frames):
        image.seek(i)
        image.load()
        shown = numpy.asarray(image.convert('RGBA')).astype(numpy.int16)
        clock += image.info['duration']
        source = frames[min(len(frames) - 1, round(clock * rate / 1000) - 1)].astype(numpy.int16)
        corners = max(corners, numpy.abs(shown[..., 3] - expected).max())
        errors.append(numpy.abs(shown[40:-40, 40:-40, :3] - source[40:-40, 40:-40]).mean())
    print(target.name, image.n_frames, 'frames', round(clock / 1000, 2), 's', round(target.stat().st_size / 1e6, 2), 'MB',
          'corner', corners, 'mean error', round(float(numpy.mean(errors)), 2), 'worst', round(float(max(errors)), 2), 'at', int(numpy.argmax(errors)), flush=True)


for name in sys.argv[3:] or VIDEOS:
    encode(name)
