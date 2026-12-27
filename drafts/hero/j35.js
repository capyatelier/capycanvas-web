for (let i = 0; i < 3; i++) { await d.key('Escape'); await wait(.3); } await dot.place([700, 1000]); await wait(.3); return await rows(/menuitemradio|Edit Brush/);
