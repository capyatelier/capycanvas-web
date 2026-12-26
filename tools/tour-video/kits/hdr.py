import hashlib
import os
import struct
import subprocess
import time
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw

from art import ASSETS
from kits.photo import middle, panels, press

LIST_EDGE = 7
WHITE_NITS, PEAK_NITS = 203, 10000
WIDE_TO_SRGB = np.linalg.inv(np.array([[0.627403896, 0.329283038, 0.043313066], [0.069097289, 0.919540395, 0.011362316], [0.016391439, 0.088013308, 0.895595253]]))


def light(signal):
    root = np.clip(signal, 0, 1) ** (1 / 78.84375)
    return (np.maximum(root - 0.8359375, 0) / (18.8515625 - 18.6875 * root)) ** (1 / 0.1593017578125) * PEAK_NITS / WHITE_NITS


def read(name):
    file = ASSETS / name
    probe = ['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', str(file)]
    width, height = map(int, subprocess.run(probe, capture_output=True, text=True, check=True).stdout.strip().split(','))
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', str(file), '-frames:v', '1', '-vf', 'scale=in_color_matrix=bt2020:in_range=pc:out_range=pc:flags=accurate_rnd+full_chroma_int',
                          '-f', 'rawvideo', '-pix_fmt', 'rgb48le', '-'], capture_output=True, check=True).stdout
    return np.maximum(light(np.frombuffer(raw, '<u2').reshape(height, width, 3) / 65535) @ WIDE_TO_SRGB.T, 0)


def write_exr(path, image):
    height, width = image.shape[:2]
    field = lambda name, kind, value: name.encode() + b'\0' + kind.encode() + b'\0' + struct.pack('<i', len(value)) + value
    channels = b''.join(c + b'\0' + struct.pack('<iIii', 2, 0, 1, 1) for c in (b'B', b'G', b'R')) + b'\0'
    box = struct.pack('<4i', 0, 0, width - 1, height - 1)
    head = (b'v/1\x01' + struct.pack('<i', 2) + field('channels', 'chlist', channels) + field('compression', 'compression', b'\0') + field('dataWindow', 'box2i', box)
            + field('displayWindow', 'box2i', box) + field('lineOrder', 'lineOrder', b'\0') + field('pixelAspectRatio', 'float', struct.pack('<f', 1))
            + field('screenWindowCenter', 'v2f', struct.pack('<2f', 0, 0)) + field('screenWindowWidth', 'float', struct.pack('<f', 1)) + b'\0')
    row = width * 12
    offsets = len(head) + 8 * height + np.arange(height, dtype='<u8') * (row + 8)
    lines = [struct.pack('<ii', y, row) + image[y].T[::-1].astype('<f4').tobytes() for y in range(height)]
    path.write_bytes(head + offsets.astype('<u8').tobytes() + b''.join(lines))


def write_png(path, image):
    signal = np.where(image <= 0.0031308, image * 12.92, 1.055 * np.maximum(image, 1e-9) ** (1 / 2.4) - 0.055)
    Image.fromarray(np.round(np.clip(signal, 0, 1) * 255).astype(np.uint8)).save(path)


WRITERS = {'exr': write_exr, 'png': write_png}


def stored(name, make, kind='exr'):
    folder = Path(os.environ.get('TOUR_VIDEO_WORK', '/mnt/localssd/tour-video')) / 'art'
    file = folder / f'{name}.{kind}'
    if not file.exists():
        folder.mkdir(parents=True, exist_ok=True)
        partial = file.with_suffix(f'.{os.getpid()}.{kind}')
        WRITERS[kind](partial, make())
        partial.rename(file)
    return file


def scene_light(name, gain=1.0, kind='exr'):
    digest = hashlib.sha256((ASSETS / name).read_bytes() + repr(gain).encode()).hexdigest()[:12]
    return stored(f'{Path(name).stem}-{digest}', lambda: read(name) * gain, kind)


