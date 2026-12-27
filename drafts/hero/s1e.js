const h = Math.PI / 14;
ctx.rings = [
  ['violet', 200, 70, 405, .0, .035, .8], ['purple', 180, 60, 340, h, -.04, .62], ['magenta', 160, 50, 278, 0, .045, .62],
  ['rose', 140, 44, 218, h, -.05, .5], ['coral', 116, 36, 162, 0, .06, .46], ['orange', 90, 28, 112, h, -.06, .36], ['amber', 64, 18, 68, 0, .06, .3],
];
await space('Paint'); await layer('Kaleidoscope').catch(() => 0); const c = [await value('Segments', 14), await value('Center X', 62)];
await layer('Mandala'); await space('Sketch'); await invoke('fill_view'); await wait(.4);
const flower = async name => { for (let i = 0; i < 7; i++) await ring(i, { slow: .8 }); await away(); await shot(name); await undo(7); };
await pick('Double-Loaded Acrylic Flat'); await second('EF4BCF'); await flower('r2-d6');
await pick('Oil Paint'); await flower('r2-d7');
return c;
