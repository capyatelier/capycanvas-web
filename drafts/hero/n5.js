for (let i = 0; i < 6; i++) { await undo(1); await wait(.35); } await d.key('d', ['control']); await wait(.4); await pick('Polygonal lasso').catch(() => 0); await wait(.3); await dot.place([880, 330]); await wait(5); await shot('v3-h2');
const f = await film('halftone3', takeHalf, { lead: .5, tail: 1.8, quicken: 1.12 }); await shot('v3-h3'); return f;
