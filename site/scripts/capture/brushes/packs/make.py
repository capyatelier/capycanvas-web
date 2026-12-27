import io
import os
import plistlib
import sqlite3
import struct
import subprocess
import tempfile
import uuid
import zipfile
from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).resolve().parent
APP = Path(os.environ.get('CAPY_APP', Path.home() / 'code/capycanvas'))
TIPS = APP / 'assets/brushes/tips'
TIP = 768
GRAIN = 1536
WIDE, LONG, SAVED = 384, 6144, (4096, 256)
SIDE = np.linspace(-1, 1, TIP)
UID = plistlib.UID


def level(field, low, high):
    return np.clip((field - low) / (high - low), 0, 1)


def rank(field):
    return np.argsort(np.argsort(field, axis=None)).reshape(field.shape) / field.size


def blurred(page, scale, stretch):
    down, over = (np.exp(-2 * (np.pi * np.fft.fftfreq(n) * scale * along) ** 2) for n, along in zip(page.shape, stretch))
    return np.fft.ifft2(np.fft.fft2(page) * down[:, None] * over[None, :]).real


def even(page):
    return (page - page.mean()) / page.std()


def noise(size, scale, seed):
    return even(blurred(np.random.default_rng(seed).normal(size=(size, size)), scale, (1, 1)))


def band(scale, seed, stretch=(1, 1)):
    return even(blurred(np.random.default_rng(seed).normal(size=(2 * WIDE, LONG)), scale, stretch)[:WIDE])


