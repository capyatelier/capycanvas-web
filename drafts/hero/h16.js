Object.assign(ctx, {
  petal: (cx, cy, half, r0, r1, waves, phase = 0, n = 90) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n, r = r0 + (r1 - r0) * u, a = half * (.5 - .5 * Math.cos(phase + u * waves * Math.PI)); return [cx + r * Math.cos(a), cy + r * Math.sin(a)]; }),
});
return 1;
