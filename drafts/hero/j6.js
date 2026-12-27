await space('Paint'); await layer('Domain Warp'); const v = [await value('Pattern size', 280), await value('Distortion', 20)]; await layer('Jellyfish'); await space('Sketch'); await invoke('fill_view');
await pick('G-Pen'); await px(16); await rgb('f8cf58'); await away(); await dot.place([775, 128]); await wait(1);
ctx.lower = curl(flow([985, 268], [300, 690], { waves: 1.9, high: 74, phase: .35, sag: 44, quicken: .85, sway: .008 }), 1.3, 64, 1);
const f = await film('jelly', async () => { await slowly(2.5, async k => {
  const a = tent(upper, 11, 2.15 * k, 1, [.7, .95]); a.o.seconds = 2.15 * k;
  await wait(.35 * k); await dot.glide(a.path[0], .45 * k, .05); await dot.stroke(a.path, a.o); await wait(.06 * k);
  const b = tent(lower, 23, 2.35 * k, 3, [.75, 1]); await dot.glide(b.path[0], .7 * k, -.12); await dot.stroke(b.path, b.o); await wait(.05 * k);
  await dot.glide([470, 610], .55 * k, .1); await wait(2 * k);
}); }, { lead: .05, tail: .05 });
await shot('jelly-end'); return [v, f];
