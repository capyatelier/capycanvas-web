await space('Paint'); await layer('Domain Warp'); const v = [await value('Pattern size', 340), await value('Distortion', 26), await value('Speed', .3)]; await layer('Jellyfish'); await space('Sketch'); await invoke('fill_view'); await wait(.4);
ctx.upper = curl(flow([957, 214], [215, 330], { waves: 2.4, high: 84, phase: .4, sag: -26, quicken: .88 }), 1.3, 58, 1);
ctx.lower = curl(flow([985, 268], [300, 700], { waves: 2.1, high: 92, phase: .2, sag: 30, quicken: .85 }), 1.3, 64, 1);
ctx.thin = (w, s) => Math.pow(1 - s, .5) * (.74 + .3 * Math.sin(w + s * 21)) + .02;
const still = async (brush, w) => { await pick(brush); await px(w); const a = tent(upper, 11, 1.8, 1, [.7, .95]); await dot.glide(a.path[0], .2); await dot.stroke(a.path, a.o); const b = tent(lower, 23, 2, 3, [.75, 1]); await dot.glide(b.path[0], .2); await dot.stroke(b.path, b.o); await wait(.3); };
await second('7a1420'); await rgb('f8cf58');
await still('G-Pen', 15); await shot('j5'); await undo(2);
await still('Double-Loaded Acrylic Flat', 17); await shot('j6'); await undo(2);
return v;
