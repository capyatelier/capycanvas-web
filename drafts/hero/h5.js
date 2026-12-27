Object.assign(ctx, {
  rgb: hex => d.dispatch({ type: 'set_color', rgba: [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).concat(1) }),
  px: value => d.dispatch({ type: 'set_brush_size', value }),
  strength: value => d.dispatch({ type: 'set_brush_strength', value }),
  zoomTo: zoom => d.dispatch({ type: 'set_zoom', zoom }),
  turn: rotation => d.dispatch({ type: 'set_rotation', rotation }),
  undo: async (n = 1) => { for (let i = 0; i < n; i++) { await invoke('undo'); await wait(.15); } },
});
return 1;
