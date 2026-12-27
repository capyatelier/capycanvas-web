await space('Paint'); await pick('Domain Warp'); await wait(.5); const v = [await value('Distortion', 20), await value('Pattern size', 210), await value('Speed', 0.27)]; await layer('Jellyfish'); await space('Sketch'); await invoke('fill_view'); await wait(.5);
ctx.gold = [[946, 200], [896, 262], [838, 262], [778, 214], [700, 226], [640, 300], [566, 330], [486, 282], [400, 268], [330, 330], [262, 408], [180, 396], [118, 336]];
ctx.ribbon = [[1036, 322], [1004, 404], [936, 452], [860, 438], [788, 440], [736, 512], [690, 604], [606, 634], [520, 588], [436, 596], [372, 682], [292, 742], [214, 724], [176, 654]];
ctx.tents = async k => {
  await reach([955, 214], .4 * k); await pick0('G-Pen');
};
const swell = (s, w) => Math.pow(1 - s, .6) * (.82 + .26 * Math.sin(w + s * 23));
ctx.paintTentacles = async k => {
  const g = natural(gold, { seed: 11, seconds: 2.1 * k, force: [.7, .95], shape: s => swell(s, 1), taper: [.03, .08], floor: .02, wobble: 7, start: .3, finish: 1.15, turn: .55 });
  await dot.glide(g.path[0], .45 * k, .05); await dot.stroke(g.path, g.o); await wait(.12 * k);
  const r = natural(ribbon, { seed: 23, seconds: 2.5 * k, force: [.72, .98], shape: s => swell(s, 3), taper: [.04, .08], floor: .03, wobble: 8, start: .35, finish: 1.1, turn: .6 });
  const next = Promise.all([(async () => { await color({ op: 'set_slot', slot: 'foreground', color: { space: 'Srgb', rgba: [.97, .72, .6, 1] } }); await px(30); })(), dot.glide(r.path[0], .75 * k, -.12)]);
  await next; await dot.stroke(r.path, r.o); await wait(.1 * k); await dot.glide([330, 560], .6 * k, .1);
};
await second('8c1f2c'); await pick('Double-Loaded Acrylic Flat'); await px(12); await rgb('f3c955'); await dot.place([760, 120]); await wait(.8);
const f = await film('jelly', async () => { await slowly(3, async k => { await wait(.4 * k); await paintTentacles(k); await wait(1.6 * k); }); }, { lead: .05, tail: .05 });
await shot('jelly-end'); return [v, f];
