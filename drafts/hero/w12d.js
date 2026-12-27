Object.assign(ctx, {
  bead: { coral: [166, 314], rose: [191, 301], magenta: [218, 293], sun: [246, 289], ultra: [273, 289], plum: [301, 293], ink: [328, 301], teal: [353, 314] },
  play: async (s, slow, o = {}) => { const pts = s.pts, T = pts.at(-1)[3], pos = t => { const at = t * T; let i = 1; while (i < pts.length - 1 && pts[i][3] < at) i++; const a = pts[i - 1], b = pts[i], u = Math.max(0, Math.min(1, (at - a[3]) / Math.max(1e-6, b[3] - a[3]))); return [0, 1, 2].map(k => a[k] + (b[k] - a[k]) * u); }; const N = 160, path = Array.from({ length: N + 1 }, (_, i) => pos(i / N).slice(0, 2)); const r = random(o.seed ?? 3), w = [r() * 6, r() * 6]; const wob = path.map(([x, y], i) => { const s = i / N; return [x + 2.5 * Math.sin(w[0] + s * 13), y + 2.5 * Math.sin(w[1] + s * 10)]; }); await reach(wob[0], o.glide); await dot.stroke(wob, { seconds: T * slow, pressure: t => Math.max(.03, pos(t)[2]), tilt: () => [20, -14], ease: 'linear' }); },
});
return 1;
