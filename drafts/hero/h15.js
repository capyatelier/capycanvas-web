Object.assign(ctx, {
  pick: async name => {
    await d.key('k', ['control']); await d.until(d.has(/^Search commands$/), 4000); await d.type(name); await d.until(d.has(new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))), 5000).catch(() => {}); await wait(.2);
    const found = await d.evaluate(d.has(new RegExp('^' + name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))));
    if (!found) { await d.key('Escape'); await wait(.3); if (await d.evaluate(d.has(/^Search commands$/))) await d.key('Escape'); throw new Error('no ' + name); }
    await d.key('Enter'); await wait(.6);
  },
});
return 1;
