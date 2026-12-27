const P = tapes[137], rev = [0]; { let d0 = 0; for (let i = 2; i < P.length; i++) { const dy = P[i][1] - P[i - 2][1]; if (d0 && dy * d0 < 0) rev.push(i); if (dy) d0 = dy; } }
const off = (a, b) => [b[0] - a[0], b[1] - a[1]], len = v => Math.hypot(...v);
Object.assign(ctx, {
  rev,
  scrub: (at, deg, long, wide, passes, o = {}) => {
    const r = seeded(o.seed ?? Math.round(at[0] * 7 + at[1])), s = 24 + Math.floor(r() * (rev.length - passes - 25)), q = P.slice(rev[s], rev[s + passes] + 1), up = off(P[rev[s]], P[rev[s + 1]]), L = len(up), A = up.map(v => v / L), fwd = off(P[rev[s]], P[rev[s + (passes >> 1) * 2]]), along = fwd[0] * A[0] + fwd[1] * A[1], B0 = [fwd[0] - along * A[0], fwd[1] - along * A[1]], W = len(B0) || 1, B = B0.map(v => v / W);
    const uv = q.map(p => { const e = off(P[rev[s]], p); return [(e[0] * A[0] + e[1] * A[1]) / L, (e[0] * B[0] + e[1] * B[1]) / W]; }), a = deg * Math.PI / 180, bend = o.bend ?? (r() - .5) * .5, path = uv.map(([u, v]) => { const x = (u - .5) * long, y = (v - .5) * wide + bend * long * ((u - .5) ** 2 - .12); return [at[0] + x * Math.cos(a) - y * Math.sin(a), at[1] + x * Math.sin(a) + y * Math.cos(a)]; });
    const t0 = q[0][3], T = q.at(-1)[3] - t0, l = [0]; for (let i = 1; i < path.length; i++) l.push(l[i - 1] + len(off(path[i - 1], path[i]))); const time = q.map(p => (p[3] - t0) / T), ease = t => { let i = 1; while (i < time.length - 1 && time[i] < t) i++; const k = Math.max(0, Math.min(1, (t - time[i - 1]) / Math.max(1e-6, time[i] - time[i - 1]))); return (l[i - 1] + (l[i] - l[i - 1]) * k) / l.at(-1); };
    const m = Math.max(...q.map(p => p[2])), press = t => { let i = Math.min(q.length - 1, Math.round(t * (q.length - 1))); return q[i][2] / m * Math.min(1, .5 + t * 8) * Math.min(1, (1 - t) * 9 + .1); };
    return pen(path, { T, ease, press, tilt: () => .4, roll: () => -.2 }, { force: o.force ?? .95, seconds: T * (o.pace ?? 1.1), floor: .12 });
  },
  swirl: (at, size, o = {}) => { const r = seeded(o.seed ?? Math.round(at[0] + at[1] * 3)), n = o.rec ?? 169, T = tapes[n].at(-1)[3], span = o.span ?? .9, a = r() * (1 - span / T), p = profile(n, a, a + span / T), xs = p.path.map(q => q[0]), ys = p.path.map(q => q[1]), c = [(Math.min(...xs) + Math.max(...xs)) / 2, (Math.min(...ys) + Math.max(...ys)) / 2], z = size / Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys)); return pen(p.path.map(q => [at[0] + (q[0] - c[0]) * z, at[1] + (q[1] - c[1]) * z]), p, { force: o.force ?? .9, seconds: span * (o.pace ?? .9), floor: .15 }); },
  wood: { ink: [209, 525], indigo: [191, 554], prussian: [239, 540], teal: [228, 572], sky: [272, 547], pale: [268, 580], brown: [306, 547], red: [309, 580], ochre: [338, 540], buff: [349, 572], paper: [369, 525] },
  tint: async (name, o = {}) => { const [x, y] = wood[name]; await fly([x / 1.2 + (Math.random() - .5) * 6, y / 1.2 + (Math.random() - .5) * 6], { seconds: .42, ...o }); await dot.tap(.045 * K); },
  sizeAt: v => { const s = { 60: [297.5, 613.5], 200: [293.5, 599], 320: [291, 594] }[v]; return s; },
  resize: async (from, to) => { await fly(sizeAt(from), { seconds: .4 }); await dot.drag(sizeAt(to), { seconds: .28 * K, press: .04, rest: .03 }); ctx.exit = [0, 0]; },
});
await px(320); await undo(1).catch(() => 0);
const t = Date.now(); await tint('indigo'); await go(scrub([1010, 400], 35, 620, 210, 5, { pace: 1.8, bend: .1 })); await tint('ochre'); await go(scrub([930, 610], 25, 420, 130, 4, { pace: 1.7 })); await resize(320, 60); const s1 = (Date.now() - t) / 1000; await tint('sky'); await go(scrub([960, 430], 40, 180, 130, 9)); await go(swirl([1120, 520], 220)); await go(scrub([840, 520], 60, 150, 110, 8));
await fly([700, 780]); await gone(); await shot('v3-m3'); return [rev.length, s1, (Date.now() - t) / 1000];
