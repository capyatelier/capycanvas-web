const at = async re => { const s = (await boxes(re))[0]; return [s.x + s.w / 2, s.y + s.h / 2]; }; ctx.faceOf = at;
await undo(9); await mouseDrag(await at(/^button: Pointy/), [1275, 170]); await mouseDrag(await at(/^button: Spott/), [1420, 170]); await wait(.4);
const L = [[822, 576], [786, 606], [728, 624], [662, 616], [604, 582], [574, 528], [586, 480], [624, 470], [642, 498], [622, 516]], R = [[800, 576], [838, 606], [896, 616], [962, 600], [1022, 556], [1048, 498], [1030, 452], [992, 448], [978, 478], [1000, 494]];
ctx.L = L; ctx.R = R;
const body = s => s < .3 ? .55 + .45 * Math.sin(Math.PI / 2 * s / .3) : Math.pow(Math.max(0, 1 - (s - .3) / .7), 1.15) + .03;
const off = (p, a, b) => p.slice(0, 6).map((q, i) => [q[0], q[1] + a * (1 - i / 7) + b]);
ctx.tash = async (k = 1) => {
  const o = (seed, seconds, more = {}) => ({ seed, seconds: seconds * k, force: [.8, 1], shape: body, taper: [.03, .04], floor: .015, wobble: 3, start: .45, finish: .7, turn: .45, ...more });
  await draw(L, o(5, .95)); await draw(R, o(6, .9));
  await draw(off(L, -13, 2), o(7, .4, { shape: s => Math.sin(Math.PI * Math.min(1, s + .15)), finish: 1.4 })); await draw(off(R, -13, 2), o(8, .38, { shape: s => Math.sin(Math.PI * Math.min(1, s + .15)), finish: 1.4 }));
};
ctx.whisker = (i, k = 1) => draw(W[i], { seed: 40 + i, seconds: (.34 + .05 * (i % 3)) * k, force: [.82, 1], shape: s => Math.pow(1 - s, .7), taper: [.05, .1], floor: .02, wobble: 5, start: .5, finish: 1.6, turn: .2 });
await dot.glide(await at(/^button: Pointy/), .2); if (!(await rows(/Pencil · Brush/)).length) await dot.tap(); await wait(.5); await px(17); await rgb('2b1f18'); for (let i = 0; i < 7; i++) await whisker(i);
await dot.glide(await at(/^button: Spott/), .2); await dot.tap(); await wait(.5); await px(66); await rgb('20130d'); await tash(); await dot.glide([1180, 640], .3); await wait(.5); await shot('k2'); return 1;
