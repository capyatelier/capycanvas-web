Object.assign(ctx, {
  frond: (spine, pairs, long) => { const at = u => { const k = Math.min(spine.length - 2, Math.floor(u * (spine.length - 1))), a = spine[k], b = spine[k + 1]; return [a, Math.atan2(b[1] - a[1], b[0] - a[0])]; };
    return Array.from({ length: pairs * 2 }, (_, i) => { const u = .06 + .88 * Math.floor(i / 2) / (pairs - 1), side = i % 2 ? 1 : -1, [p, t] = at(u), n = long * (Math.sin(Math.PI * (.18 + .74 * u)) * .9 + .1), a = t + side * 1.05;
      return curve([[p[0] - side * -8 * Math.sin(t), p[1]], [p[0] + .5 * n * Math.cos(a), p[1] + .5 * n * Math.sin(a)], [p[0] + n * Math.cos(a - side * .3), p[1] + n * Math.sin(a - side * .3)]], 14); }); },
});
return 1;
