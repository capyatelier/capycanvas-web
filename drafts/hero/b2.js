const palettes = { 'Ocean Study': 17, 'Pixel Arcade': 16, 'Dark Fantasy': 15, 'Pop Art': 11, 'Candy Pastels': 17, 'Riso Print': 11, 'Synthwave': 17, 'Seventies Print': 11, 'Woodblock': 11, 'Ink': 11 };
Object.assign(ctx, {
  color: action => d.dispatch({ type: 'color', action }),
  usePalette: async id => { await color({ op: 'library', action: { op: 'select_palette', id } }); await wait(.3); },
});
const ids = []; for (let i = 1; i < 170; i++) { try { await usePalette(i); ids.push(i); } catch (e) { ctx.why = String(e).slice(0, 200); } }
return [ids, ctx.why];
