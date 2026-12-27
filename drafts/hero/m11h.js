Object.assign(ctx, {
  pickupTo: async () => { await fly([194.2, 636.7], { seconds: .3 }); await dot.drag([198.6, 594.5], { seconds: .34 * K, press: .04, rest: .03 }); ctx.exit = [0, 0]; },
  sizeSpot: v => { const a = (Math.log(v) * -13.15 + 46.6) * Math.PI / 180; return [(294 + 63.5 * Math.cos(a)) / 1.2, (744 + 63.5 * Math.sin(a)) / 1.2]; },
  resize: async (from, to) => { await fly(sizeSpot(from), { seconds: .36 }); await dot.drag(sizeSpot(to), { seconds: .26 * K, press: .04, rest: .03 }); ctx.exit = [0, 0]; await px(to); },
  feather: async (list, o = {}) => { for (const [i, [x, y, deg, long, rec]] of list.entries()) { const a = deg * Math.PI / 180; await go(replay(rec ?? [19, 83, 85, 79, 87, 142][i % 6], [x, y], [x + long * Math.cos(a), y + long * Math.sin(a)], { flip: i % 2 === 1, seconds: (.13 + .03 * (i % 3)) * (o.pace ?? 1), force: o.force ?? .9, floor: .08 }), { fly: { seconds: .11 + .03 * (i % 2) } }); } },
  sweep: (pts, o = {}) => trace(pts, { speed: 1500, like: 142, force: .95, thin: .1, floor: .1, ...o }),
});
return 1;
