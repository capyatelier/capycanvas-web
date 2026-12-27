const slots = [[166, 314], [191, 301], [218, 293], [246, 289], [273, 289], [301, 293], [328, 301], [353, 314]];
let order = ['coral', 'sun', 'plum', 'magenta', 'rose', 'ultra', 'ink', 'teal'];
await undo(9); await wait(.5); await shot("w20"); await rgb('fa7860'); await prewet(); await rgb('1d2f9a'); await dot.place([1370, 610]); await dot.tap(); await dot.place([400, 250]); await wait(.5);
const f = await film('water2', async () => {
  const k = 1, pick1 = async (n, s = .4) => { const at = slots[order.indexOf(n)]; await dot.glide([at[0] + 1, at[1] + 2], s, .08); await dot.tap(.06); await wait(.08); order = [n, ...order.filter(x => x !== n)]; };
  await wait(.3); await pick1('coral', .45); await play(orig.s06[0], 1.05, { glide: .42, seed: 4 });
  await pick1('rose'); await play(orig.s06[1], 1.3, { glide: .38, seed: 5 }); await wait(.05);
  await dot.glide([1419, 590], .5, .1); await paced([1421, 601], { seconds: .35, every: 50, rest: .05 });
  await pick1('magenta', .52); await play(orig.s08[1], .58, { glide: .45, seed: 6 });
  await pick1('plum'); await play(orig.s13[0], 1.6, { glide: .36, seed: 7 });
  await pick1('sun', .42);
  for (const [x, y, p, q] of [[838, 318, .95, 8], [868, 372, .6, 4], [822, 378, .35, 2]]) { await reach([x, y], x === 838 ? .45 : .14); await dot.stroke([[x, y], [x - q * .4, y + q]], { seconds: .12, pressure: () => p, tilt: () => [20, -14] }); }
  await dot.glide([905, 470], .5, .08); await wait(1.5);
}, { lead: .05, tail: .1 });
await shot('water2-end'); return [f, order];
