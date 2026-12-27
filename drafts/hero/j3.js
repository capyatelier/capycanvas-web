await undo(2); await wait(.4);
ctx.flow = (from, to, o) => Array.from({ length: 41 }, (_, i) => { const s = i / 40, dx = to[0] - from[0], dy = to[1] - from[1], l = Math.hypot(dx, dy), u = Math.sin(6.283 * o.waves * Math.pow(s, o.quicken ?? .9) + (o.phase ?? 0)) - Math.sin(o.phase ?? 0) * (1 - s), h = o.high * Math.pow(s, .55) * (1 - .35 * s), sag = (o.sag ?? 0) * Math.sin(Math.PI * s), a = s + (o.sway ?? .02) * Math.cos(6.283 * o.waves * s); return [from[0] + dx * a - dy / l * (h * u + sag), from[1] + dy * a + dx / l * (h * u + sag)]; });
ctx.upper = flow([952, 212], [120, 330], { waves: 2.15, high: 74, phase: .3, sag: -20 });
ctx.lower = flow([1032, 318], [150, 730], { waves: 1.9, high: 88, phase: .2, sag: 34, quicken: .86 });
const width = (w, s) => Math.pow(1 - s, .7) * (.8 + .22 * Math.sin(w + s * 15)) + .05;
ctx.tentacles = async k => {
  const a = natural(upper, { seed: 11, seconds: 2.0 * k, force: [.62, .8], shape: s => width(1, s), taper: [.03, .06], floor: .02, wobble: 2.5, start: .35, finish: 1.2, turn: .5 });
  await dot.glide(a.path[0], .45 * k, .05); await dot.stroke(a.path, a.o); await wait(.08 * k);
  const b = natural(lower, { seed: 23, seconds: 2.4 * k, force: [.8, .98], shape: s => width(3, s), taper: [.03, .06], floor: .03, wobble: 3, start: .4, finish: 1.15, turn: .55 });
  await dot.glide(b.path[0], .8 * k, -.12); await dot.stroke(b.path, b.o); await wait(.1 * k); await dot.glide([360, 540], .6 * k, .1);
};
await second('9c2430'); await rgb('f7b08c'); await px(38); await away(); await dot.place([770, 130]); await wait(1);
const f = await film('jelly', async () => { await slowly(3, async k => { await wait(.4 * k); await tentacles(k); await wait(1.6 * k); }); }, { lead: .05, tail: .05 });
await shot('jelly-end'); return f;
