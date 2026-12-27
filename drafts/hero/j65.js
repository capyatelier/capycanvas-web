await mouseDrag([1504, 24], [420, 74]); await wait(.9); const l = await rows(/listitem|Full/); await shot('k-1'); await tapAt(/^button: Done/); await wait(.8); return [l, await rows(/Full Screen/)];
