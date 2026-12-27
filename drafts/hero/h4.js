const escape = t => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const middle = ({ x, y, width, height }) => [x + width / 2, y + height / 2];

const titleBar = `(() => {
  const bar = [...document.querySelectorAll('.ctk-a11y [role=toolbar]')].find(n => n.getAttribute('aria-label') === 'Application header').getBoundingClientRect();
  const tiles = [...document.querySelectorAll('.ctk-a11y [role=button]')].map(n => [n.getAttribute('aria-label'), n.getBoundingClientRect()])
    .filter(([, r]) => r.width > 0 && r.y >= bar.y && r.bottom <= bar.bottom)
    .map(([label, r]) => [label, [r.x + r.width / 2, r.y + r.height / 2]]).sort((a, b) => b[1][0] - a[1][0]);
  return { tiles, end: [bar.right - 4, bar.y + bar.height / 2] };
})()`;

async function hideFullScreen(device, workspaces) {
  for (const workspace of workspaces) {
    await device.command(workspace);
    if (!device.live || !await device.evaluate(device.has(/^Full Screen$/, 'button'))) continue;
    const { tiles, end } = await device.evaluate(titleBar);
    const right = tiles.slice(0, tiles.findIndex(([label]) => label === 'Full Screen') + 1), last = tiles[0][1];
    const listed = label => device.has(new RegExp(`^${escape(label)}$`), 'listitem');
    await device.press(right.at(-1)[1]);
    await device.tap(/^Customize Title Bar/, device.has(/^Done$/));
    await device.settle(2.5);
    for (const [label] of right) {
      await device.drag(last, middle(await device.find(/^Space$/, { role: 'listitem' })), .6, 30, .5);
      await device.until(listed(label), 5000);
    }
    for (const [label] of right.slice(0, -1).reverse()) {
      await device.drag(middle(await device.find(new RegExp(`^${escape(label)}$`), { role: 'listitem' })), end, .6, 30, .5);
      await device.until(`!${listed(label)}`, 5000);
    }
    await device.tap(/^Done$/, `!${device.has(/^Done$/)}`);
    await device.until(`!${device.has(/^Full Screen$/, 'button')}`, 5000);
  }
}


Object.assign(ctx, {
  hideFullScreen,
  away: async () => { await d.mouse('mouseMoved', [800, 890], 0); await wait(.6); },
  line: (from, to, n = 20) => Array.from({ length: n + 1 }, (_, i) => from.map((v, k) => v + (to[k] - v) * i / n)),
  curve: (pts, n = 24) => { const out = []; const P = i => pts[Math.max(0, Math.min(pts.length - 1, i))]; for (let i = 0; i < pts.length - 1; i++) for (let j = 0; j < n; j++) { const t = j / n, [a, b, c, e] = [P(i - 1), P(i), P(i + 1), P(i + 2)]; out.push([0, 1].map(k => .5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - e[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + e[k]) * t ** 3))); } out.push(pts.at(-1)); return out; },
});
return 1;
