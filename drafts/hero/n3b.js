ctx.panel = [[716, 86], [1540, 122], [1490, 790], [548, 734]];
ctx.ease2 = (from, to, n = 30) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, e = t ** 2.1 / (t ** 2.1 + (1 - t) ** 2.7); return from.map((v, k) => v + (to[k] - v) * e); });
ctx.pull = async (stops, o = {}) => {
  await dot.place(dot.at, true); await dot.touch('touchStart', [dot.at]); await wait(.06 * K);
  for (const [to, s] of stops) { const pts = ease2(dot.at, to, Math.round(s * 26)); for (const p of pts.slice(1)) { const t = Date.now(); await dot.place(p, true); await dot.touch('touchMove', [p]); await wait(Math.max(.004, s * K / (pts.length - 1) - (Date.now() - t) / 1000)); } await wait((o.hold ?? .1) * K); }
  await dot.touch('touchEnd'); await dot.place(dot.at, false); ctx.exit = [0, 0];
};
ctx.tapOn = async (p, s = .4, after = .2) => { await fly(p, { seconds: s }); await dot.tap(.05 * K); await wait(after * K); };
ctx.takeHalf = async () => {
  const corners = [[716, 86], [1540, 122], [1490, 790], [548, 734]], times = [.3, .5, .42, .52];
  for (const [i, p] of corners.entries()) { await fly(p, { seconds: times[i], arc: .06 }); await peck(.06); await wait([.05, .03, .08, .04][i] * K); }
  await fly([718, 88], { seconds: .46, arc: .05 }); await peck(.06); await wait(.18 * K);
  await tapOn([188, 32], .5, .3); await tapOn([560, 636], .42, .55); await tapOn([190, 33], .42, .2);
  await fly([525, 864], { seconds: .5 }); await slowly(2, async k => { ctx.K = k; await pull([[[568, 862], .75], [[526.5, 865], .6]], { hold: .14 }); ctx.K = 1; });
  await fly(ang[0], { seconds: .32 }); await slowly(2, async k => { ctx.K = k; await pull(ang[1]); ctx.K = 1; });
  await tapOn([1136, 864], .4, .12); await tapOn([1011, 816], .34, .05); await fly([1180, 850], { seconds: .4 });
};
ctx.ang = [[676, 864], [[[703, 862], .8], [[684, 865], .55]]];
return 1;
ctx.K = 1; await dot.place(await mid(/^button: Cancel/)); await dot.tap(.06); await wait(.5); await d.key('d', ['control']); await wait(.4);
for (const p of panel) { await dot.place(p); await peck(); await wait(.15); } await dot.place([718, 88]); await peck(); await wait(.4); await tapOn([188, 32], .3, .4); await tapOn([560, 636], .3, .7); await tapOn([190, 33], .3, .4);
const say = () => d.evaluate(`[...document.querySelectorAll('.ctk-a11y [role=slider]')].filter(e=>/spacing|Angle/.test(e.getAttribute('aria-label'))).map(e=>e.getAttribute('aria-valuetext')||e.getAttribute('aria-valuenow')).join()`), out = [await say()];
for (const [a, z] of [[[528, 864], [566, 863]], [[652, 864], [690, 863]]]) { await dot.place(a); await dot.drag(z, { seconds: .8, press: .06 }); await wait(.5); out.push(await say()); } await shot('v3-h3'); return out;