def line(scale, seed, size=TIP):
    row = np.random.default_rng(seed).normal(size=size * 2)
    return even(np.convolve(row, np.exp(-.5 * (np.arange(-4 * scale, 4 * scale + 1) / scale) ** 2), 'same')[size // 2:size // 2 + size])


def tooth(size, coarse, seed, hard, crumbs):
    field = rank(noise(size, coarse, seed) + crumbs * (.55 * noise(size, coarse * .36, seed + 1) + .35 * noise(size, coarse * .12, seed + 2)))
    return level(field, .5 - hard / 2, .5 + hard / 2)


def png(field):
    out = io.BytesIO()
    Image.fromarray((np.clip(field, 0, 1) * 255).round().astype(np.uint8), 'L').save(out, 'PNG')
    return out.getvalue()


def trimmed(name):
    page = Image.open(TIPS / f'{name}.png').convert('L')
    return page.crop(page.point(lambda value: 255 if value > 10 else 0).getbbox())


def tip(name, share=.96):
    page = trimmed(name)
    scale = int(TIP * share) / max(page.size)
    page = page.resize((int(page.width * scale), int(page.height * scale)), Image.LANCZOS)
    sheet = Image.new('L', (TIP, TIP))
    sheet.paste(page, ((TIP - page.width) // 2, (TIP - page.height) // 2))
    return np.asarray(sheet) / 255.


STAMP = {
    'plotSpacing': .05, 'plotJitter': 0., 'shapeRotation': 0., 'oriented': False, 'shapeScatter': 0., 'shapeCount': 0., 'shapeRandomise': False,
    'maxSize': .3, 'minSize': 0., 'maxOpacity': 1., 'minOpacity': 0., 'paintSize': .5, 'paintOpacity': 1., 'dynamicsGlazedFlow': 1.,
    'dynamicsPressureSize': 0., 'dynamicsPressureOpacity': 0., 'textureApplication': 1, 'textureScale': .55, 'textureMovement': 1., 'textureZoom': 1.,
    'grainDepth': 1., 'grainDepthMinimum': 0., 'textureContrast': 0., 'textureBrightness': 0., 'grainOrientation': 1, 'previewSize': .7,
    'plotSmoothing': 0., 'shapeInverted': False, 'textureInverted': False, 'version': 2, 'plotSpacingVersion': 1, 'stamp': False,
}


def brushset(name, brushes):
    ids = [str(uuid.uuid5(uuid.NAMESPACE_URL, f'capycanvas/{name}/{brush}')).upper() for brush, *_ in brushes]
    with zipfile.ZipFile(HERE / f'{name}.brushset', 'w', zipfile.ZIP_DEFLATED) as pack:
        for key, (brush, shape, grain, settings) in zip(ids, brushes):
            objects = ['$null', {**STAMP, **settings, 'name': UID(2), '$class': UID(3)}, brush, {'$classname': 'SilicaBrush', '$classes': ['SilicaBrush', 'NSObject']}]
            archive = {'$version': 100000, '$archiver': 'NSKeyedArchiver', '$top': {'root': UID(1)}, '$objects': objects}
            pack.writestr(f'{key}/Brush.archive', plistlib.dumps(archive, fmt=plistlib.FMT_BINARY))
            pack.writestr(f'{key}/Shape.png', png(shape))
            pack.writestr(f'{key}/Grain.png', png(grain))
        pack.writestr('brushset.plist', plistlib.dumps({'name': name, 'brushes': ids}, fmt=plistlib.FMT_BINARY))


def broken_color():
    grain = np.clip(tooth(GRAIN, 5, 71, .8, .8) * .8 + .1 + .10 * noise(GRAIN, 1.2, 80), 0, 1)
    shared = {'textureApplication': 1, 'grainBlendMode': 27, 'dynamicsPressureSize': 1., 'minSize': 0., 'maxSize': .4, 'textureScale': .5, 'grainDepth': .3}
    brushset('Broken Color', [
        ('Loaded Dabs', tip('gouache-r3-unequal-tuft-1-01'), grain, {**shared, 'maxSize': 1.2, 'paintSize': .815, 'plotSpacing': .27, 'shapeScatter': .05, 'plotJitter': .24,
         'dynamicsJitterHue': .055, 'dynamicsJitterSaturation': .10, 'dynamicsJitterLightness': .24, 'dynamicsJitterSize': .2}),
        ('Sea Sponge', tip('sea-sponge-natural-04'), grain, {**shared, 'paintSize': .9, 'plotSpacing': .20, 'shapeScatter': 1., 'plotJitter': .12,
         'dynamicsJitterHue': .06, 'dynamicsJitterLightness': .14, 'dynamicsJitterSize': .3}),
        ('Firefly', tip('pastel-crumbs'), grain, {**shared, 'maxSize': 1.2, 'paintSize': .735, 'plotSpacing': .05, 'shapeScatter': 1., 'plotJitter': .2,
         'dynamicsJitterHue': .09, 'dynamicsJitterLightness': .12})])


def pressed(floor):
    ramp = struct.pack('>III', 12, 2, 16) + struct.pack('>4d', 0., 0., 1., 1.)
    return struct.pack('>10I', 40, 0, 0x10, floor, 0, 0, 0, 0, len(ramp), 0) + ramp


RIBBON = {'BrushSize': 'REAL', 'BrushUsePatternImage': 'INTEGER', 'BrushPatternImageArray': 'BLOB', 'BrushRibbon': 'INTEGER', 'BrushUseSpray': 'INTEGER', 'BrushRotation': 'REAL',
          'BrushSizeEffector': 'BLOB', 'BrushSubColor': 'INTEGER', 'BrushStrokeSubColor': 'INTEGER'}


def sutg(name, brushes):
    path = HERE / f'{name}.sutg'
    path.unlink(missing_ok=True)
    book = sqlite3.connect(path)
    book.execute('CREATE TABLE Node(NodeName TEXT, NodeVariantID INTEGER)')
    book.execute('CREATE TABLE MaterialFile(OriginalPath TEXT, FileData BLOB)')
    book.execute(f"CREATE TABLE Variant(VariantID INTEGER, {', '.join(f'{key} {kind}' for key, kind in RIBBON.items())})")
    for at, (brush, strip, size) in enumerate(brushes, 1):
        key = f'0:data:{at}-0'
        book.execute('INSERT INTO Node VALUES (?,?)', (brush, at))
        book.execute(f"INSERT INTO Variant VALUES ({', '.join('?' * (len(RIBBON) + 1))})", (at, size, 1, bytes(6) + key.encode('utf-16le') + bytes(2), 1, 0, 0., pressed(2), 0, 0))
        book.execute('INSERT INTO MaterialFile VALUES (?,?)', (key, png(1 - strip.T)))
    book.commit()
    book.close()


def dry(seed, base, uneven, edge):
    body = base + .09 * line(30, seed) + uneven * line(3.4, seed + 1) + .10 * line(1.6, seed + 2) - edge * level(np.abs(SIDE), .35, 1.) ** 1.3
    split = level(line(3.4, seed + 3) + 2.0 - 1.7 * level(np.abs(SIDE), .5, 1.), 0, .4)
    return np.clip(body, 0, 1) * split * level(1 - np.abs(SIDE), 0, .01)


def swept(texture, seed, press, uneven, edge, lean=0.):
    up, at = np.linspace(-1, 1, WIDE)[:, None], np.arange(LONG)[None, :]
    sway = .05 * band(120, seed, (1, 4)) + .014 * band(20, seed + 1, (1, 8))
    load = np.interp(up + sway, SIDE, np.clip(dry(seed, .84, uneven, edge), 0, 1), left=0, right=0) * (1 - lean * (up + 1) / 2)
    load = load * press + (.12 * band(7, seed + 2, (1, 22)) + .09 * band(34, seed + 3, (1, 5))) * level(load, 0, .25)
    start = (.34 + .12 * line(16, seed + 4, WIDE) + .13 * line(3.4, seed + 5, WIDE) + .26 * up[:, 0] ** 2)[:, None] * WIDE
    stop = (.10 + .10 * np.abs(line(14, seed + 6, WIDE)) + .10 * np.abs(line(3, seed + 7, WIDE)) + .20 * up[:, 0] ** 2)[:, None] * WIDE
    strip = level(load - texture, 0, .06) * level(at - start, 0, 5) * level(LONG - stop - at, 0, 5)
    return np.asarray(Image.fromarray((strip * 255).astype(np.uint8)).resize(SAVED, Image.LANCZOS)) / 255.


def dots(pitch=26.):
    row, col = np.mgrid[0:WIDE, 0:LONG].astype(float)
    turn = np.radians(45)
    a, b = (col * np.cos(turn) + row * np.sin(turn)) / pitch, (-col * np.sin(turn) + row * np.cos(turn)) / pitch
    return np.clip(.5 - .25 * (np.cos(2 * np.pi * a) + np.cos(2 * np.pi * b)) + .025 * band(2, 23), 0, 1)


def timber():
    row, col = np.mgrid[0:WIDE, 0:LONG].astype(float)
    rings = row + 26 * band(70, 31, (1, 5)) + 7 * band(24, 32, (1, 6))
    for middle, lane, reach in ((720, 150, 75), (1750, 250, 90), (2900, 120, 70), (3700, 240, 80), (4650, 140, 74), (5500, 250, 86)):
        rings = rings + np.sign(row - lane + .01) * 80 * np.exp(-(np.hypot((col - middle) / 3.2, row - lane) / reach) ** 2)
    return np.clip(.5 + .40 * np.sin(2 * np.pi * rings / 23.) + .20 * (rank(band(1.6, 33, (1, 14))) - .5), 0, 1)


def print_shop():
    sutg('Print Shop', [('Halftone', swept(dots(), 401, 1.08, .14, .50, .52), 260.),
                        ('Woodcut', swept(timber(), 421, .92, .20, .50), 265.),
                        ('Speckle', swept(rank(band(2.2, 1) + .5 * band(5, 2)), 441, .86, .24, .50), 260.)])


def tuft(value, seed, reach=.085, thick=.07, soft=.16):
    x = np.linspace(-1, 1, TIP)[None, :]
    lag = (line(16, seed) * .5 + line(4, seed + 1) * .6)[:, None] * reach - (SIDE[:, None] ** 2) * .10
    half = thick * (1 + .45 * line(6, seed + 2))[:, None].clip(.45, 2)
    field = value[:, None] * level(1 - np.abs(x - lag) / half, 0, soft)
    page = Image.fromarray((np.clip(field, 0, 1) * 255).astype(np.uint8).T).resize((TIP, TIP * 4), Image.LANCZOS)
    return np.asarray(page.crop((0, (TIP * 4 - TIP) // 2, TIP, (TIP * 4 + TIP) // 2))) / 255.


def banded():
    body = .80 + .14 * line(30, 21) + .17 * line(3.6, 22) + .08 * line(1.6, 26) - .34 * level(np.abs(SIDE), .5, 1.)
    split = level(line(13, 25) + .5 * line(3, 27) + .85 - .5 * level(np.abs(SIDE), .6, 1.), -.25, .5) * level(line(3, 24) + 1.7, 0, .7)
    return np.clip(body, 0, 1) * split * level(1 - np.abs(SIDE), 0, .01)


def torn_sumi():
    paper = np.clip(tooth(1024, 24, 31, .8, .13) * .78 + .11 + .13 * noise(1024, 1.15, 77) + .06 * noise(1024, 3, 78), 0, 1)
    rain = np.asarray(trimmed('ink-splash-natural-02').resize((TIP, TIP), Image.LANCZOS)) / 255.
    tips = {'dry': tuft(dry(301, .77, .22, .42), 340), 'reed': tuft(np.minimum(banded(), dry(311, .82, .2, .36)), 354), 'rain': rain, 'paper': paper}
    with tempfile.TemporaryDirectory() as folder:
        folder = Path(folder)
        for key, field in tips.items():
            (folder / f'{key}.gray').write_bytes((np.clip(field, 0, 1) * 255).astype(np.uint8).tobytes())
        rows = [('Flying Dry', 32., 'dry', 15, 1, 0, 25, 230), ('Broken Reed', 58., 'reed', 15, 1, 0, 25, 230), ('Ink Rain', 0., 'rain', 0, 55, 1, 100, 200)]
        (folder / 'brushes.tsv').write_text('\n'.join('\t'.join(map(str, row)) for row in rows))
        (folder / 'Cargo.toml').write_text(f'[package]\nname = "abr"\nedition = "2024"\n[[bin]]\nname = "abr"\npath = "{HERE / "abr.rs"}"\n[workspace]\n[dependencies]\npsd-format = {{ path = "{APP / "crates/psd-format"}" }}\n')
        subprocess.run(['cargo', 'run', '--release', '--quiet', '--', folder, HERE / 'Torn Sumi.abr'], cwd=folder, check=True)


if __name__ == '__main__':
    broken_color()
    print_shop()
    torn_sumi()
