ctx.color = action => d.dispatch({ type: 'color', action });
ctx.usePalette = async id => { await color({ op: 'library', action: { op: 'select_palette', id } }); await wait(.3); };
ctx.putBack = async () => { const r = (await boxes(/^button: Brush color/)).sort((a, c) => c.w - a.w)[0]; if (r.w < 100) return 'in'; await secondary([r.x + r.w / 2, r.y + 6]); await click({ pattern: /^Put back$/, role: 'menuitem' }); await wait(.8); return (await boxes(/^button: Brush color/)).length; };
await usePalette(95); await pick('Acrylic Round'); await wait(.5); await slide('Color pickup', .56); const v = await vals(); await rgb('ffffff'); await px(128);
await dot.place([1567, 34]); await dot.drag([300, 560], { seconds: .8, press: .05, ease: 'early' }); await wait(.7); await secondary([300, 500]); await wait(.5); const m = await rows(/menuitem/); await shot('k-3'); return [v, m];
