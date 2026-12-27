ctx.slide = async (label, share) => { const s = (await boxes(new RegExp('^slider: ' + label)))[0], at = [s.x + s.w * share, s.y + s.h / 2]; await d.mouse('mouseMoved', at, 0); await d.mouse('mousePressed', at, 1); await wait(.1); await d.mouse('mouseReleased', at, 0); await wait(.4); };
ctx.gone = async () => { await d.mouse('mouseMoved', [-60, -60], 0); await wait(.4); };
await d.key('d', ['control']); await wipe(); await pick('Acrylic Round'); await slide('Color pickup', .2);
Object.assign(sw, { }); await dot.place([1330, 250]); await gone(); await shot('v3-d9');
return [(await boxes(/^button: Brush color/)).map(b => [b.x, b.y, b.w])];
