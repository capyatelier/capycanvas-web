Object.assign(ctx, {
  dahlia: async (cx, cy, seg, rings, o = {}) => {
    const h = Math.PI / seg;
    for (const [i, [hex, r, size]] of rings.entries()) {
      await rgb(hex); await px(size);
      const a = i % 2 ? h : 0, from = o.from || 24;
      const p = Array.from({ length: 40 }, (_, k) => { const u = k / 39, q = from + (r - from) * u; return [cx + q * Math.cos(a), cy + q * Math.sin(a)]; });
      await dot.glide(p[0], o.glide || .16); await dot.stroke(p, { seconds: o.seconds || .45, pressure: t => Math.max(.04, .35 + .65 * Math.sin(Math.min(1, t / .62) * Math.PI / 2)) * (t > .62 ? Math.max(.06, 1 - ((t - .62) / .38) ** 1.6) : 1), ease: 'linear' });
    }
  },
});
return 1;
