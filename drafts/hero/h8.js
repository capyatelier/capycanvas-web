const rx = s => new RegExp('^' + s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
Object.assign(ctx, {
  gallery: async () => { await click({ pattern: /^Gallery/, role: 'button' }); await d.until(d.has(/^New drawing$/, 'button'), 8000); await wait(1.2); },
  importArt: async file => {
    await click({ pattern: rx(file + ', '), role: 'gridcell' }); await d.until(d.has(/^Import “/), 8000); await wait(.3);
    await click({ pattern: /^Import$/, choose: 'last' }); await d.until(d.has(/^Drawing canvas$/), 15000); await d.idle(20, 1);
  },
});
return 1;
