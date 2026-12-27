await click({ pattern: /^Cancel$/, role: 'button', choose: 'last' }).catch(() => 0); await wait(.4); await d.key('Escape'); await wait(.3); await d.key('d', ['control']); await wait(.5);
ctx.split = [[738, 72], [716, 180], [688, 310], [655, 460], [620, 620], [585, 780], [562, 893], [900, 896], [1250, 893], [1590, 895], [1594, 700], [1592, 400], [1595, 74], [1300, 70], [1000, 73], [738, 72]];
await dot.place(split[0]); await dot.stroke(split, { seconds: 1.4, pressure: () => .7, ease: 'balanced' }); await wait(.6);
await dot.glide([188, 32], .4); await dot.tap(); await wait(1); await shot('r2-s1');
const at = (await boxes(/^listitem: Halftone/))[0]; await dot.glide([at.x + 200, at.y + 40], .4); await dot.tap(); await wait(1); await shot('r2-s2');
await dot.glide([188, 32], .4); await dot.tap(); await wait(.8); await shot('r2-s3');
const s = (await boxes(/^slider: Dot spacing/))[0]; await dot.glide([s.x + 20, s.y + 13], .4); await paced([s.x + 60, s.y + 13], { seconds: 1.5 }); await wait(.6); await shot('r2-s4');
return [s, await rows(/Dot spacing/)];
