const t = Date.now(); const r = await rows(/Brush color|menuitem|Water/); const a = Date.now() - t; await shot('k-1'); return [a, Date.now() - t, r];
