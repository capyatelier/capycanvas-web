Object.assign(ctx, {
  value: async (label, v, choose = 'last') => { for (let i = 0; i < 3; i++) { await click({ pattern: new RegExp('^Edit ' + label + '$'), choose }); await wait(.2); await d.key('a', ['control']); await d.type(String(v)); await d.key('Enter'); await wait(.3); const n = await d.evaluate(`[...document.querySelectorAll('.ctk-a11y [aria-label="Edit ${label}"]')].map(e=>e.value||e.textContent||'').join()`); if (!n || n.includes(String(v))) return n; } return 'unset'; },
  tool: (label, v) => ctx.value(label, v, 'first'),
});
return 1;
