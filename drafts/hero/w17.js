await undo(9); await wait(.5); await rgb('fa7860'); await pick('Clear Water'); await wait(.2); await pick('Round Watercolor'); await px(190); await wait(.2);
await dot.place([1370, 610]); await dot.tap(); await wait(.7); await dot.glide([1419, 590], .3); await paced([1412, 641], { seconds: .5, every: 60, rest: .1 }); await wait(.4);
await dot.glide([870, 330], .3); await wait(.4); await shot('w17'); await dot.stroke([[870, 330], [880, 340]], { seconds: .15, pressure: () => .9 }); await wait(.5); await shot('w18'); await undo(1); return await rows(/Undo|olor/);
