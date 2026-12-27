Object.assign(ctx, {
  secondary: async at => { await b.call('Input.dispatchMouseEvent', { type: 'mouseMoved', x: at[0], y: at[1] }); for (const type of ['mousePressed', 'mouseReleased']) await b.call('Input.dispatchMouseEvent', { type, x: at[0], y: at[1], button: 'right', buttons: type === 'mousePressed' ? 2 : 0, clickCount: 1 }); await wait(.5); },
  boxes: async re => (await labels()).filter(l => re.test(l)).map(l => { const m = l.match(/^(\w+): (.*) \[(-?\d+),(-?\d+),(\d+),(\d+)\]$/); return { role: m[1], name: m[2], x: +m[3], y: +m[4], w: +m[5], h: +m[6] }; }),
  bubble: async (re, to, o = {}) => { const t = (await boxes(re)).sort((a, c) => c.w * c.h - a.w * a.h)[0]; const from = [t.x + t.w / 2, t.y + t.h / 2]; if (o.near) await dot.glide(from, .3); else await dot.place(from); await dot.drag(to, { seconds: o.seconds || .7, press: .05, ease: 'early' }); await wait(.5); },
});
return 1;
