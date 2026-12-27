Object.assign(ctx, {
  away: async () => { await d.mouse('mouseMoved', [-60, -60], 0); await wait(.5); },
  dab: async ([x, y], r, seconds, o = {}) => { const p = Array.from({ length: 25 }, (_, i) => { const a = i / 24 * Math.PI * 2.4; return [x + r * Math.cos(a) * (o.wide || 1), y + r * .6 * Math.sin(a)]; }); await dot.glide(p[0], .22); await dot.stroke(p, { seconds, pressure: o.pressure || (t => .9), ease: 'linear' }); },
});
return 1;
