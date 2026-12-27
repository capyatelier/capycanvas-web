for (let i = 0; i < 6; i++) { await undo(1); await wait(.25); await shot('u' + i); }
return await rows(/Undo|Redo/);
