const at = async re => { const s = (await boxes(re))[0]; return [s.x + s.w / 2, s.y + s.h / 2]; };
await dot.glide(await at(/^button: Pointy/), .4); await dot.tap(); await wait(.8); await px(11); await rgb('2b1f18'); await wait(.3); await shot('k1');
for (let i = 0; i < 7; i++) await whisker(i);
await dot.glide(await at(/^button: Spott/), .4); await dot.tap(); await wait(.8); await px(44); await rgb('20130d');
await draw([[812, 582], [770, 610], [712, 622], [650, 606], [606, 566], [600, 516], [636, 496], [660, 520]], { seed: 5, seconds: .9, force: [.6, .9], shape: s => Math.pow(1 - s, .6) * (.6 + .5 * Math.sin(Math.PI * Math.min(1, s * 2.2))), taper: [.05, .1], floor: .02 });
await draw([[806, 582], [842, 604], [894, 606], [944, 580], [976, 534], [970, 488], [934, 476], [916, 502]], { seed: 6, seconds: .85, force: [.6, .9], shape: s => Math.pow(1 - s, .6) * (.6 + .5 * Math.sin(Math.PI * Math.min(1, s * 2.2))), taper: [.05, .1], floor: .02 });
await dot.glide([1180, 640], .3); await wait(.5); await shot('k2'); return 1;
