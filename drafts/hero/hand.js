const catmull = (pts, n = 24) => { const out = [], P = i => pts[Math.max(0, Math.min(pts.length - 1, i))]; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3))); } out.push(pts.at(-1)); return out; };
const random = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const resample = (pts, n) => { const l = [0]; for (let i = 1; i < pts.length; i++) l.push(l[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1])); let k = 0; return Array.from({ length: n + 1 }, (_, i) => { const at = l.at(-1) * i / n; while (k < l.length - 2 && l[k + 1] < at) k++; const u = (at - l[k]) / Math.max(1e-6, l[k + 1] - l[k]); return [0, 1].map(j => pts[k][j] + (pts[k + 1][j] - pts[k][j]) * u); }); };
const drift = r => { const w = [1.3, 2.7, 4.6].map((f, i) => [f * (.8 + .4 * r()), r() * 6.28, [1, .5, .25][i]]); return s => w.reduce((a, [f, p, m]) => a + m * Math.sin(p + s * f * 6.28), 0) / 1.4; };
const smooth = t => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
ctx.handSeed = ctx.handSeed || 1;
Object.assign(ctx, {
  random,
  natural: (points, o = {}) => {
    const r = random(o.seed ?? ctx.handSeed++), N = 220, base = resample(catmull(points), N), wander = drift(r), across = drift(r), push = drift(r), pace = drift(r);
    const size = o.wobble ?? 3, path = base.map((p, i) => { const s = i / N, a = base[Math.max(0, i - 1)], b = base[Math.min(N, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, w = size * across(s) * Math.min(1, s * 8, (1 - s) * 8 + .3), v = size * .4 * wander(s); return [p[0] - (b[1] - a[1]) / l * w + (b[0] - a[0]) / l * v, p[1] + (b[0] - a[0]) / l * w + (b[1] - a[1]) / l * v]; });
    const step = resample(path, N), total = step.slice(1).reduce((a, p, i) => a + Math.hypot(p[0] - step[i][0], p[1] - step[i][1]), 0);
    const bend = step.map((p, i) => { const a = step[Math.max(0, i - 5)], b = step[Math.min(N, i + 5)], t1 = Math.atan2(p[1] - a[1], p[0] - a[0]), t2 = Math.atan2(b[1] - p[1], b[0] - p[0]); return i < 5 || i > N - 5 ? 0 : Math.abs(Math.atan2(Math.sin(t2 - t1), Math.cos(t2 - t1))) / (5 * total / N); });
    const start = o.start ?? .3, finish = o.finish ?? .45;
    const speed = bend.map((k, i) => { const s = i / N; return Math.pow(1 / (1 + 160 * k), o.turn ?? .4) * (1 + .22 * pace(s)) * (start + (1 - start) * smooth(s / .16)) * (finish + (1 - finish) * smooth((1 - s) / .18)); });
    const time = [0]; for (let i = 1; i <= N; i++) time.push(time[i - 1] + 2 / (speed[i] + speed[i - 1]));
    const ease = t => { const at = t * time[N]; let a = 0, b = N; while (b - a > 1) { const m = a + b >> 1; if (time[m] <= at) a = m; else b = m; } return t >= 1 ? 1 : (a + (at - time[a]) / (time[b] - time[a])) / N; };
    const [into, out] = o.taper ?? [.12, .2], [low, high] = o.force ?? [.55, .85], floor = o.floor ?? .04, top = Math.max(...speed);
    const pressure = t => { const s = ease(t), i = Math.min(N, Math.round(s * N)), k = (o.shape ? o.shape(s) : 1) * smooth(into ? s / into : 1) * smooth(out ? (1 - s) / out : 1); return Math.max(floor, Math.min(1, (low + (high - low) * (.5 + .5 * push(s))) * (1.06 - .14 * speed[i] / top) * k)); };
    const lean = o.lean ?? [22, -14], sway = drift(r);
    return { path: step, length: total, o: { seconds: o.seconds ?? Math.max(.22, total / (o.speed ?? 900)), pressure, tilt: t => [Math.round(lean[0] + 7 * sway(t)), Math.round(lean[1] + 6 * sway(t + .4))], ease, press: o.press ?? .015, rest: o.rest ?? .015 } };
  },
  reach: async (to, seconds) => { const from = dot.at, far = Math.hypot(to[0] - from[0], to[1] - from[1]), r = random(ctx.handSeed++); await dot.glide(to, seconds ?? Math.min(.75, .13 + far / 2100) * (.85 + .35 * r()), (r() < .5 ? -1 : 1) * (.03 + .07 * r())); },
  draw: async (points, o = {}) => { const s = natural(points, o); await reach(s.path[0], o.glide); if (o.hover) await wait(o.hover); await dot.stroke(s.path, s.o); },
});
return 1;
