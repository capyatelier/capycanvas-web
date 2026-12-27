import json, math, subprocess, sys
from functools import lru_cache
from pathlib import Path
import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageOps
Image.MAX_IMAGE_PIXELS = None
HERE = Path('/mnt/localssd/speed'); OUT = HERE / 'mock'; FPS = 24; W, H = 1280, 720


def ease(u):
    u = min(1.0, max(0.0, u)); return u * u * u * (u * (6 * u - 15) + 10)


def part(t, a, b): return ease((t - a) / (b - a))


class Deep:
    def __init__(self, file, crop=None):
        im = Image.open(file).convert('RGB')
        if crop: im = im.crop(crop)
        self.levels, self.size = [im], im.size
        while max(im.size) > 1500 and min(im.size) > 300:
            im = im.reduce(2); self.levels.append(im)

    def view(self, cx, cy, scale, size=(W, H)):
        k = min(len(self.levels) - 1, max(0, math.floor(math.log2(1 / scale)))) if scale < 1 else 0
        im = self.levels[k]; f = im.size[0] / self.size[0]
        w, h = size[0] / scale * f, size[1] / scale * f
        x, y = cx * f - w / 2, cy * f - h / 2
        w, h = min(w, im.size[0]), min(h, im.size[1]); x, y = max(0, min(x, im.size[0] - w)), max(0, min(y, im.size[1] - h))
        return im.resize(size, Image.BICUBIC, box=(x, y, x + w, y + h))


def dive(focus, whole, near, far, u):
    s = near * (far / near) ** u
    k = (1 / s - 1 / near) / (1 / far - 1 / near)
    return focus[0] + (whole[0] - focus[0]) * k, focus[1] + (whole[1] - focus[1]) * k, s


def dot(im, at, r=17, press=1.0):
    if at is None: return im
    big = 4; n = int((r + 8) * 2) * big
    d = Image.new('RGBA', (n, n)); g = ImageDraw.Draw(d); c = n / 2; q = r * big * (1.12 - .12 * press)
    g.ellipse([c - q - 5, c - q - 5, c + q + 5, c + q + 5], fill=(0, 0, 0, 70))
    g.ellipse([c - q, c - q, c + q, c + q], fill=(255, 255, 255, 235))
    g.ellipse([c - q * .8, c - q * .8, c + q * .8, c + q * .8], fill=(210, 214, 220, 200))
    d = d.resize((n // big, n // big), Image.LANCZOS)
    im.paste(d, (round(at[0] - d.size[0] / 2), round(at[1] - d.size[1] / 2)), d)
    return im


def curve(points, n=400):
    p = np.array(points, float); p = np.vstack([2 * p[0] - p[1], p, 2 * p[-1] - p[-2]]); out = []
    for a, b, c, d in zip(p, p[1:], p[2:], p[3:]):
        u = np.linspace(0, 1, 60, endpoint=False)[:, None]
        out.append(.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u ** 2 + (3 * b - a - 3 * c + d) * u ** 3))
    q = np.vstack(out + [p[-2:-1]]); s = np.r_[0, np.cumsum(np.hypot(*np.diff(q, axis=0).T))]
    at = np.linspace(0, s[-1], n)
    return np.c_[np.interp(at, s, q[:, 0]), np.interp(at, s, q[:, 1])]


def swept(path, width, u, size=(W, H)):
    m = Image.new('L', (size[0] * 2, size[1] * 2)); g = ImageDraw.Draw(m)
    if u > 0:
        r = width
        for x, y in path[:max(1, round(u * len(path)))]: g.ellipse([x * 2 - r, y * 2 - r, x * 2 + r, y * 2 + r], fill=255)
    return m.resize(size, Image.LANCZOS)


def on(path, u): return tuple(path[min(len(path) - 1, max(0, round(u * len(path)) - 1))])


def lum(a): return a @ np.array([.3, .59, .11])


def tinted(im, colour, strength=1.0):
    a = np.asarray(im, float) / 255; l = lum(a)[..., None]; c = np.array(colour, float) / 255
    q = c + (l - lum(c)); n, x, m = q.min(2, keepdims=True), q.max(2, keepdims=True), lum(q)[..., None]
    q = np.where(n < 0, m + (q - m) * m / np.maximum(m - n, 1e-6), q); q = np.where(x > 1, m + (q - m) * (1 - m) / np.maximum(x - m, 1e-6), q)
    return Image.fromarray(np.uint8(np.clip((a * (1 - strength) + q * strength) * 255, 0, 255)))


@lru_cache(4000)
def frame(name, k):
    files = sorted((HERE / 'frames' / name).glob('*.png')); return Image.open(files[min(len(files) - 1, max(0, k))]).convert('RGB')


def pen(name):
    strokes = json.loads((HERE / 'frames' / name / 'pen.json').read_text())
    def at(t):
        for start, pts, size in strokes:
            if start <= t <= start + pts[-1][0]:
                p = np.array(pts); return np.interp(t - start, p[:, 0], p[:, 1]), np.interp(t - start, p[:, 0], p[:, 2])
        for (a, p, _), (b, q, _) in zip(strokes, strokes[1:]):
            if a + p[-1][0] < t < b:
                u = ease((t - a - p[-1][0]) / (b - a - p[-1][0])); return p[-1][1] + (q[0][1] - p[-1][1]) * u, p[-1][2] + (q[0][2] - p[-1][2]) * u
        return None
    return at


def rounded(size, r):
    m = Image.new('L', (size[0] * 4, size[1] * 4)); ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] * 4 - 1, size[1] * 4 - 1], r * 4, fill=255)
    return m.resize(size, Image.LANCZOS)


