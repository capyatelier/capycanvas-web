await d.key('v', ['control']); await wait(2); await dot.place([700, 500]); await dot.drag([780, 460], { seconds: .6 }); await wait(.6); await dot.place([780, 460]); await dot.drag([700, 500], { seconds: .6 }); await wait(1); await dot.place([420, 260]); await wait(2);
const f = await film('ink', takeInk, { lead: .6, tail: 2 }); await shot('ink-end'); return f;
