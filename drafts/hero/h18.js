Object.assign(ctx, {
  blades: (x0, x1, count, top, bottom) => curve(Array.from({ length: count * 2 + 1 }, (_, i) => { const u = i / (count * 2), k = .5 + .5 * Math.sin(i * 2.4 + 1); return [x0 + (x1 - x0) * u, i % 2 ? top - 90 * k : bottom + 70 * k]; }), 160),
});
return 1;