def device(back, box, r, bezel, shell='#141417', edge='#5b5b62', stand=None):
    x, y, w, h = box; o = [x - bezel, y - bezel, w + 2 * bezel, h + 2 * bezel]
    shade = Image.new('L', back.size); ImageDraw.Draw(shade).rounded_rectangle([o[0], o[1] + 16, o[0] + o[2], o[1] + o[3] + 20], r + bezel, fill=105)
    back.paste(Image.new('RGB', back.size, '#000'), (0, 0), shade.filter(ImageFilter.GaussianBlur(24)))
    if stand:
        g = ImageDraw.Draw(back); cx = x + w * stand; g.polygon([(cx - 62, o[1] + o[3] - 2), (cx + 62, o[1] + o[3] - 2), (cx + 78, H), (cx - 78, H)], fill='#8d9095'); g.polygon([(cx - 62, o[1] + o[3] - 2), (cx + 62, o[1] + o[3] - 2), (cx + 65, o[1] + o[3] + 22), (cx - 65, o[1] + o[3] + 22)], fill='#6d7075')
    for grow, colour in ((2, edge), (0, shell)):
        s = (o[2] + 2 * grow, o[3] + 2 * grow); back.paste(Image.new('RGB', s, colour), (o[0] - grow, o[1] - grow), rounded(s, r + bezel + grow))
    return rounded((w, h), r)


def inside(im, picture, box, mask): im.paste(picture, box[:2], mask)


def fade(a, b, u): return Image.blend(a, b, ease(u))


def ring(im, at, r):
    g = ImageDraw.Draw(im, 'RGBA'); n = max(24, int(r / 3))
    for k in range(0, n, 2):
        a = [math.degrees(2 * math.pi * (k + q) / n) for q in (0, 1)]
        for grow, ink in ((0, (20, 20, 24, 190)), (1.4, (255, 255, 255, 190))): g.arc([at[0] - r - grow, at[1] - r - grow, at[0] + r + grow, at[1] + r + grow], *a, fill=ink, width=2)
    return im


