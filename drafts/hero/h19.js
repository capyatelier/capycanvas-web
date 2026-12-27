Object.assign(ctx, {
  spiral: (cx, cy, r0, r1, turns, start = 0, n = 150) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, r = r0 + (r1 - r0) * u, a = start + u * turns * 2 * Math.PI; return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }),
});
return 1;
