Object.assign(ctx, {
  setup: async (file, effects) => {
    await space('Paint'); await gallery(); await importArt(file);
    const out = [];
    for (const [name, values] of effects) { await d.command(name); await wait(.6); for (const [k, v] of Object.entries(values)) out.push(await value(k, v)); }
    const title = file.replace(/\..*/, '');
    await layer(title); await closeOthers(title); await space('Sketch'); await invoke('fill_view'); await wait(.6); await away();
    return out;
  },
});
return 1;