def paris():
    x0, y0 = 900, 700; deep = Deep(HERE / 'art/paris/paris.bmp', (x0, y0, 34850, 27300)); far = W / deep.size[0]; q = 35690 / 1920
    ramp = [v for paper in (251, 245, 231) for v in (round(34 + (paper - 34) * min(1, max(0, (k - 52) / 150)) ** .92) for k in range(256))]
    deep.levels = [im.point(ramp) for im in deep.levels]
    whole = (deep.size[0] / 2, 760 * q - y0); focus = (985 * q - x0, 575 * q - y0)
    put = lambda pts: [((x * q - x0 - whole[0]) * far + W / 2, (y * q - y0 - whole[1]) * far + H / 2) for x, y in pts]
    big = 5000 * far; coral, blue, green = (240, 156, 128), (126, 182, 214), (182, 204, 146)
    strokes = [(curve(put([(-330, 330), (120, 420), (420, 560), (640, 780), (800, 1010), (930, 1280), (1000, 1560)])), big, coral, 2.2, 4.5),
               (curve(put([(826, 40), (838, 180), (850, 300), (864, 400), (800, 474), (826, 536), (860, 578), (888, 624), (912, 670), (936, 716), (972, 772), (1020, 818), (1060, 848), (1104, 884), (1186, 962), (1262, 1040), (1312, 1118), (1392, 1205), (1500, 1284), (1700, 1360), (1990, 1470)])), 520 * far, blue, 4.8, 6.1),
               (curve(put([(850, 300), (870, 380), (902, 452), (934, 504), (954, 546), (984, 572), (1022, 612), (1050, 654), (1074, 702), (1098, 736), (1108, 774), (1102, 814), (1096, 866)])), 430 * far, blue, 6.15, 6.7),
               (curve(put([(826, 40), (842, 200), (850, 320), (868, 410)])), 930 * far, blue, 4.8, 5.1),
               (curve(put([(1240, -240), (1235, 160), (1340, 480), (1500, 760), (1720, 960), (2120, 1130)])), big, green, 6.9, 8.1)]
    for k in range(int(11 * FPS)):
        t = k / FPS; u = part(t, .6, 3.0) if t < 8.6 else 1 - part(t, 8.6, 10.5)
        cx, cy, s = dive(focus, whole, .8, far, u); im = deep.view(cx, cy, s); at = None
        coat = Image.new('RGB', (W, H), 'white'); size = s / far
        shift = lambda path: np.c_[(path[:, 0] - W / 2 + (whole[0] - cx) * far) * size + W / 2, (path[:, 1] - H / 2 + (whole[1] - cy) * far) * size + H / 2]
        for n, (path, r, colour, a, b) in enumerate(strokes):
            go = part(t, a, b)
            if go <= 0: continue
            m = swept(shift(path), 2 * r * size, go)
            if t > 10.5: m = m.point(lambda v, z=1 - part(t, 10.5, 11): round(v * z))
            coat.paste(colour, (0, 0), m)
            if a <= t <= b and n != 3: at = (on(shift(path), go), r * size)
        im = ImageChops.multiply(im, coat)
        if at: ring(im, *at)
        yield dot(im, at and at[0], 15)


def screens():
    back = Image.new('RGB', (W, H), '#cbbfa9'); a, b = (44, 84, 846, 476), (948, 52, 288, 616)
    ma, mb = device(back, a, 8, 14, stand=.5), device(back, b, 38, 11); pa, pb = pen('desk'), pen('phone')
    wide = 1080 * b[2] / b[3]; left = 962 - wide / 2; lens = (round(left), 0, round(left + wide), 1080)
    see = lambda name, f, size, box=None: (frame(name, f).crop(box) if box else frame(name, f)).resize(size, Image.BICUBIC)
    for k in range(int(8.2 * FPS)):
        t = k / FPS; late = max(0, t - .7); f = round(t * 30); im = back.copy(); d, p = see('desk', round(late * 30), a[2:]), see('phone', f, b[2:], lens)
        if t > .7 and (q := pa(late)): dot(d, (q[0] * a[2] / 1920, q[1] * a[3] / 1080), 14)
        if (q := pb(t)): dot(p, ((q[0] - left) * b[2] / wide, q[1] * b[3] / 1080), 14)
        if t > 7.5: d, p = fade(d, see('desk', 0, a[2:]), (t - 7.5) / .7), fade(p, see('phone', 0, b[2:], lens), (t - 7.5) / .7)
        inside(im, d, a, ma); inside(im, p, b, mb); yield im


