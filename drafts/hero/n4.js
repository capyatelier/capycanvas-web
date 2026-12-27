ctx.ang = [[652, 864], [[[700, 862], .8], [[675, 865], .45]]];
await dot.place(await mid(/^button: Cancel/)); await dot.tap(.06); await wait(.5); await d.key('d', ['control']); await wait(.5); await dot.place([880, 330]); await wait(4);
const f = await film('halftone3', takeHalf, { lead: .5, tail: 1.8 }); await shot('v3-h3'); return [f, await rows(/button: (Apply|Deselect)/)];