def split_light(name, gain, left, line=1.0):
    def halves():
        fine = read(name)[:, left:left + 960] * gain
        code = np.where(fine <= 0.0031308, fine * 12.92, 1.055 * np.maximum(fine, 1e-9) ** (1 / 2.4) - 0.055)
        code = np.round(np.clip(code, 0, 1) * 255) / 255
        coarse = np.where(code <= 0.04045, code / 12.92, ((code + 0.055) / 1.055) ** 2.4)
        coarse[:, -3:] = line
        return np.concatenate([coarse, fine], axis=1)

    digest = hashlib.sha256((ASSETS / name).read_bytes() + repr((gain, left, line)).encode()).hexdigest()[:12]
    return stored(f'{Path(name).stem}-split-{digest}', halves)


def photo_light(name, gain=1.0):
    def linear():
        signal = np.asarray(Image.open(ASSETS / name).convert('RGB'), dtype=np.float32) / 255
        return np.where(signal <= 0.04045, signal / 12.92, ((signal + 0.055) / 1.055) ** 2.4) * gain

    digest = hashlib.sha256((ASSETS / name).read_bytes() + repr(gain).encode()).hexdigest()[:12]
    return stored(f'{Path(name).stem}-{digest}', linear)


def signal(linear):
    return [12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055 for v in linear]


def tone_dial(app, across, along):
    if app.hdr:
        return
    panels(app, ('proof', (260, 60), (520, 560)))
    press(app, 'SDR')
    left, top, _, _ = app.find('Proof', 'Group')
    x, y = left + 130, top + 152.5
    app.touch([(0, [x, y]), (0.1, [x, y]), (0.7, [x + across, y + along]), (0.9, [x + across, y + along])])
    app.run()
    app.dots.clear()
    app.show()


def settled(app, ready, tries=150):
    for _ in range(tries):
        app.wait(0.2)
        app.run()
        if ready():
            return
        time.sleep(0.1)
    raise TimeoutError('the app is still busy')


def export(app, output, name):
    file = Path(os.environ.get('TOUR_VIDEO_WORK', '/mnt/localssd/tour-video')) / 'art' / f'{os.getpid()}-{name}'
    file.unlink(missing_ok=True)
    export_list(app)
    press(app, output, 'MenuItemRadio')
    app.ask('choose', files=[str(file)])
    settled(app, lambda: exported(app, file))
    return file


def seen(app, label, role):
    return any((n['label'], n['role']) == (label, role) for n in app.controls())


def export_list(app):
    settled(app, lambda: seen(app, 'Output', 'ComboBox') or app.invoke('export_document'))
    combo = middle(app.find('Output', 'ComboBox'))
    press(app, 'Output', 'ComboBox')
    settled(app, lambda: seen(app, 'HDR JPEG', 'MenuItemRadio'))
    return combo


def exported(app, file):
    if seen(app, 'Choose File…', 'Button'):
        press(app, 'Choose File…', 'Button')
    return file.exists() and file.stat().st_size > 0


def another(app, **window):
    picker, _, _, _, binary = app.app.args[:5]
    return type(app)(binary, picker, hdr=app.hdr, **window)


def card(height, width, radius):
    image = Image.new('L', (2 * width, 2 * height))
    ImageDraw.Draw(image).rounded_rectangle((0, 0, 2 * width - 1, 2 * height - 1), 2 * radius, fill=255)
    return np.asarray(image.resize((width, height), Image.LANCZOS), dtype=np.float32)[..., None] / 255


def list_box(app):
    rows = [n['rect'] for n in app.controls() if n['role'] == 'MenuItemRadio']
    left, top = app.seen(min(r[0] for r in rows) - LIST_EDGE, min(r[1] for r in rows) - LIST_EDGE)
    right, bottom = app.seen(max(r[0] + r[2] for r in rows) + LIST_EDGE, max(r[1] + r[3] for r in rows) + LIST_EDGE)
    return [round(v) for v in (left, top, right, bottom)]