def ribbon():
    back = Image.new('RGB', (W, H), '#243137'); boxes = [((60, 130, 214, 458), 30, 9), ((318, 84, 396, 528), 18, 15), ((766, 150, 462, 304), 8, 14)]
    masks = [device(back, b, r, z, edge='#7b858a', stand=.42 if n == 2 else None) for n, (b, r, z) in enumerate(boxes)]
    strokes = json.loads((HERE / 'frames/ribbon/pen.json').read_text()); beats = [(.4, 1.9), (2.2, 3.7), (4.0, 5.5)]
    def when(stroke, x):
        start, pts, _ = strokes[stroke]; p = np.array(pts); i = np.argmin(abs(p[:, 1] * W / 1920 - x)); return start + p[i, 0], (p[i, 1] * W / 1920, p[i, 2] * H / 1080)
    for k in range(int(8 * FPS)):
        t = k / FPS; im = back.copy()
        for (b, *_), m in zip(boxes, masks):
            shown, spot = 0.0, None
            for n, (a, z) in enumerate(beats):
                if t < a: break
                u = part(t, a, z); near, away = b[0] - 85, min(b[0] + b[2], W) + 85; x = near + (away - near) * (1 - u if n == 1 else u)
                shown, at = when(n, x); spot = at if t <= z else None
                if t > z: shown = strokes[n][0] + strokes[n][1][-1][0] + .1
            f = frame('ribbon', round(shown * 30)).resize((W, H), Image.BICUBIC)
            if t > 7.3: f = fade(f, frame('ribbon', 0).resize((W, H)), (t - 7.3) / .7)
            view = dot(f, spot, 14).crop((b[0], b[1], b[0] + b[2], b[1] + b[3])); im.paste({318: ImageOps.mirror, 766: ImageOps.flip}.get(b[0], lambda v: v)(view), b[:2], m)
        yield im


def growth():
    at = pen('growth'); sizes = json.loads((HERE / 'frames/growth/pen.json').read_text()); wipe = curve([(-420, 500), (300, 330), (900, 400), (1740, 330)])
    for k in range(int(8.6 * FPS)):
        t = k / FPS; im = frame('growth', round(t * 30)).resize((W, H), Image.BICUBIC); q = at(t)
        if q:
            spot = (q[0] * W / 1920, q[1] * H / 1080); r = next((z for a, _, z in reversed(sizes) if a <= t + .12), 8) * W / 1920 / 2
            if r > 12: ring(im, spot, r)
            dot(im, spot, 13)
        go = part(t, 6.7, 8.2)
        if go > 0:
            im = Image.composite(frame('growth', 0).resize((W, H)), im, swept(wipe, 860, go))
            if go < 1: dot(ring(im, on(wipe, go), 430), on(wipe, go), 15)
        yield im


