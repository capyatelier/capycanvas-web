# Pictures in the 1.2 notes

Four still pictures, taken from app 9be15e06f3 built with `CAPY_WEB_FEATURES=capture`. Set
`CAPTURE_WEB_APP` as for the [top scenes](../README.md). `DEMO_EXPLORE=<scene>` opens a scene
and runs the JavaScript sent to `DEMO_PORT` by [ask.mjs](../workspace/ask.mjs). Save each
screen with `await shot('<path>.png')`, close with `return quit()`, then put the pictures
together:

```sh
python3 site/scripts/capture/release-1.2.0/compose.py <screens> site/public/assets/releases/1.2.0
```

Update the sizes and hashes in `manifest.json` afterwards.

## gallery

Open scene `gallery` and wait until every thumbnail is drawn. Save `gallery.png`.

## paint

No screen to save. `compose.py` takes one frame, 5.7 seconds in, from six of the home page's
brush tab clips.

## selection

Open scene `selection`. The three screens are `selection-stroke.png` with **Snap to edges**
off, `selection-snapped.png` with it on, and `selection-cut-out.png`.

```js
await app.open('Young Hare.procreate'); await app.start('Sketch'); await app.invoke('fit_canvas');
await app.invoke('selection_brush'); await wait(1);
globalThis.drag = async points => {
  const mouse = (type, [x, y], buttons = 1) => b.call('Input.dispatchMouseEvent', { type, x, y, button: 'left', buttons, clickCount: 1, pointerType: 'mouse' });
  await mouse('mouseMoved', points[0], 0); await mouse('mousePressed', points[0]);
  for (let i = 1; i < points.length; i++) for (let k = 1; k <= 12; k++) { await mouse('mouseMoved', [0, 1].map(a => points[i - 1][a] + (points[i][a] - points[i - 1][a]) * k / 12)); await wait(.01); }
  await mouse('mouseReleased', points.at(-1), 0);
};
globalThis.stroke = [[545, 400], [540, 560], [620, 440], [700, 640], [760, 480], [860, 720], [900, 560], [960, 600]];
await drag(stroke);
```

Undo, turn on **Snap to edges** and draw `stroke` again. For the cut-out, invoke `refine_edge`
at size 64 and draw round the outline, out along the whiskers, and never over the shadow by
the front paws:

```js
await drag([[478, 505], [474, 440], [500, 350], [560, 312], [640, 325], [668, 290], [705, 285], [690, 235], [655, 150], [672, 140], [760, 205], [850, 265], [880, 310], [876, 200], [886, 105], [925, 105], [950, 200], [950, 330], [938, 425], [1000, 475], [1012, 540], [1016, 600]]);
await drag([[478, 505], [482, 600], [530, 665], [610, 680], [640, 725], [700, 770], [745, 775], [850, 810], [930, 850]]);
await drag([[1010, 480], [1050, 455], [1025, 500], [1020, 560], [1100, 540], [1180, 552], [1100, 565], [1040, 585]]);
```

Turn on **Remove Color Fringe**, apply, and fill a new layer below with `e2a53a`.

## phones

Open scene `phone` with `DEMO_SCALE=2`. Save `phone-left.png` after:

```js
await app.open('Shower Below the Summit.procreate'); await app.invoke('fill_view'); await wait(.8);
await device.pinch([446, 206], 200, 218, [0, 34], .5, 16); await dot.hide();
```

Save `phone-right.png` with the brushes open on Sumi Ink:

```js
await app.open('Scarlet Tree.clip'); await app.invoke('fill_view'); await wait(.8);
await device.pinch([446, 206], 200, 210, [0, 0], .5, 16); await wait(.6);
await device.tap(/^Pencil · Brush$/); await wait(1.2);
await device.tap([545, 318]); await wait(.6); await device.tap([740, 162]); await wait(.6);
await dot.hide();
```
