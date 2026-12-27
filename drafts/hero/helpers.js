const has = (p, r) => d.has(p, r);
Object.assign(ctx, {
  addArt: async names => { for (const n of names) await d.seed([['/mnt/localssd/hero-redo/art/' + n, '', n]]); },
  gallery: async () => { await d.tap({ pattern: /^Gallery/, role: 'button', timeout: 10000 }, d.has(/^Import$/, 'button')); await wait(1); },
  importArt: async file => {
    await d.tap({ pattern: new RegExp('^' + file.replace('.', '\\.') + ', '), role: 'gridcell' }, d.has(/^Import “/));
    await d.tap({ pattern: /^Import$/, choose: 'last' }, d.has(/^Drawing canvas$/));
    await d.idle(30, 1.5);
  },
  openArt: async title => { await d.tap({ pattern: new RegExp('^' + title + ', '), role: 'gridcell' }, d.has(/^Drawing canvas$/)); await d.idle(30, 1.5); },
  invoke: command => d.dispatch({ type: 'invoke', command }),
  color: async hex => {
    const shown = await d.evaluate(d.has(/^Edit Color$/));
    if (!shown) await d.tap(/^Brush color$/, d.has(/^Edit Color$/));
    await d.tap(/^Edit Color$/, d.has(/^Hex$/)); await d.tap(/^Hex$/); await wait(.3);
    await d.key('a', ['control']); await d.type(hex); await d.key('Enter'); await wait(.3);
    await d.tap(/^Use Color$/, '!' + d.has(/^Use Color$/));
    if (!shown && await d.evaluate(d.has(/^Edit Color$/))) await d.tap(/^Brush color$/, '!' + d.has(/^Edit Color$/));
  },
  size: async px => { await d.tap(/^Edit Brush size$/); await wait(.3); await d.key('a', ['control']); await d.type(String(px)); await d.key('Enter'); await wait(.2); },
});
return Object.keys(ctx);
