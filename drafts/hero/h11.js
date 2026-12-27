Object.assign(ctx, {
  blend: async name => {
    await click({ pattern: /^Normal$/, role: 'button', choose: 'last' }); await wait(.5);
    const items = (await rows(/menuitem|option/)).map(l => l.replace(/ \[.*/, ''));
    const hit = items.find(l => l.includes(name)); if (!hit) return items;
    await click({ pattern: new RegExp('^' + hit.split(': ').slice(1).join(': ').replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }); await wait(.4); return hit;
  },
});
return 1;
