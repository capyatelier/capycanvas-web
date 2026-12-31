import subprocess
import sys
from pathlib import Path

from PIL import Image, ImageDraw

SITE = Path(__file__).resolve().parents[3]
CLIPS = ['ink-sumi-brush', 'paint-pigment-mixing', 'blending-watercolor-blender', 'paint-alla-prima', 'graphite-pencil-shading', 'paint-impasto']


def mask(width, height, radius):
    shape = Image.new('L', (width * 4, height * 4), 0)
    ImageDraw.Draw(shape).rounded_rectangle((0, 0, width * 4 - 1, height * 4 - 1), radius * 4, fill=255)
    return shape.resize((width, height), Image.LANCZOS)


def tiles(images, columns, gap=20, radius=22, width=1600):
    w = (width - (columns - 1) * gap) // columns
    h = round(w * images[0].height / images[0].width)
    rows = (len(images) + columns - 1) // columns
    sheet = Image.new('RGBA', (width, rows * h + (rows - 1) * gap), (0, 0, 0, 0))
    for i, image in enumerate(images):
        sheet.paste(image.resize((w, h), Image.LANCZOS), (i % columns * (w + gap), i // columns * (h + gap)), mask(w, h, radius))
    return sheet


def clip_frame(name, at=5.7):
    size = (576, 360)
    data = subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(at), '-i', SITE / f'public/assets/landing/{name}.webm', '-frames:v', '1',
        '-vf', 'scale=-2:360:flags=lanczos,crop=576:360', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], capture_output=True, check=True).stdout
    return Image.frombytes('RGB', size, data)


def phone(screen, scale=2):
    border, corner = round(11.5 * scale), 50 * scale
    w, h = screen.width + 2 * border, screen.height + 2 * border
    body = Image.new('RGBA', (w, h), (0, 0, 0, 0))
    body.paste((74, 76, 81), (0, 0, w, h), mask(w, h, corner + border))
    body.paste((11, 12, 14), (scale, scale, w - scale, h - scale), mask(w - 2 * scale, h - 2 * scale, corner + border - scale))
    body.paste(screen, (border, border), mask(screen.width, screen.height, corner))
    return body


def phones(screens, gap=72, width=2000):
    left, right = map(phone, screens)
    pair = Image.new('RGBA', (left.width * 2 + gap, left.height), (0, 0, 0, 0))
    pair.paste(left, (0, 0))
    pair.paste(right, (left.width + gap, 0))
    return pair.resize((width, round(pair.height * width / pair.width)), Image.LANCZOS)


shots, output = Path(sys.argv[1]), Path(sys.argv[2])
output.mkdir(parents=True, exist_ok=True)
shot = lambda name: Image.open(shots / f'{name}.png').convert('RGB')

gallery = shot('gallery')
pictures = {
    'gallery': tiles([gallery.crop((0, 0, gallery.width, round(gallery.width * 806 / 1600)))], 1),
    'paint': tiles([clip_frame(name) for name in CLIPS], 3),
    'selection': tiles([shot(name).crop((520, 80, 1440, 1060)) for name in ('selection-stroke', 'selection-snapped', 'selection-cut-out')], 3),
    'phones': phones([shot('phone-left'), shot('phone-right')]),
}
for name, picture in pictures.items():
    picture.save(output / f'{name}.webp', quality=90, method=6)
    print(name, *picture.size)
