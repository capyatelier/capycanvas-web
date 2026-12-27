Object.assign(ctx, {
  mdrag: async (from, to, steps = 16) => { await d.mouse('mouseMoved', from, 0); await d.mouse('mousePressed', from, 1); await wait(.15); for (let i = 1; i <= steps; i++) { await d.mouse('mouseMoved', from.map((v, k) => v + (to[k] - v) * i / steps), 1); await wait(.02); } await wait(.2); await d.mouse('mouseReleased', to, 0); await wait(.5); },
});
return 1;
