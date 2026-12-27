const rx = s => new RegExp('^' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
Object.assign(ctx, {
  importArt: async file => {
    for (let i = 0; ; i++) { await click({ pattern: rx(file + ', '), role: 'gridcell' }); try { await d.until(d.has(/^Import “/), 3000); break; } catch (e) { if (i > 5) throw e; } }
    await wait(.3); await click({ pattern: /^Import$/, choose: 'last' }); await d.until(d.has(/^Drawing canvas$/), 15000); await wait(3);
  },
});
return 1;
