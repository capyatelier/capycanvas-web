ctx.ease2 = (from, to, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, e = t ** 2.1 / (t ** 2.1 + (1 - t) ** 2.7); return from.map((v, k) => v + (to[k] - v) * e); });
ctx.pull = async (stops, o = {}) => {
  await dot.place(dot.at, true); await dot.touch('touchStart', [dot.at]); await wait(.06 * K);
  for (const [to, s] of stops) { const pts = ease2(dot.at, to, Math.round(s * 26)); for (const p of pts.slice(1)) { const t = Date.now(); await dot.place(p, true); await dot.touch('touchMove', [p]); await wait(Math.max(.004, s * K / (pts.length - 1) - (Date.now() - t) / 1000)); } await wait((o.hold ?? .1) * K); }
  await dot.touch('touchEnd'); await dot.place(dot.at, false); ctx.exit = [0, 0];
};
ctx.tapOn = async (p, s = .4, after = .2) => { await fly(p, { seconds: s }); await dot.tap(.05 * K); await wait(after * K); };

ctx.mid = async re => { const s = (await boxes(re))[0]; return s && [s.x + s.w / 2, s.y + s.h / 2]; };
ctx.K = 1;
return 1;
