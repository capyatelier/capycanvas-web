const slots = [[166, 314], [191, 301], [218, 293], [246, 289], [273, 289], [301, 293], [328, 301], [353, 314]];
let order = ['sun', 'plum', 'magenta', 'rose', 'coral', 'ultra', 'ink', 'teal'];
ctx.takeWater = async (k, dry) => {
  const pick1 = async (n, s = .5) => { const at = slots[order.indexOf(n)]; await dot.glide([at[0] + 1, at[1] + 2], s * k, .08); await dot.tap(.06 * k); await wait(.1 * k); order = [n, ...order.filter(x => x !== n)]; };
  await pick1('coral', .55); await play(orig.s06[0], 1.25 * k, { glide: .5 * k, seed: 4 }); await wait(.1 * k);
  await pick1('rose'); await play(orig.s06[1], 1.5 * k, { glide: .45 * k, seed: 5 }); await wait(.1 * k);
  await dot.glide([1419, 590], .6 * k, .1); await paced([1418, 632], { seconds: .55 * k, every: 60, rest: .08 * k }); await wait(.05 * k);
  await pick1('magenta', .62); await play(orig.s08[1], .62 * k, { glide: .55 * k, seed: 6 }); await wait(.08 * k);
  await pick1('plum'); await play(orig.s13[0], 1.9 * k, { glide: .42 * k, seed: 7 }); await wait(.08 * k);
  await pick1('sun', .55);
  for (const [x, y, p, q] of [[826, 300, .9, 9], [850, 352, .55, 4], [812, 350, .3, 2], [866, 316, .3, 2]]) { await reach([x, y], (x === 826 ? .5 : .15) * k); await dot.stroke([[x, y], [x - q * .4, y + q]], { seconds: .13 * k, pressure: () => p, tilt: () => [20, -14] }); }
  await dot.glide([905, 470], .5 * k, .08);
};
await prewet(); await rgb('1d2f9a'); await dot.place([420, 235]); await wait(.3);
const f = await film('water2', async () => { await wait(.35); await takeWater(1); await wait(1.7); }, { lead: .05, tail: .1 });
await shot('water2-end'); return [f, order];
