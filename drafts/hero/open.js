const inGallery = () => d.evaluate(d.has(/^New drawing$/, 'button'));
Object.assign(ctx, {
  faceOf: async re => { const s = (await boxes(re))[0]; return s && [s.x + s.w / 2, s.y + s.h / 2]; },
  openDoc: async title => { if (!await inGallery()) { if (!await d.evaluate(d.has(/^Gallery/, 'button'))) await space('Paint'); await gallery(); } await click({ pattern: new RegExp('^' + title + ', '), role: 'gridcell' }); await d.until(d.has(/^Drawing canvas$/), 20000); await wait(2); },
  mouseDrag: async (at, to) => { await d.mouse('mouseMoved', at, 0); await wait(.1); await d.mouse('mousePressed', at, 1); await wait(.15); for (let i = 1; i <= 30; i++) { const u = i / 30; await d.mouse('mouseMoved', [at[0] + (to[0] - at[0]) * u, at[1] + (to[1] - at[1]) * u], 1); await wait(.02); } await wait(.3); await d.mouse('mouseReleased', to, 0); await wait(.8); },
});
return 1;
