Object.assign(ctx, {
  setup: async (title, effects) => {
    if (!await d.evaluate(d.has(/^New drawing$/, 'button'))) { await space('Paint'); await gallery(); }
    await click({ pattern: rx(title + ', '), role: 'gridcell' }); await d.until(d.has(/^Drawing canvas$/), 15000); await wait(1.5);
    await space('Paint');
    const out = [];
    for (const [name, values] of effects) { await d.command(name); await wait(.6); for (const [k, v] of Object.entries(values)) out.push(await value(k, v)); }
    await layer(title); await closeOthers(title); await space('Sketch'); await invoke('fill_view'); await wait(.6); await away();
    return out;
  },
});
const rx = s => new RegExp('^' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
return 1;
