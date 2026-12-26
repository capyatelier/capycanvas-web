import hashlib
import inspect
import os
import sys
from pathlib import Path

import numpy as np
from PIL import Image

ASSETS = Path(__file__).resolve().parent / 'assets'
WIDTH, HEIGHT = 1920, 1080


def rgb(code):
    return np.array([int(code[i:i + 2], 16) for i in (1, 3, 5)], np.float32)


def grid(bleed=0, scale=2):
    y, x = np.mgrid[0:(HEIGHT + 2 * bleed) * scale, 0:(WIDTH + 2 * bleed) * scale].astype(np.float32) / scale - bleed
    return x, y


def cycle(index, colours):
    return np.stack([rgb(c) for c in colours])[index.astype(int) % len(colours)]


def stripes(width=40, colours=('#f7e3cf', '#e4572e', '#f7e3cf', '#f2a65a', '#f7e3cf', '#7a1f3d'), bleed=0):
    x, _ = grid(bleed)
    return cycle(np.floor(x / width), colours)


def lines(height=27, colours=('#101418', '#f4efe6'), bleed=0):
    _, y = grid(bleed)
    return cycle(np.floor(y / height), colours)


def rays(count=36, colours=('#f3c53c', '#14513f'), bleed=0):
    x, y = grid(bleed)
    return cycle(np.floor((np.arctan2(y - HEIGHT / 2, x - WIDTH / 2) + np.pi) / (2 * np.pi) * count), colours)


def checks(size=60, left='#2b3fd6', right='#b5179e', paper='#f6f2ea', bleed=0):
    x, y = grid(bleed)
    ink = (np.floor(x / size) + np.floor(y / size)) % 2
    across = np.clip(x / WIDTH, 0, 1)[..., None]
    return np.where(ink[..., None] > 0, rgb(left) * (1 - across) + rgb(right) * across, rgb(paper))


def plaid(step=48, middle='#ffd166', edge='#ef476f', paper='#1b1035', bleed=0):
    x, y = grid(bleed)
    on = (np.abs(x % step - step / 2) > 21) | (np.abs((y + 6) % step - step / 2) > 21)
    away = np.clip(np.hypot(x - WIDTH / 2, y - HEIGHT / 2) / 1000, 0, 1)[..., None]
    return np.where(on[..., None], rgb(middle) * (1 - away) + rgb(edge) * away, rgb(paper))


def picture(make, **settings):
    recipe = f'{inspect.getsource(sys.modules[make.__module__])}{make.__name__}{sorted(settings.items())}'
    folder = Path(os.environ.get('TOUR_VIDEO_WORK', '/mnt/localssd/tour-video')) / 'art'
    file = folder / f'{make.__name__}-{hashlib.sha256(recipe.encode()).hexdigest()[:12]}.png'
    if not file.exists():
        folder.mkdir(parents=True, exist_ok=True)
        made = make(**settings)
        image = made if isinstance(made, Image.Image) else Image.fromarray(np.clip(made, 0, 255).astype(np.uint8)).reduce(2)
        partial = file.with_suffix(f'.{os.getpid()}.png')
        image.save(partial)
        partial.rename(file)
    return file
