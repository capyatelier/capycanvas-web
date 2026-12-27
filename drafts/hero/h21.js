Object.assign(ctx, {
  seam: (a, b, count, reach) => { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy), nx = dy / l, ny = -dx / l; return curve(Array.from({ length: count * 2 + 1 }, (_, i) => { const u = i / (count * 2), k = .75 + .35 * Math.sin(i * 2.4 + 1), s = (i % 2 ? 1 : -1) * reach * k; return [a[0] + dx * u + nx * s, a[1] + dy * u + ny * s]; }), 170); },
});
return 1;
