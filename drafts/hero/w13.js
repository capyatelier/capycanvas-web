await undo(3); await wait(.4);
ctx.prewet = async () => { await pick('Clear Water'); await px(255); await play(orig.s08[0], .8); await dot.glide([760, 330], .15); await dot.stroke([[690, 250], [790, 300], [650, 360], [800, 420], [640, 480], [810, 530]], { seconds: .8, pressure: () => .8 }); await pick('Round Watercolor'); await px(190); };
const vals = []; await d.key('Tab'); await wait(.8); await space('Paint'); await pick('Round Watercolor'); await wait(.5); vals.push(await value('Strength', 30), await value('Capacity', 180).catch(() => 'n')); await space('Sketch'); await d.key('Tab'); await wait(.8);
ctx.scale = (s, k) => ({ ...s, pts: s.pts.map(p => [p[0], p[1], p[2] * k, p[3]]) });
await prewet(); await rgb('fa7860'); await play(orig.s06[0], 1.3); await wait(.3); await rgb('e23a7c'); await play(orig.s06[1], 1.6); await wait(.3);
await rgb('b8216f'); await play(scale(orig.s08[1], .5), .7); await wait(.3); await rgb('4a1f78'); await play(scale(orig.s13[0], .4), 1.8); await wait(.4);
await rgb('f9c24b'); for (const [x, y, p] of [[628, 318, .55], [664, 372, .35], [590, 352, .22]]) { await reach([x, y], .16); await dot.stroke([[x, y], [x + 5, y + 3]], { seconds: .14, pressure: () => p }); }
await wait(1.6); await shot('w12'); return vals;
