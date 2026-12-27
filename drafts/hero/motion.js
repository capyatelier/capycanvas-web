const { readFile } = await import('node:fs/promises');
ctx.tapes = JSON.parse(await readFile('/mnt/localssd/hero-redo/hand/strokes.json', 'utf8')).map(s => s.pts);
const mix = (a, b, u) => a + (b - a) * u, dist = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]), clamp = u => Math.max(0, Math.min(1, u));
const arcs = p => p.reduce((l, q, i) => (l.push(i ? l[i - 1] + dist(p[i - 1], q) : 0), l), []);
const table = (xs, ys) => x => { let a = 0, b = xs.length - 1; if (x <= xs[0]) return ys[0]; if (x >= xs[b]) return ys[b]; while (b - a > 1) { const m = a + b >> 1; if (xs[m] <= x) a = m; else b = m; } return mix(ys[a], ys[b], (x - xs[a]) / Math.max(1e-9, xs[b] - xs[a])); };
const soften = (v, r) => v.map((_, i) => { let s = 0, n = 0; for (let j = -r; j <= r; j++) { const w = 1 - Math.abs(j) / (r + 1), k = Math.max(0, Math.min(v.length - 1, i + j)); s += v[k] * w; n += w; } return s / n; });
const seeded = seed => () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
ctx.seeded = seeded;
await b.evaluate(`__stage.fly = (name, pts, seconds) => new Promise(done => { let begin; const step = now => { begin ??= now; const t = Math.min(1, (now - begin) / (seconds * 1000)), x = t * (pts.length - 1), i = Math.min(pts.length - 2, Math.floor(x)); __stage.place(name, pts[i].map((v, k) => v + (pts[i + 1][k] - v) * (x - i)), false); t < 1 ? requestAnimationFrame(step) : done(); }; requestAnimationFrame(step); }); 1`);
ctx.exit = [0, 0]; ctx.K = 1;
Object.assign(ctx, {
  profile: (n, a = 0, z = 1) => {
    const all = tapes[n], T0 = all.at(-1)[3], part = all.filter(p => p[3] >= a * T0 && p[3] <= z * T0), t0 = part[0][3], T = part.at(-1)[3] - t0, q = part.map(p => [p[0], p[1]]), xs = soften(q.map(p => p[0]), 2), ys = soften(q.map(p => p[1]), 2);
    const path = xs.map((x, i) => [x, ys[i]]), l = arcs(path), time = part.map(p => (p[3] - t0) / T), top = Math.max(...part.map(p => p[2]));
    return { path, T, L: l.at(-1), time, ease: table(time, l.map(v => v / l.at(-1))), press: table(time, soften(part.map(p => p[2] / top), 1)), tilt: table(time, part.map(p => p[4])) , roll: table(time, part.map(p => p[5])) };
  },
  replay: (n, from, to, o = {}) => {
    const r = profile(n, ...(o.part || [])), p = r.path, a = p[0], z = o.anchor ? p[Math.round(o.anchor * (p.length - 1))] : p.at(-1), flip = o.flip ? -1 : 1;
    const g = (q) => [q[0] - a[0], (q[1] - a[1]) * flip], e = g(z), d = [to[0] - from[0], to[1] - from[1]], m = e[0] ** 2 + e[1] ** 2, c = (e[0] * d[0] + e[1] * d[1]) / m, s = (e[0] * d[1] - e[1] * d[0]) / m;
    const path = p.map(q => { const [x, y] = g(q); return [from[0] + c * x - s * y, from[1] + s * x + c * y]; });
    return pen(path, r, o);
  },
  pen: (path, r, o = {}) => {
    const l = arcs(path), L = l.at(-1), seconds = o.seconds ?? r.T * (o.stretch ?? 1.6), force = o.force ?? .9, floor = o.floor ?? .02, shape = o.shape;
    return { path, length: L, seconds, ease: r.ease, o: { seconds, ease: r.ease, press: 0, rest: 0, pressure: t => Math.max(floor, Math.min(1, force * r.press(t) * (shape ? shape(r.ease(t)) : 1))), tilt: t => [Math.round((r.tilt?.(t) ?? .4) * 57.3), Math.round((r.roll?.(t) ?? -.2) * 57.3)] } };
  },
  spline: (pts, n = 30) => {
    const out = []; for (let i = 0; i < pts.length - 1; i++) {
      const [a, p, q, z] = [pts[i - 1] ?? pts[i].map((v, k) => 2 * v - pts[i + 1][k]), pts[i], pts[i + 1], pts[i + 2] ?? pts[i + 1].map((v, k) => 2 * v - pts[i][k])], g = [a, p, q, z], t = [0]; for (let j = 1; j < 4; j++) t.push(t[j - 1] + Math.max(1e-3, Math.sqrt(dist(g[j - 1], g[j]))));
      for (let j = 0; j < n; j++) { const u = mix(t[1], t[2], j / n), h = (A, B, x, y) => A.map((v, k) => (v * (y - u) + B[k] * (u - x)) / (y - x)), A1 = h(a, p, t[0], t[1]), A2 = h(p, q, t[1], t[2]), A3 = h(q, z, t[2], t[3]), B1 = h(A1, A2, t[0], t[2]), B2 = h(A2, A3, t[1], t[3]); out.push(h(B1, B2, t[1], t[2])); }
    } out.push(pts.at(-1)); let xs = out.map(p => p[0]), ys = out.map(p => p[1]); const [s, e] = [out[0], out.at(-1)], r = Math.round(n * .45); xs = soften(xs, r); ys = soften(ys, r); return xs.map((x, i) => { const u = i / (xs.length - 1), a = Math.max(0, 1 - i / r), z = Math.max(0, 1 - (xs.length - 1 - i) / r); return [mix(mix(x, out[i][0], a), out[i][0], z), mix(mix(ys[i], out[i][1], a), out[i][1], z)]; });
  },
  trace: (pts, o = {}) => {
    const raw = spline(pts), N = 260, l = arcs(raw), at = table(l, raw.map((_, i) => i)), path = Array.from({ length: N + 1 }, (_, i) => { const x = at(l.at(-1) * i / N), j = Math.min(raw.length - 2, Math.floor(x)); return raw[j].map((v, k) => mix(v, raw[j + 1][k], x - j)); }), L = l.at(-1);
    const turn = path.map((p, i) => { const w = 6, a = path[Math.max(0, i - w)], z = path[Math.min(N, i + w)]; if (i < w || i > N - w) return 0; const u = Math.atan2(p[1] - a[1], p[0] - a[0]), v = Math.atan2(z[1] - p[1], z[0] - p[0]); return Math.abs(Math.atan2(Math.sin(v - u), Math.cos(v - u))) / (w * L / N); }), bend = soften(turn.map((v, i) => v || turn[i < 9 ? 9 : N - 9]), 8);
    const env = profile(o.like ?? 142), e = Array.from({ length: N + 1 }, (_, i) => i / N), inv = table(e.map(env.ease), e), vel = s => { const t = inv(s), h = .03, a = clamp(t - h), z = clamp(t + h); return (env.ease(z) - env.ease(a)) / (z - a); };
    const follow = o.follow ?? .55, speed = path.map((_, i) => Math.pow(1 / (1 + (o.radius ?? 110) * bend[i]), o.law ?? .75) * Math.pow(Math.max(.12, vel(i / N)), follow)), time = [0]; for (let i = 1; i <= N; i++) time.push(time[i - 1] + 2 / (speed[i] + speed[i - 1]));
    const T = time.at(-1), clock = table(time.map(v => v / T), e), fast = Math.max(...speed), quick = table(e, speed.map(v => v / fast)), lift = o.lift ?? .06, land = o.land ?? .05;
    const press = t => { const s = clock(t); return Math.min(1, .45 + .55 * clamp(s / land)) * Math.min(1, Math.pow(clamp((1 - s) / lift), .6) + .02) * (1 - (o.thin ?? .3) * quick(s)); };
    return pen(path, { T: L / (o.speed ?? 1100), ease: clock, press, tilt: env.tilt, roll: env.roll }, { stretch: 1, ...o });
  },
  fly: async (to, o = {}) => {
    const from = dot.at, far = dist(from, to), T = (o.seconds ?? Math.min(.62, .15 + far / 2300)), v = exit, m = Math.hypot(...v), cap = Math.min(m, far * 1.1 / T + 260), v0 = m ? v.map(x => x / m * cap) : [0, 0], w = o.into ?? [0, 0], n = 40, pts = [];
    for (let i = 0; i <= n; i++) { const u = i / n, u3 = u ** 3, h = 10 * u3 - 15 * u3 * u + 6 * u3 * u * u, a = u - 6 * u3 + 8 * u3 * u - 3 * u3 * u * u, z = -4 * u3 + 7 * u3 * u - 3 * u3 * u * u; pts.push([0, 1].map(k => mix(from[k], to[k], h) + T * (v0[k] * a + w[k] * z))); }
    if (o.arc) { const d = [to[0] - from[0], to[1] - from[1]]; pts.forEach((p, i) => { const s = Math.sin(Math.PI * i / n) * o.arc; p[0] -= d[1] * s; p[1] += d[0] * s; }); }
    await b.evaluate(`__stage.fly('dot', ${JSON.stringify(pts.map(p => p.map(x => +x.toFixed(2))))}, ${T * K})`); dot.at = to; ctx.exit = [0, 0];
  },
  go: async (s, o = {}) => {
    const p = s.path, r = Math.max(...p.map(q => q[0])); await fly(p[0], o.fly); if (o.hover) await wait(o.hover * K);
    await dot.stroke(p, { ...s.o, seconds: s.seconds * K }); const e = 1 - s.ease(.93), d = dist(p.at(-9), p.at(-1)) || 1; ctx.exit = [0, 1].map(k => (p.at(-1)[k] - p.at(-9)[k]) / d * e * s.length / (.07 * s.seconds));
  },
  touchTap: async (to, o = {}) => { await fly(to, o); await dot.tap(.055 * K); ctx.exit = [0, 0]; if (o.after) await wait(o.after * K); },
});
return Object.keys(ctx).length;
