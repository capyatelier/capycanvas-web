from pathlib import Path

import numpy as np
from PIL import Image

HERE = Path(__file__).parent
CROP = (204.8, 655, 1603.7, 1441.9)
CENTRE, WIDE = (1236, 508), 344
GRAIN = 0.02


def pixels(name, **size):
    return np.asarray(Image.open(HERE / name).convert('RGB').resize(resample=Image.LANCZOS, **size)).astype(float)


def softened(bands, sigma):
    reach = 4 * sigma
    kernel = np.exp(-np.arange(-reach, reach + 1) ** 2 / (2 * sigma ** 2))
    kernel /= kernel.sum()
    for axis in (0, 1):
        margin = [(reach, reach) if side == axis else (0, 0) for side in range(3)]
        bands = np.apply_along_axis(np.convolve, axis, np.pad(bands, margin, mode='edge'), kernel, 'valid')
    return bands


stone = pixels('head.jpg', size=(1920, 1080), box=CROP)
change = np.log(pixels('sore.png', size=(WIDE, WIDE)) + 4) - np.log(pixels('plain.png', size=(WIDE, WIDE)) + 4)
smooth = softened(change, 9)
change = smooth + GRAIN * (change - smooth)
rows, columns = np.mgrid[:WIDE, :WIDE] - WIDE / 2
fade = np.clip((1 - np.hypot(rows, columns) / (WIDE / 2)) / 0.15, 0, 1)[..., None]
left, top = CENTRE[0] - WIDE // 2, CENTRE[1] - WIDE // 2
spot = stone[top:top + WIDE, left:left + WIDE]
spot[:] = (spot + 4) * np.exp(change * fade) - 4
Image.fromarray(np.clip(stone, 0, 255).round().astype(np.uint8)).save(HERE.parent / 'marble-pimple.jpg', quality=94, subsampling=0)
