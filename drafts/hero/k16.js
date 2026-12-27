await dot.glide(await faceOf(/^button: Pointy/), .2); await dot.tap(); await wait(.4); await px(18); await rgb('20150f'); await undo(11); await wait(.4);
ctx.WW = W.map(p => { const [a, b] = p, l = Math.hypot(b[0] - a[0], b[1] - a[1]); return [[a[0] - (b[0] - a[0]) / l * 26, a[1] - (b[1] - a[1]) / l * 26], ...p]; });
const w = async (i, k) => draw(WW[i], { seed: 60 + i, glide: (.16 + .05 * (i % 2)) * k, seconds: (.33 + .06 * (i % 3)) * k, force: [.85, 1], shape: s => Math.pow(1 - s, .65), taper: [.05, .08], floor: .02, wobble: 6, start: .5, finish: 1.6, turn: .2 });
const hair = [[[720, 628], [676, 640], [634, 634], [604, 612]], [[770, 622], [742, 650], [704, 664], [668, 660]], [[884, 620], [930, 634], [980, 628], [1016, 604]], [[846, 616], [874, 644], [914, 656], [950, 648]]];
await dot.place([1060, 520]); await wait(.8);
const f = await film('hare2', async () => { await slowly(1.6, async k => {
  await wait(.45 * k); for (const i of [1, 0, 2, 4, 3, 5, 6]) { await w(i, k); await wait((i === 4 ? .12 : .03) * k); }
  await dot.glide(await faceOf(/^button: Spott/), .5 * k, .08); await dot.tap(.06 * k); await wait(.28 * k);
  await dot.glide(L[0], .5 * k, -.08); await tash(k); await wait(.08 * k);
  await dot.glide(await faceOf(/^button: Pointy/), .5 * k, .08); await dot.tap(.06 * k); await wait(.22 * k); await dot.glide(hair[2][0], .42 * k, -.08);
  for (const i of [2, 3, 0, 1]) { await draw(hair[i], { seed: 80 + i, glide: (i ? .16 : .3) * k, seconds: .26 * k, force: [.8, 1], shape: s => Math.pow(1 - s, .7), taper: [.05, .1], floor: .02, wobble: 3, finish: 1.5, turn: .2 }); await wait(.03 * k); }
  await dot.glide([1190, 690], .55 * k, .08); await wait(1.7 * k);
}); }, { lead: .05, tail: .1 });
await shot('hare2-end'); return f;
