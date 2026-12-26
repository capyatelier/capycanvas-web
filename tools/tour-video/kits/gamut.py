import os
import struct
import zlib
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter

from film import HEIGHT, WIDTH

PRIMARIES = {'srgb': [(0.64, 0.33), (0.30, 0.60), (0.15, 0.06)], 'adobe': [(0.64, 0.33), (0.21, 0.71), (0.15, 0.06)],
             'p3': [(0.68, 0.32), (0.265, 0.69), (0.15, 0.06)], 'prophoto': [(0.7347, 0.2653), (0.1596, 0.8404), (0.0366, 0.0001)]}
D50, D65 = (0.3457, 0.3585), (0.3127, 0.3290)
WHITES = {'srgb': D65, 'adobe': D65, 'p3': D65, 'prophoto': D50}
CONES = np.array([[0.8951, 0.2664, -0.1614], [-0.7502, 1.7135, 0.0367], [0.0389, -0.0685, 1.0296]])
OKLAB_CONES = np.array([[0.8189330101, 0.3618667424, -0.1288597137], [0.0329845436, 0.9293118715, 0.0361456387], [0.0482003018, 0.2643662691, 0.6338517070]])
OKLAB = np.array([[0.2104542553, 0.7936177850, -0.0040720468], [1.9779984951, -2.4285922050, 0.4505937099], [0.0259040371, 0.7827717662, -0.8086757660]])
GAMMA = 1.8
BACKDROP = 0.006
CENTRE = (0.485, 0.525)


def tristimulus(xy):
    x, y = xy
    return np.array([x / y, 1, (1 - x - y) / y])


def adapt(source, target):
    scale = (CONES @ tristimulus(target)) / (CONES @ tristimulus(source))
    return np.linalg.inv(CONES) @ np.diag(scale) @ CONES


def to_xyz(space, white):
    corners = np.array([tristimulus(xy) for xy in PRIMARIES[space]]).T
    own = corners * np.linalg.solve(corners, tristimulus(WHITES[space]))
    return own if WHITES[space] == white else adapt(WHITES[space], white) @ own


def hue_plane(width, height, lightness, centre, reach):
    y, x = np.mgrid[0:height, 0:width]
    step = reach / (height / 2)
    lab = np.stack([np.full(x.shape, lightness), (x - width * centre[0]) * step, -(y - height * centre[1]) * step], -1)
    return (lab @ np.linalg.inv(OKLAB).T) ** 3 @ np.linalg.inv(OKLAB_CONES).T


def inside(xyz, space):
    rgb = xyz @ np.linalg.inv(to_xyz(space, D65)).T
    return ((rgb >= -1e-4) & (rgb <= 1.0001)).all(-1)


def fixed(value):
    return struct.pack('>i', round(value * 65536))


def profile(space, name):
    xyz = to_xyz(space, D50)
    text = lambda words: b'mluc' + bytes(4) + struct.pack('>2I2s2s2I', 1, 12, b'en', b'US', 2 * len(words), 28) + words.encode('utf-16-be')
    point = lambda values: b'XYZ ' + bytes(4) + b''.join(fixed(v) for v in values)
    curve = b'curv' + bytes(4) + struct.pack('>IH', 1, round(GAMMA * 256))
    tags = {b'desc': text(name), b'cprt': text('CC0'), b'wtpt': point((0.9642, 1, 0.8249)), b'rTRC': curve, b'gTRC': curve, b'bTRC': curve,
            b'rXYZ': point(xyz[:, 0]), b'gXYZ': point(xyz[:, 1]), b'bXYZ': point(xyz[:, 2])}
    table, body, start = b'', b'', 128 + 4 + 12 * len(tags)
    for tag, data in tags.items():
        table += tag + struct.pack('>2I', start + len(body), len(data))
        body += data + bytes(-len(data) % 4)
    size = start + len(body)
    head = (struct.pack('>I4sI4s4s4s', size, bytes(4), 0x04300000, b'mntr', b'RGB ', b'XYZ ') + struct.pack('>6H', 2025, 1, 1, 0, 0, 0) + b'acsp'
            + bytes(28) + fixed(0.9642) + fixed(1) + fixed(0.8249) + bytes(48))
    return head + struct.pack('>I', len(tags)) + table + body


def write_deep_png(path, linear, icc):
    pixels = np.round(np.clip(linear, 0, 1) ** (1 / GAMMA) * 65535).astype('>u2')
    height, width = pixels.shape[:2]
    chunk = lambda kind, data: struct.pack('>I', len(data)) + kind + data + struct.pack('>I', zlib.crc32(kind + data))
    rows = b''.join(b'\0' + pixels[y].tobytes() for y in range(height))
    path.write_bytes(b'\x89PNG\r\n\x1a\n' + chunk(b'IHDR', struct.pack('>2I5B', width, height, 16, 2, 0, 0, 0)) + chunk(b'iCCP', b'chart\0\0' + zlib.compress(icc))
                     + chunk(b'IDAT', zlib.compress(rows, 4)) + chunk(b'IEND', b''))


def chart(name, lines=None):
    big = (2 * WIDTH, 2 * HEIGHT)
    xyz = hue_plane(*big, 0.72, CENTRE, 0.265)
    colours = xyz @ adapt(D65, D50).T @ np.linalg.inv(to_xyz('prophoto', D50)).T
    colours[~inside(xyz, 'prophoto')] = BACKDROP
    small = colours.reshape(HEIGHT, 2, WIDTH, 2, 3).mean((1, 3))
    if lines is not None:
        small[lines] = 0.95
    folder = Path(os.environ.get('TOUR_VIDEO_WORK', '/mnt/localssd/tour-video')) / 'art'
    folder.mkdir(parents=True, exist_ok=True)
    file = folder / f'gamut-{name}.png'
    write_deep_png(file, small, profile('prophoto', 'ProPhoto RGB'))
    return file


def grown(shape, reach):
    kind = ImageFilter.MaxFilter if reach > 0 else ImageFilter.MinFilter
    return np.asarray(Image.fromarray(shape.astype(np.uint8) * 255).filter(kind(2 * abs(reach) + 1))) > 127


def smoothed(shape, radius):
    return np.asarray(Image.fromarray(shape.astype(np.uint8) * 255).filter(ImageFilter.GaussianBlur(radius))) > 127


def rim(shape, turns=1440):
    height, width = shape.shape
    x, y = width * CENTRE[0], height * CENTRE[1]
    angles = np.linspace(-np.pi, np.pi, turns, endpoint=False)
    radii = np.arange(0, width)
    across = np.round(x + np.cos(angles)[:, None] * radii).astype(int)
    down = np.round(y + np.sin(angles)[:, None] * radii).astype(int)
    held = (across >= 0) & (across < width) & (down >= 0) & (down < height)
    held[held] = shape[down[held], across[held]]
    return np.cumprod(held, axis=1).sum(1).astype(float)


def outward(inner, outer):
    height, width = inner.shape
    y, x = np.mgrid[0:height, 0:width]
    x, y = x - width * CENTRE[0], y - height * CENTRE[1]
    turn = (np.arctan2(y, x) + np.pi) / (2 * np.pi)
    near, far = (np.interp(turn, np.arange(len(r) + 1) / len(r), [*r, r[0]]) for r in (rim(inner), rim(outer)))
    return (np.hypot(x, y) - near) / np.maximum(far - near, 1)
