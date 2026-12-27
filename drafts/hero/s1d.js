Object.assign(ctx, { second: async hex => { await color({ op: 'set_slot', slot: 'background', color: { space: 'Srgb', rgba: [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1) } }); await color({ op: 'set_slot', slot: 'foreground', color: { space: 'Srgb', rgba: [.3, .1, .5, 1] } }); await wait(.2); } });
const flower = async name => { for (let i = 0; i < 7; i++) await ring(i); await away(); await shot(name); await undo(7); };
await undo(8); await second('FFE3A0'); await flower('r2-d3');
await pick('Oil Paint'); await flower('r2-d4');
await pick('Double-Loaded Acrylic Flat'); await second('0F1026'); await flower('r2-d5');
return 1;
