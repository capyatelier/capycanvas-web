Object.assign(ctx, {
  second: async hex => { await color({ op: 'set_slot', slot: 'background', color: { space: 'Srgb', rgba: [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1) } }); await wait(.2); },
  rings: [
    ['violet', 150, 60, 412, .02, .07, .78], ['purple', 140, 50, 352, .2, -.06, .6], ['magenta', 122, 44, 292, .03, .06, .6],
    ['rose', 112, 40, 236, .2, -.07, .48], ['coral', 96, 34, 184, .03, .08, .44], ['orange', 82, 28, 136, .19, -.08, .36], ['amber', 62, 22, 92, .04, .06, .3],
  ],
  ring: async (i, o = {}) => { const [name, size, r0, r1, a, bend, seconds] = rings[i]; await swatch(name); await px(size); await draw(petalStroke(992, 450, r0, r1, a, bend), { seconds: seconds * (o.slow || 1), force: [.55, .98], taper: [.14, .34], start: .35, finish: .8, wobble: 4, turn: .2, floor: .1 }); },
});
await second('EF4BCF'); await dot.place([400, 560]);
for (let i = 0; i < 7; i++) await ring(i);
await away(); await shot('r2-d2'); return 1;
