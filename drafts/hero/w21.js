const slots = [[166, 314], [191, 301], [218, 293], [246, 289], [273, 289], [301, 293], [328, 301], [353, 314]];
let order = ['sun', 'plum', 'magenta', 'rose', 'coral', 'ultra', 'ink', 'teal'];
await undo(9); await wait(.4); await shot('w20'); await rgb('f9c24b');
await pick('Clear Water'); await px(270); await dot.stroke([[520, 150], [640, 110], [760, 170], [900, 120], [1000, 190], [860, 220], [700, 210], [560, 190]], { seconds: 1, pressure: () => .95 }); await pick('Round Watercolor'); await px(108); await rgb('1d2f9a'); await dot.place([1370, 610]); await dot.tap(); await dot.place([420, 235]); await wait(.3);
const sweep = natural([[1005, 226], [930, 196], [850, 134], [760, 118], [690, 168], [716, 222], [640, 214], [560, 150], [476, 146]], { seed: 31, seconds: 1.7, force: [.6, .95], shape: s => .45 + .55 * Math.sin(Math.PI * Math.min(1, s * 1.05)), taper: [.06, .22], floor: .05, wobble: 4 });
const comma = [natural([[812, 142], [764, 156], [722, 196], [748, 232]], { seed: 32, seconds: .62, force: [.5, .85], taper: [.1, .4], floor: .03 }), natural([[930, 182], [896, 204], [858, 196], [838, 168]], { seed: 33, seconds: .5, force: [.45, .75], taper: [.1, .4], floor: .03 })];
const f = await film('water2', async () => {
  const pick1 = async (n, s = .4) => { const at = slots[order.indexOf(n)]; await dot.glide([at[0] + 1, at[1] + 2], s, .08); await dot.tap(.06); await wait(.08); order = [n, ...order.filter(x => x !== n)]; };
  await wait(.3); await pick1('magenta', .45); await dot.glide(sweep.path[0], .55, .06); await dot.stroke(sweep.path, sweep.o);
  await pick1('plum', .42); for (const c of comma) { await dot.glide(c.path[0], c === comma[0] ? .45 : .22, -.06); await dot.stroke(c.path, c.o); }
  await dot.glide([1421, 600], .55, .08); await paced([1419, 588], { seconds: .35, every: 50, rest: .05 });
  await pick1('coral', .55); await play(orig.s06[0], 1.1, { glide: .45, seed: 4 });
  await pick1('rose', .4); await play(orig.s06[1], 1.35, { glide: .38, seed: 5 });
  await dot.glide([905, 440], .5, .08); await wait(2.2);
}, { lead: .05, tail: .1 });
await shot('water2-end'); return [f, order];
