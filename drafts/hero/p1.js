await putBack();
await rgb('6f7a7c'); await pick('Fill'); await wait(.3); await dot.place([900, 300]); await dot.tap(); await wait(1); await shot('r2-p1a');
await pick('New layer').catch(e => ctx.why = String(e).slice(0, 80)); await wait(.4);
await pick('Spott'); await px(380);
Object.assign(ctx, {
  swipe: async (hex, points, o = {}) => { const s = natural(points, { force: [.7, 1], taper: [.05, .12], floor: .25, wobble: 14, start: .5, finish: .6, speed: 1500, turn: .3, ...o }); await Promise.all([hex && rgb(hex), o.size && px(o.size), reach(s.path[0])]); await dot.stroke(s.path, s.o); },
});
await swipe('f2b705', [[250, 650], [420, 420], [650, 300], [860, 330]]);
await swipe('0b5fd0', [[380, 720], [560, 520], [800, 430], [960, 260]]);
await swipe('e2331f', [[900, 700], [1050, 480], [1240, 380], [1400, 200]]);
await swipe('f7f1e1', [[820, 620], [1100, 600], [1350, 420]]);
await away(); await shot('r2-p1');
return [ctx.why, (await labels()).filter(l => /textbox|· Brush/.test(l))];
