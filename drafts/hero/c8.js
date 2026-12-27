await undo(1); await wait(.3); await undo(1); await wait(.6);
const go = async (send, name) => { await send('down', [1390, 638.5]); for (let i = 1; i <= 10; i++) { await send('move', [1390, 638.5 + 2.8 * i]); await wait(.08); } await shot(name + '1'); await wait(1); await shot(name + '2'); await send('up', [1390, 666.5]); await wait(1); await shot(name + '3'); await undo(1); await wait(.8); };
await go((k, p) => k === 'down' ? d.touch('touchStart', [p]) : k === 'move' ? d.touch('touchMove', [p]) : d.touch('touchEnd'), 'lt');
await go((k, p) => k === 'down' ? d.mouse('mousePressed', p, 1) : k === 'move' ? d.mouse('mouseMoved', p, 1) : d.mouse('mouseReleased', p, 0), 'lm');
return 1;