@lru_cache(1)
def lace_sheet():
    w, h = 12800, 7200; net = Image.new('L', (w, h)); g = ImageDraw.Draw(net); r = np.random.default_rng(3)
    def loop(cx, cy, a, long, wide, thick):
        t = np.linspace(0, 2 * math.pi, 60); x, y = long / 2 * (1 - np.cos(t)), wide * np.sin(t) * (1 - .35 * np.cos(t)); c, s = math.cos(a), math.sin(a)
        g.line([(cx + u * c - v * s, cy + u * s + v * c) for u, v in zip(x, y)], fill=255, width=thick, joint='curve')
    pitch = 64
    for i in range(-2, int(w / pitch) + 3):
        for j in range(-2, int(h / (pitch * .87)) + 3):
            x, y = (i + (j % 2) / 2) * pitch, j * pitch * .87
            for a in (90, 210, 330):
                c, s = math.cos(math.radians(a)) * pitch * .58, math.sin(math.radians(a)) * pitch * .58
                wob = r.normal(0, 1.6, 4); g.line([(x + wob[0], y + wob[1]), (x + c + wob[2], y + s + wob[3])], fill=200, width=6)
    def rose(cx, cy, z, turn):
        petals = int(r.integers(11, 19)); disc = lambda q, x=cx, y=cy: [x - q * z, y - q * z, x + q * z, y + q * z]; n = lambda v: max(3, round(v * z))
        g.ellipse(disc(560), fill=0)
        for ring, wide in ((560, 26), (520, 10), (235, 22), (90, 26)): g.ellipse(disc(ring), outline=255, width=n(wide))
        for p in range(petals):
            a = turn + p * 2 * math.pi / petals + r.normal(0, .015); c, s = z * math.cos(a), z * math.sin(a); f = 16 / petals
            loop(cx + 235 * c, cy + 235 * s, a, 285 * z, 52 * z * f, n(15)); loop(cx + 245 * c, cy + 245 * s, a, 190 * z, 26 * z * f, n(8)); loop(cx + 90 * c, cy + 90 * s, a, 145 * z, 22 * z * f, n(9))
            q = a + math.pi / petals; g.ellipse(disc(26, cx + 470 * z * math.cos(q), cy + 470 * z * math.sin(q)), outline=255, width=n(10)); loop(cx + 556 * z * math.cos(q), cy + 556 * z * math.sin(q), q, 92 * z, 38 * z * f, n(12))
    step = 1500
    for j in range(-1, 7):
        for i in range(-1, 10):
            cx, cy = (i + (j % 2) / 2) * step + r.normal(0, 90), j * step * .87 + r.normal(0, 90); turn = r.uniform(0, 1); z = r.uniform(.62, 1.22)
            rose(cx, cy, z, turn)
    grain = Image.fromarray(np.uint8(np.clip(r.normal(232, 22, (h // 4, w // 4)), 150, 255))).resize((w, h), Image.BILINEAR)
    return ImageChops.multiply(net.filter(ImageFilter.GaussianBlur(1.6)), grain)


def lace():
    ground, coral, thread = (24, 35, 72), (232, 98, 76), Image.new('RGB', (W, H), (248, 238, 219))
    deep = Deep.__new__(Deep); sheet = lace_sheet(); deep.levels, deep.size = [sheet], sheet.size
    while deep.levels[-1].size[0] > 1600: deep.levels.append(deep.levels[-1].reduce(2))
    whole, focus, far = (6400, 3600), (2150, 5350), .1
    path = curve([(-240, 640), (120, 590), (480, 420), (800, 270), (1120, 250), (1520, 420)]); world = [((x - W / 2) / far + whole[0], (y - H / 2) / far + whole[1]) for x, y in path]
    for k in range(int(9.4 * FPS)):
        t = k / FPS; u = part(t, .6, 3.1) if t < 6.4 else 1 - part(t, 6.4, 8.8)
        cx, cy, s = dive(focus, whole, .95, far, u); go = .07 + .11 * min(t, 1.2) / 1.2 + .82 * part(t, 1.2, 5.4)
        im = Image.new('RGB', (W, H), ground)
        if go > 0:
            shown = [((x - cx) * s + W / 2, (y - cy) * s + H / 2) for x, y in world]
            near = [q for q in shown[:max(1, round(go * len(shown)))]]
            m = Image.new('L', (W, H)); g = ImageDraw.Draw(m); r = 1150 * s
            for x, y in near:
                if -r < x < W + r and -r < y < H + r: g.ellipse([x - r, y - r, x + r, y + r], fill=255)
            im.paste(coral, (0, 0), m)
            if t > 8.8: im = fade(im, Image.new('RGB', (W, H), ground), (t - 8.8) / .6)
        im = Image.composite(thread, im, deep.view(cx, cy, s))
        yield dot(im, ((world[max(0, round(go * len(world)) - 1)][0] - cx) * s + W / 2, (world[max(0, round(go * len(world)) - 1)][1] - cy) * s + H / 2) if t < 5.3 else None)


def charcoal():
    full = frame('charcoal', 99).resize((W, H), Image.LANCZOS); a = np.asarray(full, float); r = np.random.default_rng(1)
    clear = np.array([243, 201, 168.]) + r.normal(0, 2.4, (H, W, 1)); clear = Image.fromarray(np.uint8(np.clip(clear * .985 + a * .015, 0, 255)))
    path = curve([(-160, 560), (190, 470), (420, 230), (740, 130), (1060, 230), (1110, 450), (900, 590), (660, 520), (650, 380), (800, 330)])
    for k in range(int(7.2 * FPS)):
        t = k / FPS; go = part(t, .5, 4.0); m = swept(path, 178, go)
        if t > 5.9: m = m.point(lambda v, q=1 - part(t, 5.9, 6.3): round(v * q))
        yield dot(Image.composite(clear, full, m), on(path, go) if .3 < t < 4.2 else None)


def flourish():
    at = pen('flourish')
    for k in range(int(6.6 * FPS)):
        t = k / FPS; im = frame('flourish', round(t * 30)).resize((W, H), Image.BICUBIC); q = at(t)
        if q: dot(im, (q[0] * W / 1920, q[1] * H / 1080), 13)
        yield fade(im, frame('flourish', 0).resize((W, H)), (t - 5.9) / .7) if t > 5.9 else im


def scroll():
    deep = Deep(HERE / 'art/scroll/scroll.bmp'); box = (150, 118, 980, 452); far = 484 / 1700
    glow = Image.new('L', (W, H)); ImageDraw.Draw(glow).rectangle([0, 102, W, 586], fill=255)
    y0, stops = 850, [(0, 13200), (.5, 13200), (1.7, 20600), (1.95, 20600), (3.15, 28600), (3.4, 28600), (4.7, 36350)]
    def along(t):
        for (a, x), (b, z) in zip(stops, stops[1:]):
            if t < b: return x + (z - x) * (1 - (1 - max(0, (t - a) / (b - a))) ** 3)
        return stops[-1][1]
    for k in range(int(10 * FPS)):
        t = k / FPS; x = along(t) if t < 8.6 else 36350 + (13200 - 36350) * part(t, 8.6, 10)
        im = Image.new('RGB', (W, H), '#39443d')
        m = device(im, box, 40, 12, edge='#8a8a8e')
        u = part(t, 5.0, 6.7) * (1 - part(t, 7.5, 8.6)); cx, cy, s = dive((x, y0), (36250, 1040), far, 1.1, u)
        p = deep.view(cx, cy, s, box[2:])
        if (g := part(t, 6.75, 7.35)):
            line = curve([((q[0] - cx) * s + box[2] / 2, (q[1] - cy) * s + box[3] / 2) for q in ((36412, 1212), (36422, 1091), (36412, 995), (36480, 886))]); m2 = swept(line, 96 * s, g, box[2:])
            if t > 8.6: m2 = m2.point(lambda v, z=1 - part(t, 8.6, 9.2): round(v * z))
            p = Image.composite(ImageChops.multiply(p, Image.new('RGB', p.size, (150, 196, 214))), p, m2)
            if g < 1: dot(p, on(line, g), 15)
        for (a, _), (b, _) in zip(stops[1::2], stops[2::2]):
            v = (t - a + .16) / .42
            if 0 <= v <= 1: dot(p, (800 - 520 * ease(v), 300 - 26 * math.sin(v * 3)), 15)
        if 4.9 < t < 6.8 or 7.4 < t < 8.7:
            q = 60 + 170 * u; dot(p, (490 - q, 226 + q * .5), 15); dot(p, (490 + q, 226 - q * .5), 15)
        inside(im, p, box, m); yield im


def stir():
    strokes = json.loads((HERE / 'frames/stir/pen.json').read_text()); at = pen('stir')
    for k in range(int(8.7 * FPS)):
        t = k / FPS; f = t * 30 if t < 6.7 else 185 * (1 - part(t, 6.7, 8.5)) + 4
        im = frame('stir', round(f)).resize((W, H), Image.BICUBIC); q = at(t + .05) if t < 6.2 else None
        yield dot(im, (q[0] * W / 1920, q[1] * H / 1080) if q else None, 15)


def light():
    a = np.asarray(Image.open('/home/USER/code/capycanvas-web/tools/tour-video/assets/photo/ridge.jpg').convert('RGB').resize((W, H), Image.LANCZOS), float) / 255
    lin = a ** 2.2; stops = [(0, 0), (.6, 0), (2.9, 1), (3.5, 1), (5.4, -.35), (6.0, -.35), (7.4, 0), (8, 0)]
    def value(t):
        for (p, x), (q, z) in zip(stops, stops[1:]):
            if t <= q: return x + (z - x) * ease((t - p) / (q - p))
        return 0
    for k in range(int(8 * FPS)):
        t = k / FPS; v = value(t); e = -1.7 + 2.9 * v; warm = np.array([1 + .16 * v, 1.0, 1.14 - .24 * v])
        x = lin * warm * 2 ** e; low = np.clip(1 - lum(a)[..., None] * 2.6, 0, 1); x = x * (1 + low * max(0, v) * 5.5)
        x = x * (1 + x / 2.4) / (1 + x); im = Image.fromarray(np.uint8(np.clip(x, 0, 1) ** (1 / 2.2) * 255))
        yield dot(im, (420 + 60 * v, 470 - 250 * v) if .35 < t < 7.6 else None, 17)


def make(name):
    OUT.mkdir(exist_ok=True)
    ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuv420p', '-crf', {'lace': '46', 'paris': '47', 'scroll': '39', 'stir': '38'}.get(name, '35'), '-b:v', '0', '-row-mt', '1', '-threads', '8', '-cpu-used', '3', '-g', '96', str(OUT / f'{name}.webm')], stdin=subprocess.PIPE)
    keep = []
    for im in globals()[name](): ff.stdin.write(im.tobytes()); keep.append(im)
    ff.stdin.close(); ff.wait()
    n = len(keep); s = Image.new('RGB', (4 * 480, 270))
    for i, u in enumerate(BEATS[name]): s.paste(keep[min(n - 1, round(u * FPS))].resize((480, 270), Image.LANCZOS), (i * 480, 0))
    s.save(OUT / f'{name}-strip.webp', quality=84); keep[min(n - 1, round(POSTER[name] * FPS))].save(OUT / f'{name}.webp', quality=84)
    print(name, n, 'frames', round((OUT / f'{name}.webm').stat().st_size / 1e3), 'KB', flush=True)


BEATS = dict(paris=(.3, 2.7, 5.6, 8.3), screens=(.8, 2.4, 4.4, 7.0), ribbon=(1.1, 2.9, 4.8, 6.6), growth=(1.1, 2.6, 5.1, 7.4), lace=(.8, 2.4, 3.9, 6.2), charcoal=(.3, 1.7, 2.7, 5.0), flourish=(.7, 1.9, 2.9, 5.2), scroll=(.3, 2.3, 4.7, 7.2), stir=(.2, 1.7, 3.8, 6.4), light=(.3, 1.8, 3.2, 5.7))
POSTER = dict(paris=7.75, screens=6.6, ribbon=4.75, growth=6.2, lace=5.6, charcoal=3.6, flourish=5.0, scroll=4.9, stir=3.6, light=3.2)
if __name__ == '__main__':
    for name in sys.argv[1:]: make(name)
